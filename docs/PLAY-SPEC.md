# 新玩法试验包 · 实现契约（内部）

用户要一次看到《桌上还能放什么》里提到的全部物件与玩法，然后逐个试用决定去留。
这是一次「全都做出来、但要能分得开地评价」的试验包：每个玩法都要真实可用、能持久化、能在运行中的桌面上试；代码尽量按文件分工，互不覆盖。

范围（13 个，编号用于体验入口与验收）：

1. 回执（拍板卡 + 签收条）
2. 活页（会自己更新的纸）
3. 约定（会响的纸 / reminder）
4. 一叠（回形针 / stack）
5. 桌区（zone）
6. 文件卡（file）
7. 剪报（clip）
8. 草稿纸 + 草图纸（scratch + sketch）
9. 盖章与折角（marks）
10. 让 Agent 摆桌 + 指给你看（arrange + point）
11. 前后对照（compare）
12. 翻旧纸 + 抽一张（resurface）
13. 桌面导览 + 明信片（tour + postcard）

不改 DSH 原生能力；不新增依赖；不使用真实网络。UI 语言中文为主，保留 en locale 可读（en 可简略，但不能出现 undefined 的 key）。

---

## 一、数据模型（lib/store.js）

现有存储是 `state.desks[workspaceId].notes[]`，多个类型共用对象数组。**继续复用**，新增 3 种 object kind 和 4 种 paper role。

### 1.1 常量

- `OBJECT_KINDS = ['note', 'link', 'app', 'image', 'file', 'zone', 'stack']`
- `NOTE_ROLES = ['note', 'outcome', 'doc', 'checklist', 'receipt', 'live', 'clip', 'compare']`
- `STAMP_IDS = ['agreed', 'accepted', 'void']` → 已定 / 已验收 / 作废
- `CORNER_IDS = ['focus', 'later']` → 重点 / 待再看
- `LIVE_CADENCES = ['manual', 'daily', 'weekly']`
- `RECEIPT_KINDS = ['decision', 'acceptance']`／`RECEIPT_STATUSES = ['open', 'chosen', 'accepted', 'rework']`
- 长度上限（可微调，写入实现）：clip quote 1200，sourceLabel 120，compare 单侧 4000，receipt 标题 80 / prompt 400 / 选项 4 个各 60，live prompt 1200 / body 20000，mark 说明按需，zone title 40，stack title 60，file preview 800。

### 1.2 任意 note 纸上的可选字段

- `marks?: { stamp?: 'agreed'|'accepted'|'void', corner?: 'focus'|'later' }`
  - 归一化时丢弃非法值；空对象不保存。
  - 只允许在 `kind === 'note'` 的纸上；对 zone/stack/file 忽略。
- `reminder?: { at: string(ISO), text?: string, done?: boolean, doneAt?: string }`
  - `at` 必须可 `Date.parse`；非法丢弃。`done` 默认 false。
  - 只对 `kind === 'note'` 生效。
- `scratch?: true`（草稿纸）：只对 user 的 role `note` 生效；归一化保留；**Host 启动时清理所有 scratch 纸**（`purgeScratchNotes(state)`），客户端用 `purge-scratch` op 在页面卸载时清掉。
- 新 role 纸共用 `body`：第一行仍是标题（`noteTitle` 取第一行）。

### 1.3 新 paper role

#### receipt（回执）
`role: 'receipt'`，`receipt` 字段：
```js
{
  kind: 'decision' | 'acceptance',
  status: 'open' | 'chosen' | 'accepted' | 'rework',
  prompt?: string,           // 问题 / 要验收什么
  options?: [{ id: 'a'|'b'|..., label: string }], // decision 必填 2–4 项；id 稳定生成 a/b/c/d
  choiceId?: string,         // chosen 时
  response?: string,         // custom 的“都不行”文字 / rework 的反馈
  sessionId?: string,        // 原会话（Origin session）；没有就只记在桌上
  createdAt: string,
  decidedAt?: string,
  demo?: boolean
}
```
- body 由 title + prompt 组成（标题第一行，空行后 prompt；便于 search / desk_read_note）。
- 不可折叠：`isFoldedNote(receipt) === false`。`clientNoteRole` 返回 `receipt`。
- 视觉：回执纸（暖白/浅蓝均可，但不要用用户便签的黄）。状态决定章：chosen → 「已定」，accepted → 「已验收」，rework → 「待再改」，open 无章。

#### live（活页）
`role: 'live'`，`live` 字段：
```js
{
  prompt: string,            // 给 Agent 的刷新要求：看什么、怎么写
  cadence: 'manual'|'daily'|'weekly',
  time?: 'HH:MM',            // daily/weekly 用，默认 '09:00'
  weekday?: 0-6,             // weekly 用，默认 1（周一）
  auto?: boolean,            // cadence 非 manual 时默认 true
  updatedAt: string,         // 上次内容更新时间（创建时 = now）
  createdAt: string,
  history?: [{ at: string, body: string }], // 最多 5 条旧版本，最新在后
  sessionId?: string,        // 刷新时优先用的会话；可为空
  lastAutoAt?: string,       // Host 自动刷新冷却用
  pendingAt?: string         // 已请求刷新、等待 Agent 写回（updateLive 时清除）
}
```
- 不可折叠；`body` 是当前版；第一行必须保留标题。
- `isFoldedNote(live) === false`。

#### clip（剪报）
`role: 'clip'`（用户暖纸；也可由 Agent 创建，但通常用户），`clip` 字段：
```js
{ sourceLabel?: string, sourceKind?: 'session'|'link'|'note'|'manual', sessionId?: string, url?: string, noteId?: string }
```
- `body` 就是引文（≤1200），第一行 = 标题。带出处时显示「来自 · 《…》」，session 仍在本桌时点击可打开会话。
- 不折叠；`clientNoteRole` 返回 `clip`。

