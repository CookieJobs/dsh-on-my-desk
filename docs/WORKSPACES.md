# 工作区承载桌子

v0.4.x 的产品与数据结构决定。一句话：**DSH 工作区是桌子的唯一身份；插件是每个工作区的一张桌面，不是另一套工作区管理器。**

## 为什么不是「桌绑定工作区」

旧实现里，桌是插件自己的对象，有自建的 `id`、`name` 和 `sessionIds`；它恰好用一个隐藏目录作为会话 `cwd`。v0.4 改为：

| | 谁拥有 |
| --- | --- |
| 工作区身份 `workspaceId`、标题、目录、顺序 | DSH 原生工作区注册表 |
| 会话属于哪个工作区、会话本身 | DSH 原生会话 / 工作区账本 |
| 便签、成果卡、文档纸、清单卡、图片、链接、应用入口、交接卡、进展时间线 | 插件，按 `workspaceId` 属于某张桌；便签/纸型共用 `notes`，交接与进展只是带标记的 note，但不在画布上 |
| 任务、引用、桌面共同记忆 | 插件，按 `workspaceId` 属于某张桌 |
| 用户明确「记住…」的长期记忆 | 插件，跨工作区 |

因此没有 `create-desk` / `rename-desk` / `delete-desk`，也没有插件自己的 `sessionIds`、`activeSessionId` 或桌面自带的 `name`。

## 数据流

- Client 订阅 live `ctx.workspaces.list`（`getSnapshot()` + `subscribe()`）。每个 `WorkspaceView` 给出 `workspaceId`、`title`、`path`、`sessionIds`；客户端把它和 Host 返回的 `state.desks[workspaceId]` 合成一张桌上的桌。
- Host 用 `ctx.get('workspaceRegistry')` 判断当前 Session 属于哪个工作区；按需用该 `workspaceId` 懒建一个空 desk slot。任何写入（便签、记忆、任务）才落盘，不含空桌。
- 从桌上新开对话：`sessionController.create({ workspaceId })`，不再传 `cwd`。DSH 根据工作区路径创建会话并 `attachSession`。fork 也由原生语义继承归属。
- `refs` 和 `tasks` 继续按真实 `sessionId` 建关系；是否属于工作区由 Host 在写入时校验，纯 store 不复制 DSH 的会话账本。
- 原生改名：tab 马上反映，工具与系统提示每次读取当前 `workspace.title`。原生重排：tab 顺序立即跟随。

### 工作区图标与工作区菜单

DSH 的 `WorkspaceView` 只有 `workspaceId / title / path / sessionIds / createdAt / updatedAt`，没有图标字段，`workspaceController` 也没有改图标接口。因此图标是插件自己的展示偏好，不写进 DSH 工作区记录，只作用于插件主面板的顶部工作区栏。

- 每张桌可带可选的 `icon` 与 `iconColor`。`icon` 是规范化的 `glyph:<内置图标 id>` 或 `emoji:<单个 emoji>`；`iconColor` 仅对内置图标有效，取 `WORKSPACE_TONE_IDS` 的 8 种颜色之一。缺省为默认线描桌面图标。客户端有 15 枚精选内置图标（Lucide 线稿，ISC）与 1914 个系统 emoji（emojibase-data，MIT，9 个分类、中英文标签）。旧版存的 `sprout` / `book` / … 仍有效，Host 和客户端都会把它们当成对应系统 emoji，规范化为 `emoji:🌱` 等；旧 v5 状态无需手动迁移。未知图标、未知颜色、多字符 emoji 会被拒绝或丢弃。
- 每个 tab 左边的图标本身就是按钮（28px 命中区、22px 标记）：直接点它打开该工作区的选择板，不切换当前 tab。选择板有两页：精选图标（默认 + 15 枚内置，4×4；选中内置图标时出现 8 色色板）和 Emoji（搜索、分类、粘贴任意单个 emoji）。选中即通过 `POST /on-my-desk/api/op { type: 'set-workspace-icon', workspaceId, iconId, colorId? }` 保存，Host 先做原生工作区存在性校验，再写对应桌；`default` / 空会删除 `icon` 和 `iconColor`。选择 `default` 且尚无桌数据时不会创建空桌。选择板保持打开方便比较，有「恢复默认图标」。
- 当前 tab 末尾是 `⋯` 工作区菜单（替换原来的铅笔）：只放工作区自己的操作——重命名工作区、删除工作区。改名调用 `ctx.workspaces.rename(workspaceId, title)`，删除调用 `ctx.workspaces.delete(workspaceId)`；不新增工作区注册表，也不把全局的账号登录塞进工作区菜单。重命名对话框与 DSH 原生一致：输入框预填当前显示名并全选、Enter 提交、空白 / 未变 / 与其它工作区重名时禁用、失败显示错误；`aria-modal` 焦点循环。删除前确认：文件夹与会话保留、会话移到「未分组」、这张桌进「归档的桌」可找回；若删的是当前工作区，客户端把本桌切到剩余的第一个原生工作区，再由 Host 的 `reconcileNativeWorkspaces()` 归档旧桌。
- 图标按 `workspaceId` 记住：改名、重排、切换 tab、重新打开都保留；工作区被移除时桌连同 `icon` / `iconColor` 一起进 `archivedDesks`，`restoreArchivedDesk` 把它们带到新工作区 id。若归档桌没有图标，则保留目标桌自己的图标。只改插件主面板的顶部栏，不影响 DSH 原生侧栏，也不出现在右栏上下文版桌（那里没有工作区 tab）。

