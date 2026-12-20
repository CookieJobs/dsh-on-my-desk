# 工作区承载桌子

v0.4.0 的产品与数据结构决定。一句话：**DSH 工作区是桌子的唯一身份；插件是每个工作区的一张桌面，不是另一套工作区管理器。**

## 为什么不是「桌绑定工作区」

旧实现里，桌是插件自己的对象，有自建的 `id`、`name` 和 `sessionIds`；它恰好用一个隐藏目录作为会话 `cwd`。v0.4 改为：

| | 谁拥有 |
| --- | --- |
| 工作区身份 `workspaceId`、标题、目录、顺序 | DSH 原生工作区注册表 |
| 会话属于哪个工作区、会话本身 | DSH 原生会话 / 工作区账本 |
| 便签、图片、链接、应用入口 | 插件，按 `workspaceId` 属于某张桌 |
| 任务、引用、桌面共同记忆 | 插件，按 `workspaceId` 属于某张桌 |
| 用户明确「记住…」的长期记忆 | 插件，跨工作区 |

因此没有 `create-desk` / `rename-desk` / `delete-desk`，也没有插件自己的 `sessionIds`、`activeSessionId` 或桌面自带的 `name`。

## 数据流

- Client 订阅 live `ctx.workspaces.list`（`getSnapshot()` + `subscribe()`）。每个 `WorkspaceView` 给出 `workspaceId`、`title`、`path`、`sessionIds`；客户端把它和 Host 返回的 `state.desks[workspaceId]` 合成一张桌上的桌。
- Host 用 `ctx.get('workspaceRegistry')` 判断当前 Session 属于哪个工作区；按需用该 `workspaceId` 懒建一个空 desk slot。任何写入（便签、记忆、任务）才落盘，不含空桌。
- 从桌上新开对话：`sessionController.create({ workspaceId })`，不再传 `cwd`。DSH 根据工作区路径创建会话并 `attachSession`。fork 也由原生语义继承归属。
- `refs` 和 `tasks` 继续按真实 `sessionId` 建关系；是否属于工作区由 Host 在写入时校验，纯 store 不复制 DSH 的会话账本。
- 原生改名：tab 马上反映，工具与系统提示每次读取当前 `workspace.title`。原生重排：tab 顺序立即跟随。

## 所有属于工作区的会话

原先只有插件「从桌上开始」的会话能用 `desk_*`；既然工作区就是桌，v0.4 起：

- 只要 `workspaceRegistry` 的任一 workspace 的 `sessionIds` 含该 Session，就提供 17 个 `desk_*` 工具，并注入该工作区的桌面系统提示。
- 包括从 DSH 原生侧栏 / 新会话按钮启动的普通会话，以及被 fork 的子会话；不再有插件私有的 `deskOfSession` 名单。
- 不在任何原生工作区的 Session 无桌面工具与提示词。
- 这是产品上的统一，也是代价：纯代码工作区也会出现空桌 tab，相关会话会承担工具 schema 和提示上下文。

## 工作区生命周期

### 增加、改名、重排

全部由 DSH 管理。插件不复制工作区记录，也不提供创建 / 重命名按钮。

### 删除与归档

原生 `workspaceRegistry.delete` 不删文件与会话，只移除注册。Host 在每次 HTTP 状态 / 操作与挂载时对账当前工作区列表：

1. 刷新 `workspaceMeta[workspaceId] = { title, path }`（仅最后见到的元数据，供归档辨认）。
2. 若 `state.desks` 有不在原生列表里的 id：调用 `archiveDesk`，从 `desks` 移到 `archivedDesks`，保留便签、任务、记忆、引用；不清图片字节。
3. 若 `activeWorkspaceId` 已不存在，清为 `null`；Client 自动落到第一个剩余工作区。

重新添加同一路径会生成新的 `workspaceId`，旧归档不会自动接上。目前归档只有数据保留，还没有 UI 查看 / 恢复。归档时不重复存 `sessionIds`；任务仍保留 `sessionId` 作为历史引用，但原对话已不在这个工作区时，任务无法在该工作区继续。

### 目录消失

注册表可能保留已有归属而目录暂时缺失；桌仍以 `workspaceId` 展示，便签与记忆照常可用。新建会话是否成功由 DSH 决定。

## 迁移

v4 → v5 不迁移。用户确认原型阶段可重置：

- Host 读到旧 `version` / 旧 `desks` 数组会视为不可用，保留为 `state.json.broken-<timestamp>`，初始化空 v5。
- 旧 `desks/` 目录与 assets 不删除。新代码不再创建 / 使用 `~/.dsh/on-my-desk/desks/`。
- 空 v5 首屏由原生工作区列表即时填充；不会用任何示例桌 / 假记录。

## 未决

- 归档桌的查看、恢复 / 导出界面。
- 是否应该让「纯代码、不写材料」的工作区也能在插件里隐藏，同时不破坏 tab 与工作区一一对应的承诺；目前按真实工作区全量展示。
- 是否要把 17 个工具的 schema 进一步按需 / 精简加载，降低所有工作区会话的常驻上下文成本。