#### compare（前后对照）
`role: 'compare'`，`compare` 字段：
```js
{
  mode: 'text' | 'image',
  before?: string, after?: string,        // text 模式
  beforeLabel?: string, afterLabel?: string, // 默认 改前 / 改后
  beforeImageId?: string, afterImageId?: string // image 模式，指向本桌 image 对象 id
}
```
- `body`：text 模式为 `${title}\n\n改前\n${before}\n\n改后\n${after}`；image 模式为 `${title}\n\n改前图：<name>；改后图：<name>`（便于读/搜）。
- text 固定宽 560 左右、两栏；image 模式用两图叠放的对比滑杆（中间一条可拖的竖线）。
- 不折叠。

### 1.4 新 object kind

#### file（文件卡）
```js
{ kind: 'file', path: 'README.md' /* 工作区相对路径 */, name: 'README.md', ext: 'md', size: 12345, mtime: 'ISO', preview: '前几百字纯文本（二进制为空）', x,y,w:300,h:150, by }
```
- 标题 = name；metadata 由 Host 安全地读取工作区文件后写入；store 不读盘。
- 缺失文件在 UI 显示「文件不在了」。不允许改正文。

#### zone（桌区）
```js
{ kind: 'zone', title: '发布前', color: 0-3, x, y, w: 560, h: 380, by }
```
- 渲染在所有纸下面（zIndex 低 / canvas 排序最先）。拖标题栏移动，右下角可调大小；用户可改标题（`update-note` patch.title）。
- 「里面的纸」由几何决定：纸中心点落在 zone 矩形内即属于它（不存 zoneId）。UI 显示 `标题 · N 张`。

#### stack（一叠）
```js
{ kind: 'stack', title: '发布资料', noteIds: ['n-...'], x,y,w: 300, h: 150, by, color? }
```
- 成员纸仍是原 note（在 desk.notes 中，引用、记忆不变），但**归一化/创建时给成员写 `stackedInto: stack.id`**；`isCanvasNote` 对 `stackedInto` 的纸返回 false（不在画布、不进 count、不参与整理）。
- `normalizeDesk` 收尾时按 stack.noteIds 重置 `stackedInto`：过滤不存在的 id、过滤 zone/stack 本身、去重、每叠最多 12 张；空叠丢弃；一个成员只属于一叠（先到先得）。`delete-note` 删除 stack 或成员时维护 `stack.noteIds`；删 stack 等于「解开」——清除成员 `stackedInto`。
- `createStack` 默认 title `一叠`；UI 显示 `title · N 张`。
- 拖叠到对话 → 把叠内所有成员 id 加为该会话引用（用 `add-refs` op）。

### 1.5 归一化要点（normalizeDesk）

- 新 fields 使用小 helper 归一化，**旧数据不新增字段、不改变输出**（现有 deepEqual 测试必须过）。
- 新 kinds 按分支归一化；未知 kind 仍回落 note。
- stack 收尾：`const stacks = notes.filter(kind==='stack')` → 重置成员 `stackedInto`。
- `isCanvasNote(note)`：handoff/progress/archived 仍 false；`stackedInto` 也为 false；其它 true。
- `isFoldedNote(note)`：receipt/live/clip/compare 一律 false；其余保持旧逻辑。
- `NOTE_ROLES` 扩展后，归一化默认 role 分支要保证：user 的 clip 不被当 agent 折叠；新 role 不丢。
- `noteTitle` 支持 file/zone/stack；`objectSummary` 支持新 kinds/roles（clips 显示引文，receipt 显示 title/prompt，live 显示更新时间，对比显示 title 等）。

---

## 二、Store 导出函数与 op（lib/store.js）

新增导出（名字固定，Host 直接用）：

```js
createReceipt(desk, input = {}, by = 'user')      // → note
respondReceipt(desk, noteId, response)            // → { note, replyText, sessionId }
  // response: { action:'choose', choiceId } | { action:'custom', text } | { action:'accept' } | { action:'rework', text }
  // 校验：decision 只能 choose/custom；acceptance 只能 accept/rework。open 才能响应；rework 后也可再 accept？v1 允许 accepted/rework 后再 accept。
  // replyText：给原会话的短提示（如“【拍板 · 《title》】我选了：「选项」。请按这个继续。” / “【验收 · 《title》】我收下了。” / “【验收 · 《title》】再改改：<feedback>”）
createLive(desk, input = {}, by = 'user')         // → note
updateLive(desk, noteId, input = {})              // input.body；校验 note 是 live；把旧 body 推进 history（最多 5）；新 body 第一行确保是 title；清 pendingAt；updatedAt=now；fit 尺寸
createCompare(desk, input = {}, by = 'user')      // input 可含 title,before,after,beforeLabel,afterLabel,beforeImageId,afterImageId；自动 mode
createClip(desk, input = {}, by = 'user')         // input: quote, sourceLabel?, sourceKind?, sessionId?, url?, noteId?
createStack(desk, input = {})                     // input: title?, noteIds[]（≥1）, x?, y?
unstack(desk, stackId)                            // 清成员 stackedInto，移走 stack（不删成员）
createZone(desk, input = {})                      // input: title?, x?, y?, w?, h?, color?；默认 560×380
createFile(desk, input = {})                      // input: path, name, ext?, size?, mtime?, preview?（Host 校验后传入）
createScratch(desk, input = {})                   // input: body?, color?；用户 note，scratch=true，自动聚焦由客户端处理
purgeScratchNotes(state)                          // Host 启动 & purge-scratch 用：清掉所有 desk 的 scratch 纸（返回数量）
setMarks(desk, noteId, patch)                     // patch: { stamp?: id|null, corner?: id|null }，null 清；空则删 marks
setReminder(desk, noteId, input)                  // { at, text? }；ISO 校验；done=false
ackReminder(desk, noteId)                         // done=true, doneAt=now
clearReminder(desk, noteId)
liveIsDue(live, now = new Date())                 // bool：daily/weekly + auto !== false，且最近一次应刷新时刻 > live.updatedAt（手动刷新也推迟下一次）
```