## 所有属于工作区的会话

原先只有插件「从桌上开始」的会话能用 `desk_*`；既然工作区就是桌，v0.4 起：

- 只要 `workspaceRegistry` 的任一 workspace 的 `sessionIds` 含该 Session，就提供 27 个 `desk_*` 工具，并注入该工作区的桌面系统提示。新增 `desk_create_outcome`、`desk_create_checklist`；`desk_start_note` 铺文档纸；工具说明与系统提示按“工作台”规则写清什么时候放什么、什么时候不上桌。新玩法试验包再加 7 个工具：`desk_create_receipt`、`desk_create_live`、`desk_update_live`、`desk_create_compare`、`desk_place_file`、`desk_arrange`、`desk_point`；对应的数据形状、ops 与 Host 路由见 `docs/PLAY-SPEC.md`，使用说明见 `docs/PLAY.md`。
- 包括从 DSH 原生侧栏 / 新会话按钮启动的普通会话，以及被 fork 的子会话；不再有插件私有的 `deskOfSession` 名单。
- 不在任何原生工作区的 Session 无桌面工具与提示词。
- 这是产品上的统一，也是代价：纯代码工作区也会出现空桌 tab，相关会话会承担工具 schema 和提示上下文。

## Session 卡与 Agent 的内部任务

用户层的工作单位是 DSH 原生 Session，不是插件任务。桌面左侧固定 264px 的「会话」架从当前工作区的 `sessionIds` + `useSessions` 快照投影。**不新增 Host 状态，也不复制会话账本**；新会话 / fork / 原生改名 / 移除会随之增删改。它不随画布缩放，所以读正文时不会被缩成小字；`.omd-sessioncard` 是屏幕空间的卡片，不参与画布坐标和 fit。

