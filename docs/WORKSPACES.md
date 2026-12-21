# 工作区承载桌子

v0.4.x 的产品与数据结构决定。一句话：**DSH 工作区是桌子的唯一身份；插件是每个工作区的一张桌面，不是另一套工作区管理器。**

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

- 只要 `workspaceRegistry` 的任一 workspace 的 `sessionIds` 含该 Session，就提供 18 个 `desk_*` 工具，并注入该工作区的桌面系统提示。
- 包括从 DSH 原生侧栏 / 新会话按钮启动的普通会话，以及被 fork 的子会话；不再有插件私有的 `deskOfSession` 名单。
- 不在任何原生工作区的 Session 无桌面工具与提示词。
- 这是产品上的统一，也是代价：纯代码工作区也会出现空桌 tab，相关会话会承担工具 schema 和提示上下文。

## 工作区生命周期

### 增加、改名、重排

全部由 DSH 管理。插件不复制工作区记录，也不提供创建 / 重命名按钮。

### 删除与归档

原生 `workspaceRegistry.delete` 不删文件与会话，只移除注册。Host 在每次 HTTP 状态 / 操作与挂载时对账当前工作区列表：

1. 刷新 `workspaceMeta[workspaceId] = { title, path, sessionIds }`（最后见到的快照，只供归档与找回，不驱动活跃工作区）。
2. 若 `state.desks` 有不在原生列表里的 id：调用 `archiveDesk`，把桌与最后见到的标题、目录、会话账本快照一起从 `desks` 移到 `archivedDesks`，保留便签、任务、记忆、引用；不清图片字节。
3. 若 `activeWorkspaceId` 已不存在，清为 `null`；Client 自动落到第一个剩余工作区。

### 找回一张归档的桌

任务面板的「归档的桌」列出 `archivedDesks`：标题、物品 / 任务数量和原目录。点「找回这张桌」调用 `POST /on-my-desk/api/archive/restore`：

1. Host 用原生 `workspaceRegistry.create(archived.path, archived.title)` 重新登记原目录；如果用户已经把同一目录重新加过，DSH 返回那个已有工作区。
2. `restoreArchivedDesk` 检查目标工作区当前没有自己的桌面内容；有内容就拒绝，不覆盖任何一方。否则把归档桌移到新的 `workspaceId` 下、设为活跃，并消费这条归档。
3. Host 对归档中最后的 `sessionIds` 逐个调用 `workspace.attachSession`。真实 DSH 会校验 Session header 的 `cwd` 是否等于该工作区路径；不匹配或已不存在的会话被跳过，并在响应里计数。
4. 原目录不存在 / `create` 失败时返回错误，归档保留，可修复目录后再试。

重新登记可能得到新的 `workspaceId`，所以桌数据必须从旧 id 移到新 id，任务的 `sessionId` 不需要改。会话账本快照来自插件最后一次在线的观察：如果离线期间又新建了会话，这些会话不会被挂回，仍留在 DSH 的未分组里；桌的便签、任务、记忆不受影响。任务若引用了没挂回的旧 Session，找回后也不能自动继续，需在原会话处理。

### 目录消失

注册表可能保留已有归属而目录暂时缺失；桌仍以 `workspaceId` 展示，便签与记忆照常可用。新建会话是否成功由 DSH 决定。

## 收工纸与接着做

收工纸是普通 `note` 物件上的一个可选 `handoff: { sessionId, generatedAt }` 标记：仍然可拖动、编辑、引用、删除；不算新物件类型。正文是给人和模型读的纯文本，固定四段：做成的事、定下的事（可空）、还没完（可空）、下一步。结构化输入只在 `desk_write_handoff` 工具调用里存在，落盘后以纸面正文为主，不额外保存「已完成/待办」数组，避免和正文/任务状态形成第二套真源。

- `writeHandoff` 同一 Session 只对应一张纸：再次收工原地替换正文、时间、纸高下限，不新增副本。`done` 至少一项、`next` 必须非空；没做成的事不能编造。工具在 Host 经 `boundDesk(exec)` 取得该 Session 所属工作区的桌，只有工作区成员能调用。
- **收工请求** `POST /handoff/request { workspaceId, sessionId }` 不自己调用模型。它检查原生工作区 / Session 归属与归档状态后，经 `sessionController.prompt(mode:'queue')` 向原对话排入一段 `[收工纸]` 提示；Agent 在随后的回合里调用 `desk_write_handoff`。这是一个真实 Session 的普通回合，仍受模型质量、排队和权限影响；请求成功只表示提示被接受，不保证纸已生成。
- **接着做** `POST /handoff/resume { workspaceId, noteId }` 检查纸仍有 `handoff` 标记，先 `newDeskSession(workspaceId)`（即 `sessionController.create({ workspaceId })`）开一段新的原生 Session，再用 `mode:'queue'` 发送 `[接着做]` 提示：先 `desk_read_note` 这张纸、核对现状、从「下一步」开始、不重做已经做成的事。新 Session 由 DSH attach 到这个工作区；同一张纸可被多次接着做，每次一段新对话，不消费纸。
- 收工不会自动建任务或写共同记忆；是否建任务 / 记忆由原对话按既有规则决定。接着做只是把纸的 id 和指令送进新会话，不复制历史消息、不替换模型或 Agent 预设。

## 迁移

v4 → v5 不迁移。用户确认原型阶段可重置：

- Host 读到旧 `version` / 旧 `desks` 数组会视为不可用，保留为 `state.json.broken-<timestamp>`，初始化空 v5。
- 旧 `desks/` 目录与 assets 不删除。新代码不再创建 / 使用 `~/.dsh/on-my-desk/desks/`。
- 空 v5 首屏由原生工作区列表即时填充；不会用任何示例桌 / 假记录。

## 未决

- 归档桌的显式删除、导出 / 合并两张归档桌；目前只有找回，且不覆盖有内容的工作区。
- 是否应该让「纯代码、不写材料」的工作区也能在插件里隐藏，同时不破坏 tab 与工作区一一对应的承诺；目前按真实工作区全量展示。
- 是否要把 18 个工具的 schema 进一步按需 / 精简加载，降低所有工作区会话的常驻上下文成本。