新增 `applyOp` 分支（全部要求合法 workspaceId；错误消息中文、短）：

- `respond-receipt {noteId, action, choiceId?, text?}` → `respondReceipt`
- `create-receipt {kind?, title, prompt?, options?, sessionId?}` → `createReceipt(desk, op, op.by === 'agent' ? 'agent' : 'user')`
- `create-live {title, prompt, cadence?, time?, weekday?, auto?, body?, sessionId?}`
- `update-live {noteId, body}`
- `create-compare {...}`
- `create-clip {...}`
- `create-stack {title?, noteIds, x?, y?}`
- `unstack {noteId}`
- `create-zone {title?, x?, y?, w?, h?, color?}`
- `create-scratch {body?, color?}`
- `keep-scratch {noteId}` → 删 scratch 标记
- `purge-scratch` → 清本桌 scratch
- `set-marks {noteId, marks}`
- `set-reminder {noteId, at, text?}`
- `ack-reminder {noteId}`
- `clear-reminder {noteId}`
- `add-refs {sessionId, noteIds[]}` → 追加引用（去重、上限 MAX_REFS_PER_SESSION）

修改现有行为：

- `update-note`：对 `kind === 'zone' || kind === 'stack'` 允许 `patch.title`（string，≤80）；对 `kind === 'file'` 允许改 `x,y,w,h` 但不改 title/body。对 note 的 x/y/w/h 仍按旧逻辑。新 kinds 的 x/y/w/h 也要 shapeObject 边界合理：zone 260–1600 × 180–1000；stack 220–460 × 100–280；file 240–460 × 100–260；compare 纸宽可到 680。
- `add-ref`：如果 noteId 是 stack → 把栈成员 id 全部加入（不要把 stack 本身塞进去）；普通照旧。
- `delete-note`：若删除 stack → 清成员 stackedInto；若删除被叠成员 → 从 stack.noteIds 移除（空叠删除）；其余照旧（refs 清理等）。
- `applyOp` default 前不需要其他大改。
- `create-note`：user 草稿纸不通过它；保持旧行为。
- `archive-note` / `restore-note` 对 note kind 的新 role 也生效即可。

### Store 测试

新增 `scripts/test-play.mjs`（node --test），至少覆盖：
- 新字段归一化（marks/reminder/scratch/receipt/live/clip/compare）与非法值丢弃、旧数据 roundtrip 不变；
- 回执创建/decision 选择/custom/acceptance accept/rework 与 replyText、状态校验；
- 活页创建/更新历史（最多 5、旧版可看、标题保留、pending 清理）、`liveIsDue`；
- 剪报/对照（文字 + 图片模式校验 image id）/草稿纸 + 保留 + purge；
- 一叠：成员隐藏（isCanvasNote false）、删除/解开恢复、add-ref 展开、归一化重置；
- 桌区：创建/标题/尺寸/归属（可选 helper `zoneMembers(desk, zoneId)` 若实现）；
- 盖章/折角/约定设置、ack、清除；
- `add-refs`。
并在根 `package.json` 的 `test` 脚本里追加 `node --test scripts/test-play.mjs`（放最前或 store 后都行）。

---

## 三、Host（index.js）

### 3.1 新 HTTP 路由

前缀仍 `/on-my-desk/api`；用 `url.pathname` 判 route，`url.searchParams` 取 query。

- `POST /receipt/respond` `{ workspaceId, noteId, action, choiceId?, text? }`
  - 校验 workspace / note；
  - `respondReceipt(desk, noteId, …)` 改 state；拿到 replyText + sessionId；
  - 若 sessionId 在本工作区且未归档，用 `promptDeskSession` / `controller.prompt({requestId, sessionId, mode:'queue', content:[{type:'text',text:replyText}]})` 发送；失败不要丢 already-recorded 状态：返回 200 `{ ok:true, state, sent:false, message }`（或 400 并保持状态；推荐 200 + sent:false 给出说明）。无 session 时 sent:false 但状态成功。
  - 成功 200 `{ ok:true, state, sent:true, message:'已回复原会话' }`。
  - 并发/重复提交：状态已不是 open 且 action 不匹配时由 respondReceipt 抛错 → 400。
- `GET /files?workspaceId=…` → `{ ok:true, files:[{ path, name, ext, size, mtime }] }`
  - 用 `workspaceDirectory(workspace)`（DSH 0.4：`workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)`）；不存在/不可读 → 400 或 files: []（友好错误）。
  - 递归深度 ≤ 4；跳过 `.git`, `node_modules`, `dist`, `build`, `coverage`, `.next`, `browser-screenshots` 等；跳过隐藏文件/目录；常见扩展白名单（md, txt, json, yaml, yml, js, mjs, cjs, ts, tsx, jsx, css, html, py, rs, go, sh, toml, csv, pdf, doc, docx, xlsx, pptx, png, jpg, jpeg, webp, gif, svg, log）；上限 300 个，按 mtime 降序；每个文件 ≤ 5MB 才入列。