- 会话架的固定第一行是独立的 `button.omd-sessionnew`：虚线浅蓝边框、加号图标、「新建对话」和一行说明，不像任何已有会话卡。`railSessionRows = deskSessionRows.filter(row => !row.blank)`，所以还没开始的空白 Session 不显示成普通卡；点 `startNewConversation` 优先打开已有的空白 Session，没有才调 `session/new`。已开始的 Session 才在下方一 Session 一卡。
- 卡上的内部 `status` 仍由 `sessionStatusFor(running, blank, taskStatuses)` 汇总：`blank → new`，否则 `running → running`，否则有 waiting 任务 → `waiting`，否则有 failed / interrupted → `stalled`，否则只要有任务且没有未结束任务 → `done`，否则 `idle`。同一段 Session 里两个 done 任务仍然只是一张 `done` 卡。展示用 `sessionToneFor(indicator, status)` 把 DSH 原生指示（`sessionIndicatorFor`）和任务状态收敛成一个可读 tone：`pendingInteraction` / waiting → `waiting`，`running` → `running`，`completionUnread` / 失败任务 → `unread` / `stalled`，已读的完成任务 → `done`，其余 `idle`。状态词现在直接写在卡片上：running 用 DSH 同款 14px 旋转弧加载符（`.omd-sessionstate-spinner`：25% 轨道 + 两个 1.5s 周期呼吸半弧，`--dsw-alias-label-tertiary` 色）+「正在工作」；waiting 用琥珀圆点 +「等你回复」；stalled 用砖红圆点 +「停在半路」或 DSH `completionFailed` 时的「上一轮出错了」；未读完成用绿点 +「有新回复」；已读完成任务用静态对勾圈 +「已完成」；idle 不显示状态行，只留时间。`prefers-reduced-motion` 下加载符停在静态半环（81° / −81°），状态词不变。只有 `completionUnread` 才显示「有新回复」，读过不会常亮；在本桌打开或切换会话（`openWindow`）会调 `uiSession.sessionStatus.mark(sessionId, false)`，把这段 Session 写进 DSH 的阅读记录；已经打开的那个对话窗口可见且聚焦时，新出现的 `completionUnread` 也会同样记已读（后台窗口不记）；在 DSH 主视图读过的会话由 DSH 自己确认。任务的 steps、waitingQuestion、交付物等都不在桌面 UI 展开成「看步骤」或 Agent 步骤列表。
- 卡片没有统一装饰图标：整张卡的主体是一个真实按钮，标题占满宽度；标题下面的状态行左端是 16px 状态位，接着是可见的 12px/550 状态词，右端是时间；点整张卡走 `openTask(sessionId)`。再下一行最多两行 12.5px 说明（左缩进 22px 与状态词对齐），只取桌面知道的事实：当前 `activity`、正在做的任务（`正在做：{title}`）、等待问题、错误原因、交付物或任务名；未读完成无更具体内容时写「点开看看这一轮的结果。」不再读取或渲染 DSH `turnOutline` 的原始 prompt / response，`sessions.refreshProjections` 也因此不再调用；所以「请继续」、内部 `[桌上任务]` 提示或截断的聊天原文都不会出现在卡上。只有 waiting 卡保留「去回复」按钮，stalled 卡保留「继续」按钮（调现有的 `task/retry`，第一个 failed / interrupted 任务）；不再给每张卡放通用「打开对话」。有交接卡时，卡片主体下方另起一块独立浅蓝入口（`omd-sessionhandoff`，不是动作行里的小按钮），显示「交接卡 · 收工时留下」和「下一步」预览（两行截断）与右箭头，点开 `HandoffDialog`。
- **桌面上不渲染 `TaskPaper`**。`desk.tasks`、`desk_task_*` 工具、任务状态、`task.paper` 坐标、重试接口全部保留，但用户界面不再呈现任何任务列表；旧的 `task.paper` 数据被忽略，不迁移也不删除。顶栏右侧只剩一个 `本桌` 按钮，打开右侧助手栏：主面板宽 ≥1500px 时是 360px 的 pinned 栏（`.is-assist-pinned .omd-stage { margin-right: var(--omd-assist-w) }`，对话和画布一起让位、并排），否则是覆盖右侧的 drawer（`omd-assist-shade` 点外部关，Esc 关，drawer 打开时聚焦）。内容依次：需要你看一眼（waiting/failed 任务 + 去回复 / 继续，和正在做的一行）/ 最近做成（默认 4 条进展，点开显示 summary 和交付物入口；交接卡默认 2 张）/ 它记得（可搜的记忆本；共同记忆默认 6 条并可再看，每条有来源小签、标题摘要日期、展开全文、忘掉与撤销；长期记忆暖色单列）/ 收起与归档（整理桌面、放回 / 拿走收起的纸、归档桌找回）。底部设置里只有「打开桌子时展开助手栏」（`on-my-desk:assistant-open:v1`，这台设备记住；宽屏首次自动开一次）。没有旧的「本桌」的「最近做成」顶栏按钮、`⋯ 本桌` 或 `activityOpen`。没有 scope tabs，没有 New chat 底栏，也没有步骤折叠。
- **一次只开一个对话窗口**：`openWindow(sessionId, ownerDeskId)` 对同一工作区已有的窗口只替换 `sessionId` 并清零 `contentW`，复用宽度和 `wAuto`，不新增 element；`readStoredWindows` 和 hydration 通过 `keepOneWindowPerDesk` 把旧 localStorage 的一堆窗口按 z 保留每个 desk 一份。`openChat`（底栏「对话」）在已有窗口时只 focus 它，不新建；新建通过左栏的「新建对话」。一个工作区最多一张 `.omd-chatwin`，切换时相当于 DSH 里切换 Session。面板固定贴右边缘、上下铺满，左边缘可拖动调宽（320–600px，双击恢复自动宽度；聚焦后左右方向键微调、Home 恢复自动）；`maxChatWidth` 给场景和底栏留出至少 420px，实际宽度同时喂给 `fitDesk` 和底栏居中位置；`fitDesk` 的底部留白计入实测底栏高度（含换行），所以不再互相遮挡。
- 视觉上：卡片是中性白纸；running 的状态位是 DSH 同款转圈加载符，其余状态用与 DSH 一致的小实心圆点（waiting 琥珀、stalled 砖红、未读完成 绿）或已读完成的细线对勾圈；每个图标都配可见状态词，不再只靠颜色或圆点猜意思；卡片没有拖拽，列表可滚动。

