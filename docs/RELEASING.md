# 发布

一次发布是本地一条命令加一次推送。普通推 `main` 只跑 CI；推 `v*` tag 才经过发布门禁。门禁核对 tag、`package.json`、`market/index.json` 与提交一致，跑测试，发布 npm，等 registry 返回同一个 `gitHead`，最后才创建 GitHub Release。

给 Agent 的硬性约束在 [AGENTS.md](../AGENTS.md)；首次发布、自动化发布和修改工作流之前两处都要读。

## 1. 日常发版

从干净、且等于 `origin/main` 的 `main` 开始：

```sh
npm run release -- patch           # 或 minor / major / 明确的 X.Y.Z
git push --atomic origin main refs/tags/vX.Y.Z
```

也可以一步完成：

```sh
npm run release -- patch --push
```

`npm run release` 很保守。动手前它会检查：工作区干净、分支是 `main`、`main` 等于 `origin/main`、tag 未被占用、npm 上没有这个版本也不高于当前 `latest`。随后它运行 `npm run check` 和 `npm test`，同时更新 `package.json` 与 `market/index.json`，再跑一次检查，提交 `release: X.Y.Z`，创建 annotated tag `vX.Y.Z`。`--push` 执行 `git push --atomic origin main refs/tags/vX.Y.Z`；不加时只打印这条命令。`--dry-run` 只显示计划的版本与 tag，不写文件。

版本选择看用户意图：修复通常 patch，向后兼容的新功能 minor，破坏性改动 major。版本号唯一来源是 `package.json`；不要手工改版本号或 `market/index.json` 来代替发布脚本。

市场的 `publishTimestamp` 取本地发版开始时间，不是 npm 的发布时间回执。这个近似是有意的：工作流不需要再向 `main` 回写一个 bot commit，也就不会和人工推送竞争。

## 2. tag 工作流做什么

`.github/workflows/publish.yml` 由 `v*` tag 推送和手动 dispatch 触发。**手动 dispatch 必须指定 tag ref**，例如 `gh workflow run publish.yml --ref vX.Y.Z`；从 `main` dispatch 会在核对 tag 时失败。任务：

1. 检出被 tag 的提交（`fetch-depth: 0`），核对 tag、`package.json`、`market/index.json` 与 `HEAD` 描述同一个版本和提交；
2. 运行 `npm test && npm run check`；
3. 只有需要时才发布：`npm publish --provenance --access public`；
4. 轮询 npm 的实时版本清单与 dist-tags（最长约 15 分钟），直到该版本带有预期的 `gitHead` 且 `dist-tags.latest` 指向它；不读带 5 分钟 CDN 缓存的完整 packument；
5. 只有 npm 可读后才创建 GitHub Release。Release 已存在就不动它；如果它是草稿、比 npm `latest` 旧，或 npm 的 `gitHead` 不符，步骤会拒绝而不是猜测。

重跑是安全的：如果 npm 上这个版本已经来自当前提交，发布步骤会跳过，后面的步骤只补缺失的 GitHub Release。如果发布回报“版本已存在”但第一次查询看起来是空的，只有实时 registry 确认同一个 `gitHead` 才把冲突视为成功。来自另一个提交的版本，或不高于 npm `latest` 的新版本，会在发布前失败。

不要改工作流文件名 `publish.yml`：npm Trusted Publisher 绑定的就是仓库、这个文件名和空 environment。用 `github.token` 创建 Release 是有意的；工作流只申请 `contents: write`（创建 Release）和 `id-token: write`（npm OIDC provenance），不存长期 npm token。

## 3. 首次发布：新包必须先在 npm 落地

npm 不允许给尚不存在的包预配置 Trusted Publisher：配置入口在包自己的 Settings 页上。所以**只有一次**的首次发布需要先在本机用 npm 账号认证发布真实版本，之后所有版本都走 tag 工作流。本仓库的 `0.10.0` 是这么发的：

1. 先确认 `package.json` 已是本次要发的版本，`main` 干净且与 `origin/main` 一致。用发布脚本建好 release commit 和 tag，但先不推 tag：

   ```sh
   npm run release -- 0.10.0 --first-release
   ```

   `--first-release` 只用于 npm 上还没有任何版本的全新包；它允许没有 `dist-tags.latest`，也允许明确的 `X.Y.Z` 等于当前 `package.json` 版本。不要在日常发版里使用。这时仓库 HEAD 是 `release: 0.10.0` 提交，tag 是本地 `v0.10.0`。