- `POST /file/add` `{ workspaceId, path }`
  - 安全解析：工作区默认环境的主目录为根，拒绝绝对路径/`..`/越界/符号链接逃出；必须常规文件、≤ 2MB 采用 preview（文件本身可大，但仅文本类读前 800 字）；返回 `{ ok:true, state, objectId }`。
  - 预览：文本扩展读前 800 字（utf8；去 NUL 视为二进制）；二进制 preview 空。
  - 校验失败 400 中文原因。
- `POST /file/reveal` `{ workspaceId, objectId, mode?: 'reveal'|'open' }`
  - 找 file 对象（id）→ 重解析路径（再校验存在）→ `execFile('open', [mode === 'open' ? abs : '-R', …])`（macOS；非 darwin 直接 400 提示不支持）。不阻塞太久；成功 `{ ok:true }`。测试不要真的调用（或 mock）。
- `POST /live/refresh` `{ workspaceId, noteId, auto?: boolean }`
  - 找 live note；在内存 `refreshingLive` Set 防重；session = `live.sessionId || origin.sessionId` 若仍在本区且未归档；否则用 `newDeskSession(workspaceId)` 并写回 `sessionId`。
  - 设 `live.pendingAt = now`、`sessionId`、writeState；`promptDeskSession` 内容见下；成功 `{ ok:true, state, sessionId }`；失败清 pendingAt 并 400/500。
  - 提示词：
    `【活页】请刷新桌上的活页 [<id>]《<title>》。\n刷新要求：<live.prompt>\n先看需要的材料（可用 desk_look / desk_read_note / read_image / web_fetch），然后用 desk_update_live(noteId, body) 把最新一版写回这张纸——不要另建新纸，第一行保留标题。写完后回用户一句。`
  - 若 `auto:true`：成功/失败都记 `live.lastAutoAt = now`（失败也不要每分钟重试）。
- **自动刷新**：Host 里 `setInterval(checkLive, 60_000)`（`timer.unref?.()`；用 ctx.effect 清理）。对每个 desk 的 live note：`liveIsDue(live, now)` 且不在 `refreshingLive`、`lastAutoAt` 距今 > 30 分钟 → 调用同一刷新函数（auto）。注意不要因 state 尚未 normalize 等崩。不要影响测试进程退出。
- `POST /op`：沿用现有；新的 op 由 store.applyOp 直接支持，一般不需改。`purge-scratch` 也走 op。

### 3.2 新 Agent 工具（在 `defs` 数组里追加，工具总数 20 → 27）

保持现有风格（中文描述、`TOOL_OUTPUT()`、`boundDesk(exec)`、出错返回中文短句而非 throw、成功后 `writeState()`、`touchActivity`）。每加一个工具都要 `desk_look` 清单/描述里被 Agent 理解。

1. `desk_create_receipt`
   - params: `kind` ('decision'|'acceptance', required), `title` (string, required), `prompt` (string, 问题/验收说明), `options` (string[], decision 2–4 个；acceptance 不用)
   - 用 `createReceipt(desk, {kind,title,prompt,options,sessionId: sessionOf(exec)}, 'agent')`。
   - 返回：放好了回执 id；decision 要说“用户会在桌上选；选完结果会回到这个会话，接下来请停下等用户拍板，不要再催”；acceptance 类似“请等用户签收”。
   - touchActivity：`放了一张拍板卡《…》` / `放了一张签收条《…》`。
2. `desk_request_signoff` **不做**（合并到 above；kind='acceptance'）。
3. `desk_create_live`
   - params: `title`, `prompt`（刷新要求）, `body`（第一版内容）, `cadence` ('manual'|'daily'|'weekly'), `time` ('HH:MM'), `weekday` (0-6), `auto` bool
   - `createLive(desk, {..., sessionId: sessionOf(exec)}, 'agent')`；返回 id + 怎么更新 (`desk_update_live`) + 下次刷新说明。
4. `desk_update_live`
   - params: `noteId`, `body`；`updateLive(desk, noteId, {body})`；返回确认。只允许 live 纸。
5. `desk_create_compare`
   - params: `title`, `before`, `after`, `beforeLabel?`, `afterLabel?`；文本对照；`createCompare(desk, {...}, 'agent')`；返回 id。
6. `desk_place_file`
   - params: `path`（工作区相对路径）；用 Host 的文件解析 helper（和 /file/add 共用）→ `createFile(desk, meta)`；返回 id + size/preview 摘要；找不到/越界给中文错误。
7. `desk_arrange`
   - 让 Agent 摆桌/圈重点：
     ```
     zone?: { title, x?, y?, w?, h?, color? }   // 可选：先建桌区（用 createZone）
     moves?: [{ id, x?, y?, zone? }]            // zone 可为桌区 id 或标题；给了 zone 就自动排进该区空位（内边距 24，上边 54，一行排不下换行）
     point?: string[]                           // 1–5 个 object id，让它们在桌上亮一下
     ```
   - 至少一个动作；逐个校验 id 存在且是画布上的东西（zone/stack 也可移动? 允许，除自己不动的；简单允许）。返回做了什么。设置 activity.highlight。
   - 注意 Agent 无法计算复杂布局：如果给 `moves` 没有 x/y/zone → 忽略/报错说明；`point` 只亮不移动。
8. `desk_point`
   - params: `noteIds` (1–5 个 id)；只设置 activity.highlight（见下），不改位置；返回“已指给用户看”。
   - 也可不单独做：但“聊天里提到哪张纸，那张纸轻轻亮一下”需要它。保留。
   
另外 `desk_read_note` 读取成功时也可顺带 `touchActivity` + highlight（[note.id]），让引用某张纸时亮一下。