## 原生会话归档与进入时收起侧栏

- 归档的唯一真源是 DSH：`ctx.workspaces.list.getSnapshot().archivedSessionIds`。桌面投影的 `sessionIds` 经 `withoutArchivedSessions` 过滤，所以 DSH 已归档的会话不会进入 `sessionRows` 或会话架；`workspaces.list.subscribe()` 驱动的 `workspaceRevision` 让原生或本桌的归档立刻反映。窗口投影 `deskWindows` 也按归档集合过滤，已经开着的已归档会话窗口会从 `windows` / `activeWindowId` 清掉。
- 每张卡右上角 28px `ArchiveIcon` 调 `uiWorkspace.archiveSession(sessionId, options)`。会话 `row.running` 为真，或 Host 返回 `name === 'WorkspaceArchiveError'` 且 `rpcError.code === 'workspace/session-active'` 时，先显示 `ArchiveDialog` 确认；确认后带 `{ stopActivity: true }` 再调。成功后 toast 带「取消归档」（带 action 的 toast 常驻到处理、替换或关闭），调 `workspaces.unarchiveSession`；它只取消归档，不会恢复已停止的工作，确认文案写明这一点。
- DSH 归档当前主会话时会清空主面板选择（`uiWorkspace.archiveSession` → `clearMain()` → `layout.selectPanel(null)`）。`watchDeskEntry(layout, ...)` 的 `holdForArchive` 在归档请求期间只拦截这一次 `PANEL_ID → null` 并立即 `selectPanel(PANEL_ID)`，`previous` 保持为 `PANEL_ID`，所以不会再次折叠用户重新展开的侧栏。
- 进入主面板：`watchDeskEntry` 订阅 `layout.panelInfo` 的 `activePanelId`。只有它从别的值变为 `PANEL_ID` 时（或 watcher 建立时已经在本面板），读主框 `data-sidebar-collapsed` 确认侧栏还开着后，调一次 `layout.toggleSidebar()`；留在本面板期间不再触发，用户手动重新展开就保持展开。
- `__view` 额外导出 `withoutArchivedSessions`、`shouldFoldNativeSidebar`、`watchDeskEntry`、`isSessionActiveArchiveError` 供无 DOM 测试。

## Session 右栏入口

除了 `sidebar.panellist` + `main` 的完整主入口，客户端在 `apply` 里用 `ctx.inject(['sidebarRightTabs'], ...)` 懒挂 DSH 的右栏标签页，不修改 Host、不新增 API：