2. 在本机重新登录 npm；旧 token 失效时 `npm whoami` 会返回 401。启用 2FA 会吊销已有 CLI token，登录即可。OTP、密码和新 token 只在本机终端或 npm 登录页面里完成，不写进对话、仓库或环境文件。

   ```sh
   npm login
   npm whoami            # 应显示有发布权限的账号，例如 CookieJobs
   npm publish --access public
   ```

   在 release commit 上发布，npm 会把 `gitHead` 记成该提交。发布后看制品，不看“+ name@version”那一行：

   ```sh
   npm view dsh-on-my-desk dist-tags --json
   npm view dsh-on-my-desk@0.10.0 gitHead dist.tarball
   ```

   确认 `latest` 是这个版本、`gitHead` 等于本地 release commit，并且 `dist.tarball` 真的能下载。**新包发布后可能先显示 `Your package is being processed and may take a few minutes to become available.`，此时 registry 只暴露 `0.0.0-stage` 占位、`0.10.0` 还是 404，或 tarball 短暂 404。这是处理中的状态，不是失败**：不要重复发布，也不要升版本；直接轮询实时版本清单和 dist-tags，通常几分钟内 `latest` 会变成真实版本。处理中再次 `npm publish` 会得到 `E409 Cannot publish over previously staged version`，此时 `npm stage list` 也可能是空的——先看实时版本清单，确认真的还没出现再决定。

3. 包存在后配置 Trusted Publisher。可以在 npmjs.com 打开包 Settings → Trusted Publisher → GitHub Actions：Owner `CookieJobs`、Repository `dsh-on-my-desk`、Workflow filename `publish.yml`、Environment 留空。也可以在已登录且启用了 2FA、npm 版本足够新（`npm trust` 需要 npm 11.15 以上）时执行：

   ```sh
   npx --yes npm@11.21.3 trust github dsh-on-my-desk --file publish.yml --repo CookieJobs/dsh-on-my-desk --allow-publish --yes
   ```

   `--allow-publish`（或只允许暂存的 `--allow-stage-publish`）是必需的权限标志，不传会直接报错。这个命令需要 npm 11.15 以上；本机自带的 npm 可能较旧，所以用 `npx` 指定版本。成功后核对 `npm trust list dsh-on-my-desk`，应看到 `type: github`、`file: publish.yml`、`repository: CookieJobs/dsh-on-my-desk` 与 `permissions: publish, stage publish`。没有配好之前，后续 tag 工作流里的 npm 发布会失败；首次版本的 Release 仍可由下面的重跑路径补上，但不要把“首次版本能跳过发布”当成 Trusted Publisher 已经生效——自动发布路径要从下一个版本开始验证。

4. 推送 release commit 与 tag：

   ```sh
   git push --atomic origin main refs/tags/v0.10.0
   ```

   工作流检查通过后看到 npm 上已有来自同一提交的 `0.10.0`，会跳过 `npm publish`，随后创建 GitHub Release。

**首次发布不要先推 tag 再等它发布**：新包没有 Trusted Publisher 时 tag 工作流会卡在 npm 认证，留下“tag 已有、npm 没有”的半成品。先在本地发 npm，再推 tag。npm 已接受发布但后续步骤失败时，按下一节重跑同一个 tag，不升版本。

## 4. 插件市场

### DSH「发现」读的索引：`market/index.json`

`market/index.json` 是 format-1 索引，指向当前 npm 发行版；`npm run release` 会重写其中唯一的版本条目（版本、发版开始时间戳、npm source），并保留 engines。DSH 在索引刷新后读到新版本（默认缓存约 10 分钟）。在「插件 → 发现 → 索引源」添加：

```
https://raw.githubusercontent.com/CookieJobs/dsh-on-my-desk/main/market/index.json
```

### dsh-market：向 awesome-dsh-plugin 提收录 PR

dsh-market 是市场应用，不是目录。它的插件列表来自 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)；**不要向 dsh-market 仓库提插件条目**。收录一次即可，常规发版不必重复提 PR；只有名称、描述、分类等元数据变化才需要更新条目。

1. 仓库需要 `dsh-plugin` topic（`gh repo edit CookieJobs/dsh-on-my-desk --add-topic dsh-plugin`）、`package.json` 里的 `dsh.bundle`、公开可安装的 npm 包，以及创建满 1 天的仓库。
2. 在 awesome-dsh-plugin 新建分支，只新增一个文件 `data/plugins/CookieJobs__dsh-on-my-desk.yml`。不要改生成的 README 或其他条目：

   ```yaml
   url: https://github.com/CookieJobs/dsh-on-my-desk
   name: CookieJobs/dsh-on-my-desk
   category: ui
   description:
     en: 'Workspace desks for DeepSeek Harness: native workspaces become desks with notes, pictures, links, outcomes, tasks and shared memory; session cards, handoff cards, an assistant rail and clipboard image paste are included.'
     zh: '给 DeepSeek Harness 的每个原生工作区一张会记得它的桌子：便签、图片、链接、成果卡、任务与共同记忆按工作区归位，并带会话卡、交接卡、右侧「本桌」助手栏和剪贴板贴图。'
   icon: https://raw.githubusercontent.com/CookieJobs/dsh-on-my-desk/main/assets/icon-180.png
   ```

   描述必须和代码实际能力一致，不加最高级或营销词。`category` 取插件实际做的事，最接近的是 `ui`；由维护者决定是否调整。