**activity.highlight**：`touchActivity(deskId, text, sessionId, highlightIds?)` 扩展为 `activity = { deskId, sessionId, text, at, highlight: highlightIds?.length ? { noteIds: [...], at: nowIso() } : undefined }`。`publicState()` 原样带出；客户端监听 `activity.highlight.at` 做 2.4s 的轻亮。旧调用不受影响。

### 3.3 `desk_look` / manifest / system prompt / counts

- `objectCounts(desk)` 加 file / zone / stack / 新 role 的中文计数（注意 stack 成员已 isCanvasNote false，不重复计数；zone 也许计“桌区 N 个”）。
- `lookText` 与 `manifestLines` 增加：
  - 新 notes role：显示 `回执《…》· 待拍板/已定/已验收/待再改 · 选项…`、`活页《…》· 每天 09:00 · 上次更新…`、`剪报《…》· 来自… · 引文…`、`对照《…》· 改前/改后…`；marks (`盖章：已验收` / `折角：重点`) 与 reminder (`约定：时间 · 到期`)。
  - 新 kinds：`文件《name》 · path · size · preview`；`桌区《title》 · w×h · 里面 N 张`；`一叠《title》 · N 张：…`。
  - `desk_read_note` 对新 kinds：file 返回 path/preview（并提示可用文件工具读原文）；zone/stack 返回构成。
  - `desk_create_note` 的说明不需要变。
- `systemPrompt`（约 1650–1840 行）末尾的“写什么用什么 / 工具说明”追加一小段新玩法工具指引：什么时候用回执（要用户拍板/验收）、活页、对照、文件卡、摆桌/指给你看。保持简短，不要变成手册。
- 更新 `IMAGE_LABEL`/`KIND_ORDER`（若有）以支持新 kind；`paperLabel`、`objectAuthor` 新 role。
- 旧测试的 `defs.length` 20 → 27；`registry.getAll(...).length` 2xx 也改 27。新增内容写进 `scripts/test-host.mjs` 或新 `scripts/test-host-play.mjs` 并在 npm test 里跑。

### Host 测试要求

新增 `scripts/test-host-play.mjs`（或追加到 test-host 也可，但尽量拆出来减少冲突）。覆盖：
- `/receipt/respond`：decision choose → state 更新 + prompt 发到正确 session；custom；acceptance accept/rework；无 session/已归档时的 `sent:false` 不丢状态；非法操作 400。
- `/files` 与 `/file/add`：真实临时工作区文件（创建临时目录/文件）；越界 `../` 被拒；preview 截断；`/file/reveal` 不实测（或跳过）。
- `/live/refresh`：创建 live → refresh 发 prompt + pendingAt → `desk_update_live` 清 pending、写 history；并发防重。
- 新工具存在、可调用：`desk_create_receipt`、`desk_create_live`、`desk_update_live`、`desk_create_compare`、`desk_place_file`、`desk_arrange`、`desk_point`；`desk_look` 里能看到它们放的东西。
- auto 刷新 timer：可仅测试 `liveIsDue` + 手动刷新路径，避免等待 60s。若实现 timer 需保证进程能退出（unref）。

---

## 四、Client（client.js）

原则：延续「云白浅蓝、安静的工作台」气质。新东西不能像玩具或控制台；实验性用词用「新玩法」「试用」，不写“beta/实验版本号”。不要加渐变发光、渐变按钮、emoji 图标堆砌（工作区图标除外）。

### 4.1 新入口

- 顶栏右侧（动态 / 本桌 旁边）加一个按钮：**「新玩法」**（或 `新玩法` with a small spark icon）。点击打开 `PlaySheet` 弹层（形制参考 ActivitySheet / 本桌 sheet，居中或右侧浮层，可滚动、Esc 关闭、点遮罩关闭）。
- `PlaySheet` 分组按编号列出 13 个玩法：每行（序号、标题、一句说明、一个「试试」按钮）。点击后：
  1. 回执 → 放一张示例拍板卡（`op create-receipt`，title 如「周五发不发公告？」prompt + 两个选项），并关掉 sheet、reveal 新纸；另可放一张示例签收条？单独一行或回执行内两个按钮「拍板卡 / 签收条」。简单：回执行有「放一张拍板卡」和「放一张签收条」。
  2. 活页 → 放一张示例活页（`op create-live`，标题「今天先看这三件事」，带一段示例正文、manual 或 daily 09:00；说明可点「刷一下」）。
  3. 约定 → 说明「在任意一张纸上点 ⋯ → 设个时间」+ 一个按钮「给示例便签设个约定」：`op create-scratch`? Hmm；或者挑一张现有纸：更简单——打开 `ReminderDialog`，里面先选 target（现有纸列表）+ 时间；default target=latest。让 PlaySheet 行「试试」→ 打开 ReminderDialog。
  4. 一叠 → 打开 `StackDialog`（选纸、标题、确认）。
  5. 桌区 → 直接 `op create-zone`（默认标题「新桌区」/「发布前」？）、关闭 sheet、reveal；用户可点标题改字、拖边框。
  6. 文件卡 → 打开 `FilePickerDialog`（fetch `/files?workspaceId=`）。
  7. 剪报 → 打开 `ClipDialog`（空）。
  8. 草稿纸 + 草图纸 → 行内两个按钮：「写草稿」→ `op create-scratch`（空纸，聚焦）；「画草图」→ 打开 `SketchPad`。
  9. 盖章与折角 → 说明「在任意一张纸的 ⋯ 菜单里盖章 / 折角」；按钮「挑一张纸」→ 打开 `MarksDialog`（选纸 + 印章/折角）或直接说明。**推荐有 PaperMenu**（见 4.3）。
  10. 让 Agent 摆桌 → 说明文字 + 一组可复制的示例指令（点一下复制）：`把桌上有『发布』的纸都挪到左边` / `把这两张并排让我比一比` / `指给我看那张最要紧的`。或者按钮「复制一句」。
  11. 前后对照 → 打开 `CompareDialog`（文字 / 图片）。
  12. 翻旧纸 → 打开 `ResurfaceDialog`。
  13. 桌面导览 + 明信片 → 两个按钮：「开始导览」/「做张明信片」→ 对应组件。