- `sidebarRightTabs.register({ id: 'dsh-on-my-desk', kind: 'on-my-desk', title, guide: [{ id:'desk', order:45, title, description, icon:PanelIcon }] })` 注册一个 session-scoped 的右栏 tab 类型；`guide` 卡片让它在 DSH 右侧工作区的开始页里出现，并使用真实产品图标。正文用 `scoped.slots.inject('sidebar.right.pane.tab', () => scoped.slots.register({ name:'sidebar.right.pane.tab', key: CONTEXT_TAB_ID, inject: ... }, DeskContextTab))` 挂载。`conversation.session.header.utilities` 另注册一个同图标的 `dsh-on-my-desk` 按钮（order -9），点击 `sidebarRight.openTab('on-my-desk')` 打开或切回这张右栏 tab。注册与 disposer 都在 `ctx.effect` 中，plugin reload 自然移除。
- `DeskContextTab` 使用标准 prop `sessionId` 与 `useWorkspaces((s) => s.items.find((w) => w.sessionIds.includes(sessionId)))` 解析**当前会话所属的** `workspaceId`；查不到时显示缺失提示。它把 `mode:'context'`、`workspaceId`、`sessionId` 和 `onOpenFullDesk`/`onOpenSession` 交给同一个 `DeskBoard`，不是复制一份桌面。
- `DeskBoard` 的 context 模式：`desk` 只从 `contextWorkspaceId` 选择，忽略 `data.activeWorkspaceId`；隐藏 `omd-top`、会话架、主面板的 `本桌` 栏（助手栏仍可从 `omd-ctxbar` 的 `本桌` 按钮以 drawer 打开）；`deskWindows` 强制为空、`railInset=0`，并跳过窗口 hydration / localStorage / auto-width effects，所以不会打开对话面板或改写本地窗口家具。`onDoubleClick` 不新建对话；底部 dock 去掉「对话」，保留便签 / 图片 / 链接 / 应用入口。画布、表格、`doOp` 与 polling 全部复用。
- 上下文顶部 `omd-ctxbar` 提供：`DSH-on-my-desk · N 件物品`、`本桌`（带书签图标，只有 waiting/failed 任务才显数量；打开和主面板同一个 `AssistantRail`，但在这个位置是 drawer）、当前 Session 的「收工」（现有 `/api/handoff/request`）、「完整桌面」按钮。完整桌面按钮 `POST /api/op set-active-workspace`，再 `layout.selectPanel(PANEL_ID)` + `layout.closeRightbar()`；这是右栏模式唯一会改 `activeWorkspaceId` 的动作。右栏里 `resumeHandoff` 成功后走 `uiWorkspace.openSession(newSessionId)`，而不是 `openWindow`。
- 右栏和主入口读写同一个 `state.desks[workspaceId]`，所以在右栏写便签后，主入口的同桌立刻能看到。DSH 负责右栏的 tab 身份、分栏/浮动/全屏、每 Session 布局记忆；本插件只渲染自己的 `sidebar.right.pane.tab` body。

## 工作区生命周期

### 增加、改名、重排

全部由 DSH 管理。插件不复制工作区记录，也不提供创建 / 重命名按钮。

### 删除与归档

原生 `workspaceRegistry.delete` 不删文件与会话，只移除注册。Host 在每次 HTTP 状态 / 操作与挂载时对账当前工作区列表：

1. 刷新 `workspaceMeta[workspaceId] = { title, path, sessionIds }`（最后见到的快照，只供归档与找回，不驱动活跃工作区）。
2. 若 `state.desks` 有不在原生列表里的 id：调用 `archiveDesk`，把桌与最后见到的标题、目录、会话账本快照一起从 `desks` 移到 `archivedDesks`，保留便签、任务、记忆、引用及可选图标；不清图片字节。
3. 若 `activeWorkspaceId` 已不存在，清为 `null`；Client 自动落到第一个剩余工作区。

### 找回一张归档的桌

右上角「本桌」面板里的「归档的桌」列出 `archivedDesks`：标题、物品 / 任务数量和原目录。点「找回这张桌」调用 `POST /on-my-desk/api/archive/restore`：

1. Host 用原生 `workspaceRegistry.create(archived.path, archived.title)` 重新登记原目录；如果用户已经把同一目录重新加过，DSH 返回那个已有工作区。
2. `restoreArchivedDesk` 检查目标工作区当前没有自己的桌面内容；有内容就拒绝，不覆盖任何一方。否则把归档桌移到新的 `workspaceId` 下、设为活跃，并消费这条归档。
3. Host 对归档中最后的 `sessionIds` 逐个调用 `workspace.attachSession`。真实 DSH 会校验 Session header 的 `cwd` 是否等于该工作区路径；不匹配或已不存在的会话被跳过，并在响应里计数。
4. 原目录不存在 / `create` 失败时返回错误，归档保留，可修复目录后再试。