3. 提 PR 后等 CI 与维护者审阅。合并后站点与 dsh-market 目录会自动收录，通常一天内同步；可以在 awesome-dsh-plugin 的生成列表、[awesome-dsh-plugin.com/plugins.json](https://awesome-dsh-plugin.com/plugins.json) 或 dsh-market 里搜索 **DSH-on-my-desk** 确认。评审被要求修改时，在同一条分支上 push 修复并留一条说明即可。
4. 截图由插件自己的仓库声明：根目录 `screenshots.json` 按顺序列出 1–8 张 `docs/screenshots/` 下的图片（相对路径、png/jpeg/webp）。卡片图标是 GitHub 托管的 180×180 位图 `assets/icon-180.png`。这两样改了直接推自己的仓库，不需要再向目录提 PR。

## 5. 出问题时

- tag 与版本不符、tag 指错提交、版本不递增，都会在真正发布 npm 前失败。修好后推新的 tag；不要复用已发布的 npm 版本。
- 工作流在 npm 已接受发布后失败：等 registry 可读后对同一个 tag 重跑（Actions 的 Re-run jobs，或 `gh workflow run publish.yml --ref vX.Y.Z`）。它会跳过已发布提交，只补缺失步骤。
- 不要为了修一次失败删除或重建 tag、强推 `main`。npm 版本不可变；发错提交只能发一个新版本。
- 如果 GitHub Release 是草稿、或已经被标记为 latest 的版本更新了，先让人决定怎么处理草稿或旧 tag，不要删校验绕过。工作流会故意拒绝。
- 如果发布脚本已在本地 commit/tag，但 atomic push 失败：修好网络/远端后重试 `git push --atomic origin main refs/tags/vX.Y.Z`。若 tag 已存在或版本不对，停下来告诉用户。
- 如果本地 `--first-release` 预检发现 npm 上已有版本或 `latest`，说明包已不是全新包，停止并使用正常发版流程。
- 如果新包发布后只看到 `0.0.0-stage`：这是 npm 正在处理新包。脚本会把这种状态识别为 `NPM_PACKAGE_PROCESSING`，不要用 `--first-release` 去覆盖它；等实时版本清单出现真实版本、`latest` 指向它、`gitHead` 与发布提交一致后再推 tag。tag 工作流等待 registry 时也以实时版本清单与 dist-tags 为准。

## 6. DSH 升级之后

升级可能让插件**静默**坏掉：bundle 照常加载，某个界面却不再工作。先跑：

```sh
npm run check
npm test
npm run check:dsh
node scripts/check-dsh.mjs --url http://127.0.0.1:PORT
```

`check-dsh` 通过 Electron 运行时读**已安装的 DSH**，报告版本是否满足 `engines.dsh`，并逐个核对本插件依赖的扩展点：侧栏入口、主面板、会话标题栏入口、右栏 tab 类型与内容、路由鉴权策略、工作区注册表与环境目录、会话控制器、工具注册 / include、系统提示 section。缺失符号是硬失败，并提示去读已安装 DSH 的升级指南——先弄清迁移，不要直接放宽 `engines.dsh`。

可选的 `--url` 探针只回答每个路由是否**挂载且被鉴权**：匿名拿到 401/403 是对的（载体先鉴权），404 表示 bundle 没挂载或没启用，200 多半是别的页面回了 fallback。

静态检查看不到渲染坏掉。升级后实际点一遍这些界面：

1. 侧栏入口打开桌子，工作区 tab 和物件数量是真实的；
2. 任意 Session 标题栏的 **DSH-on-my-desk** 入口能打开右栏上下文版桌面；
3. 本桌会话卡、交接卡、「本桌」助手栏里的记忆搜索和归档；
4. 「新玩法」清单、回执、活页、文件卡、剪贴板贴图与明信片。

## 7. 展示图

`docs/screenshots/` 是插件自己仓库里的展示图，使用演示工作区数据，不包含用户的真实工作区内容；`screenshots.json` 决定 dsh-market 详情页的顺序。`docs/preview.jpg` 供详情页或旧入口回退使用。更新展示图后直接推自己的仓库，并让 `npm run check` 通过（它会检查 `screenshots.json` 的数量、路径和文件存在）。不要把 `browser-screenshots/` 里的本地验证截图提交进来，它已加入 `.gitignore`。