- 也可在底栏新增草稿/草图纸入口？不必；PlaySheet + 纸张菜单已足够。保持 dock 原样。

### 4.2 纸张与对象渲染

- `clientNoteRole(note)` 增补 `'receipt','live','clip','compare'`；`isCanvasItem(note)` 增补 `note.stackedInto` 隐藏；`paperIsFolded(note)` 对新 roles 返回 false；`deskCanvasNotes` 里 zone 最先渲染（z-index 0），其它照旧。
- **PlayPaper**：渲染 role 为 receipt/live/clip/compare 的纸（无论 by user/agent）。共用：
  - 悬浮/拖动（header 拖；避开 buttons/inputs/textarea）；丢到 `.omd-chatwin` 上则 `onQuote(note.id, sessionId)`；可选 resize（至少 contrast compare 宽度固定不需要）。
  - 顶部 bar：role 标签（回执 / 活页 / 剪报 / 对照）、by/source 标签、`…` PlayMenu、× 删除。
  - 盖满 `PaperMarks` 和 `ReminderChip`（见 4.4）。
  - 各 role UI：
    - **receipt**：标题（粗一点）、prompt；decision open：选项按钮（竖排/横排，主按钮轻蓝描边；至少 44px 高点击区）+「都不行，另说一句」切换输入 + 提交；已选：蓝/红色线印章「已定」+ 选中项 + 「已回复原会话」/「已记下」；acceptance open：「收下」主按钮 + 「再改改」→ 展开 textarea + 提交；rework：显示反馈 + 允许再次「收下」；accepted：印章「已验收」。响应调用 `POST /receipt/respond`；成功后 applyIncoming(result.state) + toast（`已收回执，回复已发回原会话` / 无 session 时 `已记在桌上`）；失败 toast。
    - **live**：标题、正文（只读，pre-wrap）、`上次更新 · 14:32`、cadence 文案（手动 / 每天 09:00 / 每周一 09:00）、按钮「刷一下」→ `POST /live/refresh`；`pendingAt` 且 <120s → 显示「更新中…」并禁用；历史版本（`history` 非空）→ 可展开「看旧版」；若 body 空显示占位。
    - **clip**：引文大一点、引号、来源行（`来自 · 《会话标题》` 可点击打开会话（若 session 仍在 `desk.sessionIds`）/ URL / 手填来源）；底部 `…`/删除。允许展开编辑引文？可选：用 textarea 失焦保存 body（像便签）；简单起见只读 + 一个「改字」小按钮切 textarea。
    - **compare**：text：两栏（改前 / 改后），标签、细竖线、可横向滚动/文本 pre-wrap；image：双图对比：用 `<img src={API_BASE + '/asset/' + encodeURIComponent(id)}>` 叠放；底板容器，上层图片按 `clip-path: inset(0 0 0 X%)`，中间竖线 + 手柄，可 pointer 拖动（X 0–100）；缺图显示提示。顶部标签可写 `改前 / 改后`。注意图片可能是不同尺寸：用相同容器 contain，定位叠放。
  - 这些纸不需要折叠。
- **NoteCard** 补充：
  - scratch：bar tag 显示「草稿 · 不留」；底部加两个按钮「留下这张」（`onPatch(note.id,{...})`? 用 op `keep-scratch`）和「揉掉」（delete）。样式可稍草稿感（虚线边）。
  - 渲染 `PaperMarks`、`ReminderChip`、到期高亮 class `is-due`。
  - bar 增加 `…` 按钮 → PlayMenu。