重新登记可能得到新的 `workspaceId`，所以桌数据必须从旧 id 移到新 id，任务的 `sessionId` 不需要改。会话账本快照来自插件最后一次在线的观察：如果离线期间又新建了会话，这些会话不会被挂回，仍留在 DSH 的未分组里；桌的便签、任务、记忆不受影响。任务若引用了没挂回的旧 Session，找回后也不能自动继续，需在原会话处理。

### 目录消失

注册表可能保留已有归属而目录暂时缺失；桌仍以 `workspaceId` 展示，便签与记忆照常可用。新建会话是否成功由 DSH 决定。

## 收工与接着做

收工是普通 `note` 物件上的可选 `handoff` 标记，但**不在画布上渲染**：`handoff: { sessionId, generatedAt, formatVersion: 3, title, done, decided, open, next }` 同时保存结构化四段与可读 `body`。`noteRole` / `isCanvasNote` 把它与 `progress`、`archivedAt` 一起排除出画布；`desk_look`、`desk_read_note`、`search`、归档和提示词仍能读到。界面从两处进入：对应会话卡下方的独立「交接卡 · 收工时留下」入口（`handoffBySession`，预览下一步）与「动态 → 交接卡」列表；打开的 `HandoffDialog` 先显示「下一步」高亮块，再依次是完成 / 决定 / 未完成。旧 v2 收工只有正文，`normalizeHandoff` 用 `parseHandoffBody` 把完成 / 决定 / 未完成 / 下一步解析回结构化字段并升级为 v3。

- `writeHandoff` 同一 Session 只对应一张交接卡：再次收工原地替换正文与结构化四段，不新增副本。`done` 至少一项、`next` 必须非空；没做成的事不能编造。工具在 Host 经 `boundDesk(exec)` 取得该 Session 所属工作区的桌，只有工作区成员能调用。**短是数据约束**：`MAX_HANDOFF_ITEMS=3`、`MAX_HANDOFF_ITEM=56`、`MAX_HANDOFF_NEXT=120`；`decided` 与 `open` 各最多 2 条。提示词明确只写用户看得懂的结果和下一步，不写测试数量、版本号、文件名、命令、内部步骤或过程日志。`normalizeState` 会把旧标题词换掉（`收工纸`→`收工`、`做成的事`→`完成` 等），并把旧正文解析成四段；真正变短靠新规则和下一轮收工重写。
- **收工请求** `POST /handoff/request { workspaceId, sessionId }` 不自己调用模型。它检查原生工作区 / Session 归属与归档状态后，经 `sessionController.prompt(mode:'queue')` 向原对话排入一段 `[收工]` 提示；Agent 在随后的回合里调用 `desk_write_handoff`。这是一个真实 Session 的普通回合，仍受模型质量、排队和权限影响；请求成功只表示提示被接受，不保证纸已生成。
- **接着做** `POST /handoff/resume { workspaceId, noteId }` 检查卡仍有 `handoff` 标记，先 `newDeskSession(workspaceId)`（即 `sessionController.create({ workspaceId })`）开一段新的原生 Session，再用 `mode:'queue'` 发送 `[接着做]` 提示：先 `desk_read_note` 这张纸、核对现状、从「下一步」开始、不重做已经做成的事。新 Session 由 DSH attach 到这个工作区；同一张纸可被多次接着做，每次一段新对话，不消费纸。
- 收工不会自动建任务或写共同记忆；是否建任务 / 记忆由原对话按既有规则决定。接着做只是把纸的 id 和指令送进新会话，不复制历史消息、不替换模型或 Agent 预设。

## 自适应阅读宽度