- **AgentPaper** 补充：`PaperMarks`、`ReminderChip`、bar `…` PlayMenu；可被收进一叠、设约定、盖章折角等（通过 PlayMenu）。
- **ObjectCard** 补充：file 分支（见下）；其它（link/app/image）bar 可加 `…` PlayMenu（至少“收进一叠 / 剪一句 / 和另一张对照”适用；也可只对 note 类展示）。图片可被比较。
- **ZoneCard**：绝对定位，`left/top/w/h`；半透明浅蓝底、虚线/细线边框、圆角；标题在左上（可点击编辑 `<input>`，失焦保存 `update-note patch.title`），旁边 `· N 张`；拖标题/背景移动（保存 x/y）；右下角 resize（保存 w/h）；`…`/× 删除（删除 zone 不删里面的纸）；zIndex 0；不要盖住纸的指针事件（zones behind; only its own header/handles catch pointer）。zone 内成员由几何计算：其他 canvas item 中心在 rect 内。
- **StackCard**：卡片外形（跟一叠纸一样，背后可叠 2 层阴影/薄纸边）；标题 `title · N 张`；显示 member 标题列表（最多 4 + 更多）；按钮「摊开」→ 打开 `StackSheet`（模态/浮层，列出成员纸摘要，可滚动；点一张可关闭并 reveal 它？至少可看）；「解开」→ `op unstack`；拖到对话 → 把成员加引用（用 `add-refs` 或 `onQuoteMany`），引用 toast 带上张数；× 删除叠（成员保留并重新出现）；`…` PlayMenu 可改叠名、解开。拖拽移动保存 x/y。
- **FileCard**：用 ext 显示一个简单的文件图标/扩展名方块；文件名、相对路径、大小/修改时间；preview（等宽小字，最多 ~4 行，省略）；按钮「看全文」/「在访达中显示」→ `POST /file/reveal` mode reveal（若失败 toast）；双击整卡 → `POST /file/reveal` mode open（或只做按钮）；拖到对话 → quoteNote。× 删除。缺失文件：灰色「文件不在了」。尺寸固定 300×~160，可拖；resize 可选。
- **SketchPad**：模态，浅色纸、canvas 约 640×420（Retina 支持：按 DPR 放大内部尺寸）；笔色 2–3 个（墨蓝/石墨/琥珀），粗细 2–3 档？至少能画；清空 / 撤销一笔（保存 strokes 数组重绘）; 「放到桌上」→ `canvas.toDataURL('image/png')` → `POST /image {workspaceId,name:'草图 · HH:mm', data, width, height}` → 新 image 上桌；关闭。鼠标/触控 pointer events。空画布按禁用。
  - 也可加 checkbox「顺手带进当前对话」— 保存后如果存在 activeSession 就 `add-ref`；可不做，默认不做；toast 提示“已上桌，拖进对话或让 Agent 看看”。
  - `POST /image` 已有 body 大小限制；640×420 白底 PNG 可能超 512KB？`MAX_IMAGE_JSON_BODY` 允许大图；base64 ~ maybe 100-300KB fine. 用白底/浅纸色并压缩到合理；避免透明大文件。若太大可降分辨率。
- **ClipDialog**：引文 textarea（自动 focus，最多 1200）、来源 label（可选，预填当前会话标题/链标题）、可选「来自哪个对话」。创建 → op create-clip。若由选中文字触发，预填 quote + 来源 session id/title。
- **FilePickerDialog**：加载 `/files`，搜索框、列表（名称 + 相对路径 + 大小），点击一项 → `/file/add` → 上桌、关窗、reveal。空/失败/无文件提示。Esc / 遮罩关闭。
- **CompareDialog**：模式 tabs「文字」「图片」。文字：title（可选）、改前 textarea、改后 textarea、标签默认；图片：选两张现有图片（卡片/下拉；若少于 2 张，提示先放两张图片并禁用）。确认 → op create-compare（图片模式传 beforeImageId/afterImageId）。上桌后 reveal。
- **StackDialog**：标题输入（默认「一叠」）、复选列表（现有 canvas papers；排除 zone/stack；若是从某张纸的 `…` 菜单进入，预选该纸）。至少选 1 张（2 张更有意义）；确认 → op create-stack → 关窗、toast「已夹成 3 张的一叠」。若已有叠，把其中的成员从可选列表排除/标注。
- **ReminderDialog**：选择一张纸（如从纸菜单进入则固定 target；从 hub 进入有列表）＋ 时间。时间控件：`datetime-local`（min now）或快捷按钮「1 小时后」「明天 09:00」「周五 18:00」；文字说明可选（默认「再看一遍这张纸」）。保存 → op set-reminder；已有约定则显示并可清除。到期响应见 4.4。
- **ResurfaceDialog**：顶部两页签「翻旧纸」「抽一张」。翻旧纸：候选 = 已收起 papers（含新 roles/ scratches? 不 scratch）+ desk.memory（有 title/text）+ 可含 progress 条目？简单：archived notes + desk.memory entries。显示一张：如果是 note → 标题 + 内容摘要（≤200字）+ 日期；操作「放回桌上」→ restore-note（memory 项无此按钮，只有换一张）；「换一张」随机另一个；「收起」仅关闭。抽一张：从 canvas 非 zone/stack 纸中随机（排除当前抽中的）；显示标题 + 摘要；「就是它」→ reveal + close；「再抽一张」。少于 2 候选时隐藏/禁用换一张。
- **TourOverlay**：取 canvas 纸（排除 zone/stack；至少 1 张）按顺序（outcomes → clips → docs → checklist → notes → live → compare → receipt → files?）；只做最多 6 张。进入后显示：深一点的遮罩/轻暗化？不能太黑；底部或右侧一张白色卡片：`1 / 4 · 角色`、标题、一行摘要（outcome.result / receipt.prompt / clip 引文 / live 更新 / body 首段 / file path）、按钮「上一张 / 下一张 / 结束」。每一步让对应纸可见（移除遮罩？）并 `revealRect` 或设置 view 中心到该纸（可平滑/直接）。最简单的视觉：半透明 backdrop + 目标纸 z-index 提升 + 光圈，通过给场景容器加 `tourActive` class 和 `data-tour-id` 做目标高亮；其它纸变淡（opacity .35）；目标正常。右侧卡片。键盘 ←/→/Esc。退出恢复。若 0 张 → toast「桌上还没有可以导览的纸」。
- **PostcardDialog**：生成一张 1024×640 的明信片（canvas 绘制，_可见预览_）：云白到浅蓝渐变底、左上工作区名《…》+ 日期、标题「这张桌最近留下了」；列 3 条（有 title 的纸张：outcome/文案/活页/剪报/对比/便签），每条主标题 + 一句摘要；底部小字「DSH-on-my-desk · 共 N 张纸 · M 条记忆」+ 装饰性细线/小点。按钮：下载 PNG（a.download = `桌上明信片-${workspaceName}.png`）、关闭。用系统字体；不要依赖图片资源（或 fetch brand icon 并 drawImage 可选；失败忽略）。
- **PaperMenu（`…` 弹出菜单）**：在纸张 bar 中点击 `…`；popover 挂在纸内（absolute），不越出太多；项目：
  - 折角：重点 / 待再看（已选则取消）
  - 盖章：已定 / 已验收 / 作废（已有则取消）
  - 设个约定… / 改约定… / 取消约定
  - 收进一叠…（打开 StackDialog 预选）
  - 剪一句…（打开 ClipDialog，quote 预填正文第一段 ≤120 字）
  - 和另一张对照…（打开 CompareDialog，文字模式 before 预填本纸摘要；图片模式若本纸是 image 预选）
  - 让 Agent 看看（可选：打开对话？不做）
  - Esc / 点外部关闭。`…` 按钮 aria 标签。
  - 菜单里每一组加小节标题；action 后关闭。所有状态用 `doOp`（set-marks / set-reminder / clear-reminder）或打开相应 dialog。