- **纸型与宽度是数据。** 普通 note 仍有 `autoSize`（旧状态读入默认 `true`）。用户便签保持内容自适应：`preferredNoteWidth(body)` 用总字形单位（中文 / 全角约 2，其他 1）与最长行估算，短句 286px，长文最多 520px。Agent 纸用固定阅读宽度：成果卡 380、文档 420、清单 360、短便签 340；`fitNoteSize(note)` 按纸型计算折叠封面或展开正文的高度（120–620）。便签可带 `role: outcome | doc | checklist`、`origin`、`folded`、`archivedAt`、`outcome: { result, points?, detail }`、`checklist: { items }`。`noteRole` 依次判断 handoff、progress、role；`isCanvasNote` 排除 handoff、progress 与 `archivedAt`；`isFoldedNote` 让用户便签和正在写的文档保持展开，其余 Agent 纸默认折叠（`folded:false` 才展开）。
- **旧桌一次性重排。** `normalizeDesk` 对缺少 `layoutVersion: 2` 的旧桌做一次整理：交付便签（任务的 `deliverableNoteId`）自动升为 `outcome` 并从正文抽出首句结果与来源；旧 `progress` / `handoff` 退出画布；旧草稿转 `doc`；一律按 286–380px 固定宽度重新 `fitNoteSize`，再 `reflowDesk` 成从左到右的两列货架（用户便签 → 成果卡 → 文档 → 清单 → Agent 便签 → 用户物件）。完成后写 `layoutVersion: 2`；以后只按用户拖动/展开后的真实位置保留。`seedAutoWidths` 不再处理 Agent 纸或被隐藏/收起的纸。
- **整理与收起。** `archive-note` 给画布上的纸写 `archivedAt`（不删除数据）；`restore-note` 清掉标记并用 `placeNote` 找回空位；`tidy-desk` 只收起 `by === 'agent' && isFoldedNote(note)` 的画布纸，用户便签和已展开的 Agent 纸不动。`本桌 → 收起与归档` 里已收起行可「放回」或「拿走」（删除）；Agent 纸标题栏的收起按钮只对单张 Agent 纸。
- **所有写入走同一条路。** `createNote`、用户在桌面改字（`applyOp update-note` body）、Agent 的 `desk_write_note` / `desk_finish_note` / `desk_update_note`、`writeHandoff` 都会重新估算。`desk_write_note` 草稿仍只长高不长矮；`fitNoteSize` 对 draft 保底 300px。`shapeObject` 仍然是最终边界。
- **手拖优先。** 客户端 resize 发送 `{ w, h, autoSize:false }`；旧客户端只发 w / h 也会被 store 当作手动尺寸（`autoSize=false`），之后改字不再自动改宽高。双击便签右下角 resize handle 发送 `{ autoSize:true }`，恢复随内容。`autoSize` 是可选 boolean，不允许其它字符串；`applyOp` 只对 note 接受它。
- **变宽时不盖住邻居。** `placeNote` 先在原来的左侧可见区找空位，放不下时向右扩到舞台宽度，仍放不下就继续到无限画布的下一行 / 更右列，不重叠落纸。`makeRoomForNote` 在已存在的便签自动变宽或恢复自动宽度时，把与它重叠的邻纸移到当前空位。首次加载新版本时 `seedAutoWidths(state)` 一次性把历史上字多但还窄的便签变宽（绝不缩窄已更宽的手拖纸），并整理碰撞；之后由 `autoWidthSeeded` 标记跳过这次迁移，用户自己的重叠摆放不会被每次启动重新排列。
- **对话框宽度是浏览器家具。** 窗口 `wAuto`、`contentW` 存在 localStorage 的 `on-my-desk:windows:v2`，不进 Host 状态。自动基准 `preferredChatWidth(title, refLabels)`：448px 起，长标题和引用量往上加，最多 600px。轮次结束且 `running=false` 后，`DeskWindow` 读一次 `.omd-chatslot` 的 `innerText.length` 与是否含 `pre` / `table`，折算 `contentW`（700→480、1600→520、3200→560、6000→600；宽内容至少 540）；流式回答中不量。任何测量只在 `wAuto !== false` 时应用；右侧把手的 pointer drag 把 `wAuto=false`，双击把 `wAuto=true`。窄舞台 <1120px 仍是占满整栏的单列，不用桌面宽度。

## 进展

进展是 `progress: { entries: [{ taskId, title, summary, line?, at }], updatedAt, version: 2 }` 的普通 note，正文由 `progressBody` 渲染。每桌至多找一张带 `progress` 的 note；最多保留最近 8 条，最新在上。它不再出现在画布上：`isCanvasNote` 排除它；`AssistantRail` 在「最近做成」里用日期列 + 一句成果渲染，点开一行显示该条的 `summary`（并与旧任务记忆 / task.summary 取最完整的一份）和交付物入口。`desk_look` / 提示词仍列出它，`desk_read_note` 可读全文，`desk_update_note` / `desk_delete_note` 工具拒绝改删它。`finishTask` 不再调用 `addDeskMemory`：任务完成只进这里（达标时）或保持工作记录；旧 `source.kind === 'task'` 记忆不删除，供 Agent 检索并在面板里过滤出「它记得」。

- **触发只在一个时刻。** 只有 `desk_task_finish` 把任务以 done 收尾时才判断；`desk_task_step`、`wait`、`fail`、重试、步骤变化、Agent 普通聊天和普通便签都不会触发。门控 `taskQualifiesForProgress(task, milestoneRequested)`：`milestone:true` 明确声明，或兜底须同时满足步骤 ≥3 且已完成 / 跳过 ≥3、summary ≥24 字，以及有交付便签或 summary ≥60 字。例行的小修 / 一步完成默认不进；模型若诚实只在新能力 / 完整交付 / 重要阶段成果时传 `milestone:true`，一步完成的重要能力也不会漏。
- **一次成果只一条，一行就够。** `recordProgressMilestone(desk, task, { line })` 按 `taskId` 更新已有 entry，不追加重复；同一张纸原地重写，任务完成不会多一张便签。`desk_task_finish` 新增可选 `milestoneLine`（建议 ≤60 字，schema / 提示写死不写测试数和实现细节）：优先入 `entry.line`，没有时用交付便签标题，再退到任务标题。`progressBody` 每条只输出 `日期 · line || title`；`summary` 只留作内部数据，不再显示。工具返回与系统提示都说明 milestone 的克制用法并明确不要另写成果便签。
- **一次性回填。** 首次加载本版本时，`seedProgressPapers(state)` 会为尚未带 `progressSeeded` 的 desk 标上 true，把已有的合格 done 任务按完成时间写进一张进展（如果桌上已经有进展就跳过）。因此之前慢慢迭代、桌上空着的用户第一次打开就有东西；以后每次启动不会重扫，用户删掉后也不会复活。未来合格完成仍会写回进展。
- **旧纸自动收短一次。** `normalizeProgress` 保留可选 `line` 与 `version`；旧条目没有 `line` 时，`normalizeState` 以对应交付便签标题补一行、重写 `progressBody`、`version = 2`，并把旧纸收回按内容计算的自动尺寸。之后 `version === 2` 不再重写正文，所以用户手改的进展不会被 normalize 覆盖。
- **不是硬性通知。** 进展不加 toast、不建任务、不写共同记忆、不改完成时间；条目内容取已经存在的 task / deliverable / `milestoneLine`，不再呼叫模型，因此不会因为「自动」多一轮成本。`summary` 仍最多存 180 字供 Agent 找回细节，但从不印到纸上。

## 迁移

v4 → v5 不迁移。用户确认原型阶段可重置：

- Host 读到旧 `version` / 旧 `desks` 数组会视为不可用，保留为 `state.json.broken-<timestamp>`，初始化空 v5。
- 旧 `desks/` 目录与 assets 不删除。新代码不再创建 / 使用 `~/.dsh/on-my-desk/desks/`。
- 空 v5 首屏由原生工作区列表即时填充；不会用任何示例桌 / 假记录。

## 未决

- 归档桌的显式删除、导出 / 合并两张归档桌；目前只有找回，且不覆盖有内容的工作区。
- 是否应该让「纯代码、不写材料」的工作区也能在插件里隐藏，同时不破坏 tab 与工作区一一对应的承诺；目前按真实工作区全量展示。
- 是否要把 27 个工具的 schema 进一步按需 / 精简加载，降低所有工作区会话的常驻上下文成本（新玩法工具也可在用户决定去留后按需收起）。