- **到期提醒**：客户端定时（每 15s + state 变化）算出 `dueNotes`（reminder.at <= now && !done）。卡片上显示 chip：未到期 `约定 · 明天 09:00`；到期 `到点了 · <text / 再看一遍>` 带「知道了」按钮（op ack-reminder）。首次到期时（localStorage 记忆 noteId+at，避免刷新反复弹）发 toast `⏰ 《title》到点了…`（可带 action「知道了」）。页面级：不需要 Notification API。
- **聊天选区剪报**（可选但尽量）：在 `.omd-chatwin` 内鼠标选中文本（mouseup）且选区非空 ≤1200 → 在选区附近显示小浮钮「剪到桌上」；点击打开 ClipDialog 预填选区、来源为当前会话（从 `.omd-chatwin[data-session-id]` 取），并清选区。若定位/选区在嵌入内容里不可行，至少保留 ClipDialog 手动粘贴；不要为它破坏聊天交互。
- **高亮**：监听 `activity.highlight`（`at` 变化）；把 `highlightIds` 存 state，2.4s 后清；给对应 `[data-note-id]` 加 class `is-pointed`（CSS 蓝色柔光/描边动画，prefers-reduced-motion 降级为静态描边）。`desk_point` 与 `desk_read_note` 触发。
- **排版**：新纸宽度建议：receipt 400–420，live 380–420，compare 560–620，clip 320–360；高度可视内容适配或给最大高 + 内部滚动。不要在场景里溢出遮挡其它纸太厉害；`placeNote` 会自动安排。
- **测试**：更新 `scripts/test-client-view.mjs`：`clientNoteRole` 新 role、`paperIsFolded`、`isCanvasItem` stackedInto；如新增纯 helper（如 `dueReminders`、`stackMembers`、`playRelease` 等）导出到 `__view.play` 并测试。确保现有 33 项 client tests 仍过。**不要**让 client tests 依赖真实 DOM。

### 4.3 新 i18n 文案

在 client.js 的 ZH / EN 字典里添加 key（新 key 命名建议 `play.*`、`receipt.*`、`live.*`、`clip.*`、`compare.*`、`stack.*`、`zone.*`、`file.*`、`tour.*`、`postcard.*`、`resurface.*`、`marks.*`、`reminder.*`）。en 可保持可读即可。避免硬编码中文在组件里（可少量 fallback，但最好走 tt）。

### 4.4 全局状态/交互

- 新增 state：`playOpen`（sheet）、`paperMenu`、`clipDraft`、`compareDraft`、`filePicker`、`stackDraft`、`reminderDraft`、`resurfaceOpen`、`tour`、`postcardOpen`、`sketchOpen`、`highlight`、`stackOpenId`、`dueTick` 等；或统一 `playModal` 对象。由 UI agent 设计，但要清晰、避免冲突。
- `setModal` 现有用于 link/rename/delete；可复用或新增独立状态，不影响既有 modal 逻辑。
- Esc：现有 keydown 处理里已有多个 open state 依赖；按需扩展，确保 Sheet/Dialog 关闭。
- 新关闭/遮罩按钮要有 aria-label；焦点可到手；不要抢 focus 造成聊天输入打不了字。新 dialog 尽量用已有 `omd-dialog` 样式模式；查看现有 LinkDialog 的 trap / focus 处理并复用。

---

## 五、文件与协作

| 文件 | 所有者 | 备注 |
|---|---|---|
| `lib/store.js`、`scripts/test-play.mjs`、`package.json` | store 负责人 | 只改 store 层和测试脚本；不动 client/index |
| `index.js`、`scripts/test-host.mjs`（或 `scripts/test-host-play.mjs`）、`package.json` 测试行 | host 负责人 | 依赖 store 导出名（见上）；若 store 未完成，先按契约写，不要改 store |
| `client.js`、`scripts/test-client-view.mjs`、`locale/*.json`（若需） | UI 负责人（可分两棒） | 不动 store/index |
| `README.md` / `PRODUCT.md` / `DESIGN.md` / `docs/COMPARE.md` / `docs/WORKSPACES.md` | 文档负责人（最后） | 等实现稳定后写 |
| `docs/PLAY-SPEC.md` | lead | 本文件 |

约束：
- 不 git commit / 不重置别人的改动；只用局部 patch；不要 `rm` 现有文件。
- 修改前读目标文件相关段落；大文件用 grep/sed 定位，不要 `cat` 400KB。
- 每完成一段跑 `node --check`；完成后跑 `npm test` 或自己负责的测试。
- 相互依赖名字严格按本契约；若必须变更，先在 `docs/PLAY-SPEC.md` 顶部「变更记录」写一句并通知 lead。
- 不要改用户桌子状态数据（state.json）来做开发测试；测试用临时 DSH_HOME。
