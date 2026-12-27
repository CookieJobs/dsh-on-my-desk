window.__ModuleLoader__.load({
  id: 'dsh-on-my-desk',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React

    const NS = 'on-my-desk'
    const PANEL_ID = 'on-my-desk'
    const CONTEXT_TAB_ID = 'dsh-on-my-desk'
    const CONTEXT_TAB_KIND = 'on-my-desk'
    const API_BASE = '/on-my-desk/api'
    const TRAY_PANEL_ID = 'omd-tray-panel'

    // ------------------------------------------------------------- 文案

    const ZH = {
      'panel.title': 'DSH-on-my-desk',
      'brand.name': 'DSH-on-my-desk',
      'top.notes': '{n} 张便签',
      'top.objects': '{n} 件物品',
      'top.desks': 'DSH 工作区',
      'workspace.untitled': '未命名工作区',
      'workspace.default': '默认工作区',
      'workspace.icon.edit': "更换图标",
      'workspace.icon.aria': "更换「{name}」的图标",
      'workspace.icon.title': "选择工作区图标",
      'workspace.icon.subtitle': "显示在这张桌的顶部栏",
      'workspace.icon.tabs': "图标类型",
      'workspace.icon.tab.glyphs': "精选图标",
      'workspace.icon.tab.emoji': "Emoji",
      'workspace.icon.group.glyphs': "精选图标",
      'workspace.icon.group.emoji': "系统 emoji",
      'workspace.icon.hint': "只改这张桌的顶部栏；DSH 自己的工作区列表不受影响。",
      'workspace.icon.default': "默认",
      'workspace.icon.usingDefault': "正在使用默认图标",
      'workspace.icon.autosave': "选中即保存",
      'workspace.icon.reset': "恢复默认图标",
      'workspace.icon.toneLabel': "图标颜色",
      'workspace.icon.tone.blue': "海蓝",
      'workspace.icon.tone.teal': "青碧",
      'workspace.icon.tone.green': "松绿",
      'workspace.icon.tone.amber': "琥珀",
      'workspace.icon.tone.coral': "珊瑚",
      'workspace.icon.tone.rose': "玫瑰",
      'workspace.icon.tone.violet': "鸢尾",
      'workspace.icon.tone.slate': "石墨",
      'workspace.icon.glyph.folder': "项目",
      'workspace.icon.glyph.code': "代码",
      'workspace.icon.glyph.terminal': "终端",
      'workspace.icon.glyph.pen': "写作",
      'workspace.icon.glyph.palette': "设计",
      'workspace.icon.glyph.book': "研究",
      'workspace.icon.glyph.flask': "实验",
      'workspace.icon.glyph.chart': "数据",
      'workspace.icon.glyph.briefcase': "工作",
      'workspace.icon.glyph.house': "个人",
      'workspace.icon.glyph.rocket': "发布",
      'workspace.icon.glyph.globe': "出海",
      'workspace.icon.glyph.camera': "媒体",
      'workspace.icon.glyph.music': "音乐",
      'workspace.icon.glyph.sparkles': "灵感",
      'workspace.icon.emojiSearch': "搜索 emoji，或粘贴一个 emoji",
      'workspace.icon.emojiClear': "清除搜索",
      'workspace.icon.emojiUse': "使用这个 emoji：",
      'workspace.icon.emojiEmpty': "没有找到匹配的 emoji。也可以粘贴任意一个系统 emoji。",
      'workspace.icon.emojiCategories': "Emoji 分类",
      'workspace.icon.cat.common': "常用",
      'workspace.icon.cat.smileys': "表情",
      'workspace.icon.cat.people': "人物",
      'workspace.icon.cat.nature': "自然",
      'workspace.icon.cat.food': "饮食",
      'workspace.icon.cat.travel': "旅行",
      'workspace.icon.cat.activities': "活动",
      'workspace.icon.cat.objects': "物品",
      'workspace.icon.cat.symbols': "符号",
      'workspace.icon.cat.flags': "旗帜",
      'workspace.icon.emojiPasteHint': "也可以按 ⌃⌘ Space 打开系统表情面板，复制任意 emoji 粘贴到搜索框。",
      'workspace.menu.label': "更多操作",
      'workspace.menu.aria': "工作区「{name}」的更多操作",
      'workspace.menu.rename': "重命名工作区",
      'workspace.menu.delete': "删除工作区",
      'workspace.action.cancel': "取消",
      'workspace.action.failed': "操作没有成功，请稍后重试。",
      'workspace.action.unavailable': "DSH 当前没有提供这个操作。",
      'workspace.rename.title': "重命名工作区",
      'workspace.rename.field': "工作区名称",
      'workspace.rename.submit': "重命名",
      'workspace.rename.busy': "正在重命名…",
      'workspace.rename.duplicate': "已存在名为“{name}”的工作区。",
      'workspace.delete.desc': "将把“{name}”从工作区列表中移除。文件夹与会话记录会保留，其会话将显示在“未分组”下；这张桌会收进「归档的桌」，之后可以找回。",
      'workspace.delete.busy': "正在删除工作区…",
      'workspace.delete.busyAction': "正在删除…",
      'workspace.delete.done': "已删除工作区「{name}」",
      'workspaces.emptyTitle': '还没有 DSH 工作区',
      'workspaces.emptyBody': '先在 DSH 里添加一个工作区。这里会为每个工作区留一张桌子。',
      'workspaces.loading': '正在找到你的工作区…',
      'dock.chat': '对话',
      'dock.note': '写便签',
      'dock.chatHint': '回到当前对话；没有时打开最近一段对话',
      'dock.noteHint': '往桌上放一张新便签',
      'dock.image': '图片',
      'dock.imageHint': '选一张本机图片放到桌上，也可以直接粘贴剪贴板里的图片',
      'dock.link': '链接',
      'dock.linkHint': '贴一个网址',
      'dock.app': '应用入口',
      'dock.appHint': '把常用网页应用放在桌边',
      'view.controls': '画布缩放',
      'view.zoomIn': '放大',
      'view.zoomOut': '缩小',
      'view.reset': '回到 100%',
      'view.fit': '适应桌面',
      'view.hint': '拖动空白处或方向键平移 · Ctrl/⌘ 滚轮缩放',
      'view.zoomStatus': '缩放 {percent}%',
      'view.newContent': '桌上有新东西（点「适应桌面」查看）',
      'view.fitClipped': '适应桌面（已到 10% 最小缩放，部分物件还在视野外）',
      'chat.title': '桌上的对话',
      'chat.working': '正在工作…',
      'chat.untitled': '新对话',
      'chat.opening': '正在打开对话…',
      'chat.refs': '引用',
      'chat.removeRef': '不再引用',
      'chat.dropRef': '已引用《{title}》',
      'chat.refHint': '也可以把便签拖进这个窗口，作为引用。',
      'tasks.label': '会话',
      'tasks.title': '会话',
      'tasks.scopes': '会话范围',
      'tasks.scopeDesk': '本桌',
      'tasks.scopeAll': '全部工作区',
      'tasks.tabAria': '{label}，{n} 个会话',
      'tasks.toggleAria': '会话，本桌 {n} 个正在进行或需要你',
      'tasks.real': 'Agent 的步骤',
      'tasks.conversations': '对话',
      'tasks.empty': '还没有对话。双击桌子空白处，或点下面的「新对话」开始。',
      'tasks.emptyReal': '还没有 Agent 步骤。Agent 把一段工作拆成几步时，会记在这里。',
      'tasks.emptyDesk': '还没有 Agent 步骤。Agent 把一段工作拆成几步时，会记在这里。',
      'tasks.moreChats': '还有 {n} 段更早的对话',
      'tasks.newChat': '新对话',
      'session.cardAria': '会话：{title}（{status}）',
      'session.railAria': '本桌会话',
      'session.status.new': '新对话',
      'session.status.running': '正在工作',
      'session.status.waiting': '等你回复',
      'session.status.stalled': '停在半路',
      'session.status.failed': '上一轮出错了',
      'session.status.done': '已完成',
      'session.status.idle': '空闲',
      'session.status.unread': '有新回复',
      'session.new': '新建对话',
      'session.newHint': '在当前工作区开始新对话',
      'session.continue': '继续',
      'session.reply': '去回复',
      'session.archive': '归档',
      'session.archiveAria': '归档对话：{title}',
      'session.archiveConfirmTitle': '停止并归档这段对话？',
      'session.archiveConfirmBody': '这段对话还在工作。归档会先停止它正在进行的工作，已经停止的工作不会因此恢复；对话记录会保留，之后可以在 DSH 的已归档会话里取消归档。',
      'session.archiveConfirmAction': '停止并归档',
      'session.archiveConfirmCancel': '取消',
      'session.archiving': '归档中…',
      'session.archived': '已归档《{title}》',
      'session.stoppedArchived': '已停止并归档《{title}》',
      'session.unarchive': '取消归档',
      'session.unarchived': '已取消归档《{title}》',
      'session.archiveFailed': '没能归档这段对话：{message}',
      'session.unarchiveFailed': '没能取消归档：{message}',
      'session.archiveUnavailable': 'DSH 的会话归档服务现在不可用',
      'context.aria': '本会话的 DSH-on-my-desk',
      'context.title': 'DSH-on-my-desk',
      'context.description': '当前会话的桌面：便签、图片和链接',
      'context.openFull': '完整桌面',
      'context.openFullHint': '在完整的 DSH-on-my-desk 里打开这张桌',
      'context.headerHint': '打开当前会话的 DSH-on-my-desk',
      'context.emptyTitle': '这张桌还是空的',
      'context.emptyBody': '写张便签，或者用下面的按钮放一张图片、链接、应用入口。',
      'context.emptyAction': '写便签',
      'context.missingTitle': '找不到这张桌',
      'context.missingBody': '这段会话所属的 DSH 工作区现在不在列表里。',
      'tray.label': '本桌',
      'tray.title': '本桌',
      'tray.hint': '需要你的事、最近做成的事和它记得的事',
      'tray.scopes': '查看范围',
      'tray.subtitle': '这张桌的每段对话，都读得到这里。',
      'assist.kicker': '这张桌的助手',
      'assist.subtitle': '需要你的事、最近做成的事，和它记得的事。',
      'assist.aria': '本桌 · 助手',
      'assist.close': '收起助手栏',
      'assist.needs': '需要你看一眼',
      'assist.attentionAria': '有 {n} 件事需要你看一眼',
      'assist.needsEmpty': '现在没有等你处理的事。',
      'assist.failedTag': '停在半路',
      'assist.needFallback': '它停在这里，等你决定要不要再往下做。',
      'assist.runningNow': '正在做：{title}',
      'assist.runningMore': '，还有 {n} 件在手上',
      'assist.recent': '最近做成',
      'assist.progressEmpty': '还没有做成什么。真正重要的成果会留在这里。',
      'assist.noDetail': '这次没有留下更多说明。',
      'assist.taskLine': '这件事：{title}',
      'assist.openDeliverable': '看交付物《{title}》',
      'assist.moreProgress': '看全部 {n} 条',
      'assist.less': '先看少一点',
      'assist.handoffs': '交接卡',
      'assist.moreHandoffs': '全部 {n} 张交接卡',
      'assist.memory': '它记得',
      'assist.archive': '收起与归档',
      'assist.tucked': '收起的纸',
      'assist.archiveEmpty': '没有收起来的纸，也没有归档的桌。',
      'assist.settings': '设置',
      'assist.settingsTitle': '助手设置',
      'assist.settingsOpen': '打开桌子时展开助手栏',
      'assist.settingsHint': '只影响这台设备上的显示。收起后，点右上角「本桌」可以再打开。',
      'tray.search': '找找记得的事',
      'tray.searchAria': '搜索这张桌的记忆',
      'tray.searchClear': '清空搜索',
      'tray.searchStatus': '找到 {n} 条记忆',
      'memory.locale': 'zh',
      'memory.title': '这张桌记得',
      'memory.count': '{n} 条',
      'memory.kind.done': '成果',
      'memory.kind.seen': '看懂',
      'memory.kind.note': '记下',
      'memory.more': '展开全文',
      'memory.less': '收起',
      'memory.forget': '忘掉这条共同记忆',
      'memory.forgetLong': '忘掉这件事',
      'memory.forgetShort': '忘掉',
      'memory.forgotten': '已忘掉这条共同记忆',
      'memory.forgottenLong': '已忘掉这件事',
      'memory.restored': '放回来了',
      'memory.undo': '撤销',
      'memory.moreEntries': '再看 {n} 条',
      'memory.emptyTitle': '这张桌还没记住什么',
      'memory.emptyBody': '一起做完一件事、看懂一张图或一个链接，它就会留在这里。',
      'memory.searchEmptyTitle': '没找到相关的记忆',
      'memory.searchEmptyBody': '换个词试试。也可以直接问桌上的对话，它读得到这里的全部内容。',
      'keep.title': '你让我记住的',
      'keep.tag': '跨工作区',
      'keep.emptyTitle': '还没有你让我特别记住的事',
      'keep.emptyBody': '在任意对话里说一句「记住…」，以后不管坐到哪张桌，我都会记得。',
      'session.steps': '看步骤',
      'session.stepsEmpty': '这段对话里，Agent 还没有拆过步骤。',
      'session.detail.doing': '正在做：{title}',
      'session.detail.interrupted': '点开对话，从停下的地方继续。',
      'session.detail.failed': '这一轮没有完成，点开对话看看。',
      'session.detail.unread': '点开看看这一轮的结果。',
      'deskMemory.title': '桌上的共同记忆 · {n} 条',
      'deskMemory.empty': '还没有。同一张桌子的对话会把可复用的结论、看懂的图片/链接和完成的任务记在这里。',
      'deskMemory.remove': '忘掉这条共同记忆',
      'deskMemory.more': '还有 {n} 条更早的；Agent 可以用 desk_memory_search 检索。',
      'task.status.running': '进行中',
      'task.status.waiting': '等你确认',
      'task.status.done': '已完成',
      'task.status.failed': '失败',
      'task.status.interrupted': '已中断',
      'task.paperTag': '任务',
      'task.hidePaper': '先收起任务纸（任务仍在任务面板里）',
      'task.aria': '任务：{title}（{status}）',
      'task.stepsProgress': '{done}/{total} 步',
      'task.attempt': '第 {n} 次',
      'task.waitingTag': '等你确认',
      'task.deliverable': '交付物',
      'task.openDeliverable': '打开交付便签',
      'task.retry': '重试',
      'task.continue': '继续',
      'task.continuing': '正在继续…',
      'task.continuingShort': '继续中…',
      'task.reply': '去回复',
      'task.openChat': '打开对话',
      'task.retryStarted': '已让对话继续任务《{title}》',
      'task.retryFailed': '没能继续任务：{message}',
      'task.remove': '移除任务记录',
      'task.doneGroup': '已完成',
      'memories.title': '记住的事',
      'memories.empty': '还没有记住的事。对桌上的对话说「记住…」就会出现在这里。',
      'memories.remove': '忘掉这条',
      'archived.title': '归档的桌',
      'archived.hint': '工作区被移出 DSH 后，它的便签、任务和记忆会留在这里。',
      'archived.untitled': '已移除的工作区',
      'archived.meta': '{objects} 件物品 · {tasks} 个任务',
      'archived.restore': '找回这张桌',
      'archived.restoring': '正在放回…',
      'archived.restored': '已把「{title}」和它的桌子找回 DSH',
      'archived.failed': '没能找回这张桌：{message}',
      'common.close': '关闭',
      'chat.new': '新建对话',
      'chat.close': '关闭窗口',
      'chat.failed': '打不开这段对话：{message}',
      'chat.hintTitle': '和这张桌子说点什么',
      'chat.hintBody': '试试：「看看桌上有什么，帮我整理成一张便签。」',
      'chat.widthHint': '拖动左边缘调整宽度；双击恢复自动宽度',
      'chat.resizeAria': '调整对话宽度；左右方向键微调，Home 恢复自动宽度',
      'note.placeholder': '写点什么…',
      'note.aria': '便签内容',
      'note.untitled': '空白便签',
      'note.color': '换纸色',
      'note.delete': '拿走这张便签',
      'note.agent': 'Agent',
      'note.writing': 'Agent 正在写…',
      'note.draftPlaceholder': '正在起笔…',
      'handoff.badge': '交接卡',
      'handoff.request': '收工',
      'handoff.requesting': '收工中…',
      'handoff.requestHint': '请这段对话把结果写成一张交接卡，留给下一次',
      'handoff.requested': '已请这段对话写一张交接卡。写好后会在对应会话卡里看到它。',
      'handoff.requestFailed': '没能请它收工：{message}',
      'handoff.resume': '从这张卡接着做',
      'handoff.resuming': '正在接着做…',
      'handoff.resumeHint': '开一段新对话，从「下一步」开始',
      'handoff.resumed': '已接着这张交接卡开了新对话',
      'handoff.resumeFailed': '没能接着做：{message}',
      'progress.badge': '进展',
      'progress.hint': '自动记录的阶段成果；在右上角「本桌」的「最近做成」里',
      'activity.label': '动态',
      'activity.title': '动态',
      'activity.hint': '这张桌的进展时间线与交接卡',
      'activity.progress': '进展',
      'activity.handoffs': '交接卡',
      'activity.progressSub': '这张桌在往前走。',
      'activity.progressEmpty': '还没有记下进展。真正重要的成果会自动出现在这里。',
      'activity.handoffEmpty': '还没有交接卡。',
      'activity.openHandoff': '打开交接卡',
      'activity.count': '{n} 条',
      'activity.back': '回到桌面',
      'paper.tag.outcome': '成果',
      'paper.tag.doc': '文档',
      'paper.tag.checklist': '清单',
      'paper.tag.note': '便签',
      'paper.tag.yours': '你留的',
      'paper.agent': 'Agent',
      'paper.source': '来自 · {title}',
      'paper.sourceUnknown': '来自一段对话',
      'paper.sessionFallback': '一段对话',
      'paper.readDetail': '看详情',
      'paper.readDoc': '读全文',
      'paper.expandAll': '展开全部',
      'paper.collapse': '收起',
      'paper.moreItems': '还有 {n} 项',
      'paper.itemsDone': '{done}/{total} 完成',
      'paper.charCount': '{n} 字',
      'paper.expandHint': '展开《{title}》',
      'paper.collapseHint': '收起《{title}》',
      'paper.delete': '拿走这张纸',
      'paper.userTagHint': '你自己留的便签',
      'paper.agentTagHint': 'Agent 留下的',
      'paper.toggleItem': '切换这一项：{text}',
      'paper.drafting': 'Agent 正在写…',
      'paper.noDetail': '没有更多内容',
      'handoff.cardTag': '交接卡',
      'handoff.cardKicker': '收工时留下',
      'handoff.chipHint': '这段对话收工时留下的交接卡，下次可以接着做',
      'handoff.cardAria': '打开《{title}》的交接卡',
      'handoff.cardAriaNext': '打开《{title}》的交接卡，下一步：{next}',
      'handoff.dialogHint': '这次对话交给下一次的简短交接',
      'handoff.section.done': '完成',
      'handoff.section.decided': '决定',
      'handoff.section.open': '未完成',
      'handoff.section.next': '下一步',
      'handoff.fromSession': '来自这段对话 · {time}',
      'handoff.missing': '找不到这张交接卡了',
      'handoff.requestShort': '请这段对话写交接',
      'paper.archive': '收起',
      'paper.archiveHint': '收进「动态 → 已收起」，腾出桌面；之后可以随时放回来',
      'paper.archiveAria': '收起《{title}》',
      'activity.archived': '已收起',
      'activity.restore': '放回',
      'activity.restoreAria': '把《{title}》放回桌面',
      'activity.removeArchived': '拿走',
      'activity.removeArchivedAria': '拿走《{title}》',
      'activity.tidy': '整理桌面',
      'activity.tidyHint': '把画布上已折叠的 Agent 纸收进「已收起」，腾出桌面；你的便签和正在看的纸不动',
      'activity.tidied': '已收起 {n} 张 Agent 纸',
      'activity.tidyNone': '桌面已经很干净了',
      'note.autoSizeHint': '拖动改变大小；双击恢复随内容自动调整',
      'image.untitled': '图片',
      'image.loading': '正在显影…',
      'image.unavailable': '图片暂时显示不出来',
      'image.failed': '没能把图片放上桌：{message}',
      'image.tooBig': '这张图片太大了（最多 8 MB）',
      'image.unsupported': '目前支持 PNG、JPEG、WebP 和 GIF 图片',
      'image.pastedName': '粘贴的图片',
      'image.pasteEmpty': '剪贴板里没有图片',
      'image.pasteDenied': '没有取得剪贴板权限。请在桌面上按 {shortcut} 粘贴。',
      'image.pasteUnavailable': '这个浏览器不能直接读取剪贴板。请在桌面上按 {shortcut} 粘贴。',
      'image.pasteFailed': '没能读取剪贴板里的图片：{message}',
      'deskMenu.aria': '桌面操作',
      'deskMenu.pasteImage': '粘贴图片',
      'deskMenu.pickImage': '从本机选图…',
      'link.open': '打开《{title}》',
      'link.reading': '正在读取网页…',
      'link.readFailed': '网页没能读取',
      'object.understood': '理解',
      'empty.title': '这张桌子还空着',
      'empty.lede': '写一张便签，或者从一句话开始。桌上的对话能看到这里的东西。',
      'empty.chat': '开始对话',
      'empty.note': '写一张便签',
      'modal.link.title': '放一个链接',
      'modal.link.appTitle': '放一个应用入口',
      'modal.link.name': '名称',
      'modal.link.nameHint': '选填，默认用网站域名',
      'modal.link.appNameHint': '例如：我的记录',
      'modal.link.url': '网址',
      'modal.link.urlHint': '输入网址，例如 figma.com',
      'modal.link.openTip': '点击卡片会在新窗口打开。',
      'modal.link.appTip': '把常用的网页应用放在桌边，点击即可打开。',
      'modal.link.cancel': '取消',
      'modal.link.submit': '放上桌',
      'modal.link.invalidUrl': '请输入有效的 http 或 https 网址',
      'error.load': '打不开桌子：{message}',
      'error.op': '没成功：{message}',
      'error.chat': '没打开对话：{message}',
      'loading': '正在铺开桌子…',

      // ---------------------------------------------------------- 新玩法
      'common.cancel': '取消',
      'play.label': '新玩法',
      'play.hint': '桌上的新玩法：回执、活页、约定、一叠、桌区、文件卡、剪报、草稿纸、盖章折角、摆桌、对照、翻旧纸、导览与明信片',
      'play.title': '新玩法',
      'play.sub': '桌上多出来的十三件小东西。逐个试试，合手的留下，不合手的可以不用。',
      'play.foot': '都只是玩法试验，不会动到原来的便签、对话与图片。',
      'play.row.receipt.title': '回执',
      'play.row.receipt.desc': '一张要你拍板的纸：选一项，或者收下、再改改；答完会回到原来的对话。',
      'play.row.live.title': '活页',
      'play.row.live.desc': '一张会自己更新的纸。点「刷一下」，Agent 就按最新桌面重写一版，旧版还留着。',
      'play.row.reminder.title': '约定',
      'play.row.reminder.desc': '给一张纸定个时间，到点它会亮起来提醒你；也可以从任意纸张的 ⋯ 菜单里设。',
      'play.row.stack.title': '一叠',
      'play.row.stack.desc': '把几张纸夹成一叠收在桌角，需要时摊开看；拖进对话就引用整叠。',
      'play.row.zone.title': '桌区',
      'play.row.zone.desc': '在桌上圈一块地方放同一件事的纸；把纸拖进去，它就算这个区的。',
      'play.row.file.title': '文件卡',
      'play.row.file.desc': '把工作区里的一份文件放到桌上，看一眼预览，双击就能打开。',
      'play.row.clip.title': '剪报',
      'play.row.clip.desc': '把一段话剪下来贴到桌上，注明出处；也能在对话里选中文字直接剪。',
      'play.row.scratch.title': '草稿纸与草图纸',
      'play.row.scratch.desc': '随手写、随手画。草稿纸用完可以「留下」或揉掉，草图纸能直接上桌。',
      'play.row.marks.title': '盖章与折角',
      'play.row.marks.desc': '给一张纸盖上「已定 / 已验收 / 作废」，或者折个角标记「重点 / 待再看」。',
      'play.row.arrange.title': '让 Agent 摆桌',
      'play.row.arrange.desc': '把下面任意一句发给对话里的 Agent，它会帮你挪纸、圈重点，并在桌上亮给你看。',
      'play.row.compare.title': '前后对照',
      'play.row.compare.desc': '把改前改后并排放在一张纸上，或者把两张图叠起来拖一条线比一比。',
      'play.row.resurface.title': '翻旧纸与抽一张',
      'play.row.resurface.desc': '从收起或忘掉的纸里翻一张回来，或者闭眼从桌上随机抽一张。',
      'play.row.tour.title': '桌面导览与明信片',
      'play.row.tour.desc': '带你依次看一遍桌上要紧的纸；也可以把这张桌最近留下的做成一张明信片。',
      'play.action.receiptDecision': '放一张拍板卡',
      'play.action.receiptAcceptance': '放一张签收条',
      'play.action.live': '放一张活页',
      'play.action.reminder': '给一张纸设约定',
      'play.action.stack': '夹成一叠',
      'play.action.zone': '放一个桌区',
      'play.action.file': '挑一份文件',
      'play.action.clip': '写一张剪报',
      'play.action.scratch': '写草稿',
      'play.action.sketch': '画草图',
      'play.action.marks': '盖章 / 折角',
      'play.action.copy': '复制这句',
      'play.action.compare': '做一张对照',
      'play.action.resurface': '翻翻旧纸',
      'play.action.tour': '开始导览',
      'play.action.postcard': '做张明信片',
      'play.copied': '已复制。去对话里粘贴给 Agent 吧。',
      'play.copyFailed': '复制没有成功，请手动选中文字复制。',
      'play.arrange.p1': '把桌上有「发布」的纸都挪到左边，再放一个桌区把它们圈起来。',
      'play.arrange.p2': '把《改前》和《改后》并排放在一起，让我比一比。',
      'play.arrange.p3': '指给我看桌上最要紧的那张纸。',
      'play.receipt.sampleTitle': '周五发不发公告？',
      'play.receipt.samplePrompt': '发布文案和截图都齐了，想听听你的意见。',
      'play.receipt.optionA': '发，按计划周五上午发',
      'play.receipt.optionB': '再缓两天，等设计稿定稿',
      'play.receipt.acceptTitle': '验收一下这版首页改稿',
      'play.receipt.acceptPrompt': '改稿已经放到桌上了，看看是否收下。',
      'play.live.sampleTitle': '今天先看这三件事',
      'play.live.samplePrompt': '看看桌上的便签和最近的对话，挑出今天最要紧的三件事，每件一句话说明。',
      'play.live.sampleBody': '今天先看这三件事\n\n· 先把发布文案定下来\n· 回一下设计稿的两条意见\n· 下午三点前把清单过一遍\n\n（点「刷一下」，Agent 会按最新桌面重写这一页。）',
      'play.zone.sampleTitle': '发布前',
      'play.placed.receipt': '放好了一张回执，去桌上看看',
      'play.placed.acceptance': '放好了一张签收条，去桌上看看',
      'play.placed.live': '放好了一张活页；点「刷一下」让它写第一版',
      'play.placed.zone': '放了一个桌区；把纸拖进去，它就算这个区的',
      'play.placed.scratch': '草稿纸放好了，随手写吧',

      'menu.aria': '《{title}》的更多操作',
      'menu.group.fold': '折角',
      'menu.group.stamp': '盖章',
      'menu.group.remind': '约定',
      'menu.group.paper': '这张纸',
      'menu.corner.focus': '折角 · 重点',
      'menu.corner.later': '折角 · 待再看',
      'menu.stamp.agreed': '已定',
      'menu.stamp.accepted': '已验收',
      'menu.stamp.void': '作废',
      'menu.remind.set': '设个约定…',
      'menu.remind.edit': '改约定…',
      'menu.remind.clear': '取消约定',
      'menu.stack': '收进一叠…',
      'menu.clip': '剪一句…',
      'menu.compare': '和另一张对照…',
      'menu.stackRename': '改叠名…',
      'menu.stackOpen': '摊开看看',
      'menu.stackUntie': '解开这一叠',

      'marks.stamp.agreed': '已定',
      'marks.tag': '盖章折角',
      'marks.stamp.accepted': '已验收',
      'marks.stamp.void': '作废',
      'marks.corner.focus': '折角 · 重点',
      'marks.corner.later': '折角 · 待再看',
      'marks.dialog.title': '盖章与折角',
      'marks.dialog.hint': '给一张纸盖个章，或者折个角，方便一眼认出它的状态。',
      'marks.dialog.target': '给哪张纸',
      'marks.dialog.stamp': '盖哪个章',
      'marks.dialog.corner': '折哪个角',
      'marks.dialog.none': '不盖',
      'marks.dialog.noneCorner': '不折',
      'marks.dialog.submit': '盖上去',
      'marks.dialog.saved': '这张纸的标记更新了',
      'marks.dialog.noPaper': '桌上还没有可以盖章折角的纸。先放一张便签吧。',

      'reminder.defaultText': '再看一遍这张纸',
      'reminder.tag': '约定',
      'reminder.chip': '约定 · {time}',
      'reminder.chipTitle': '约定：{time} · {text}',
      'reminder.due': '到点了 · {text}',
      'reminder.ack': '知道了',
      'reminder.acked': '好，这张纸的约定完成了',
      'reminder.dueToast': '《{title}》到点了',
      'reminder.dueToastMore': '《{title}》到点了，还有 {n} 张也到点了',
      'reminder.dialog.title': '设个约定',
      'reminder.dialog.hint': '到点时，这张纸会在桌上亮起来，并在这里提醒你一次。',
      'reminder.dialog.fixed': '给《{title}》设个约定',
      'reminder.dialog.target': '给哪张纸',
      'reminder.dialog.when': '什么时候提醒',
      'reminder.dialog.text': '提醒时说什么',
      'reminder.dialog.textPlaceholder': '再看一遍这张纸',
      'reminder.dialog.quick1h': '1 小时后',
      'reminder.dialog.quickTomorrow': '明天 09:00',
      'reminder.dialog.quickFriday': '周五 18:00',
      'reminder.dialog.existing': '这张纸已经有一个约定：{time}',
      'reminder.dialog.clear': '取消约定',
      'reminder.dialog.submit': '定下约定',
      'reminder.dialog.needTime': '选一个将来的时间',
      'reminder.dialog.noPaper': '桌上还没有可以设约定的纸。先放一张便签或让 Agent 留一张纸吧。',
      'reminder.set': '设好了：{time} 会提醒你',
      'reminder.cleared': '已取消这个约定',
      'reminder.clearFailed': '没能取消约定：{message}',

      'receipt.tag': '回执',
      'receipt.kind.decision': '拍板卡',
      'receipt.kind.acceptance': '签收条',
      'receipt.open.decision': '等你拍板',
      'receipt.open.acceptance': '等你收下',
      'receipt.openHint.decision': '选一项，或者另说一句；回复会回到原来的对话。',
      'receipt.openHint.acceptance': '看过了就收下；要改就说一句，请它再改改。',
      'receipt.seal.chosen': '已定',
      'receipt.seal.accepted': '已验收',
      'receipt.seal.rework': '待再改',
      'receipt.custom': '都不行，另说一句',
      'receipt.customHide': '先不写了',
      'receipt.customPlaceholder': '说说你的想法…',
      'receipt.customSubmit': '就这么回',
      'receipt.chooseAria': '选这一项：{label}',
      'receipt.accept': '收下',
      'receipt.rework': '再改改',
      'receipt.reworkPlaceholder': '哪里还要改？',
      'receipt.reworkSubmit': '请它再改改',
      'receipt.picked': '你选了：{label}',
      'receipt.yourWords': '你的话：{text}',
      'receipt.reworkFeedback': '要改的地方：{text}',
      'receipt.withSession': '已回复原会话',
      'receipt.recorded': '已记在这张桌上',
      'receipt.needCustom': '先写一句想说的话',
      'receipt.needRework': '先写一句想让它改哪里',
      'receipt.sentToast': '已收回执，回复已发回原会话',
      'receipt.recordedToast': '已收回执，先记在这张桌上',
      'receipt.failedToast': '没能记下这次回执：{message}',
      'receipt.demo': '示例',
      'receipt.busy': '正在记下…',

      'live.tag': '活页',
      'live.empty': '这一页还空着。点「刷一下」，让 Agent 按最新桌面写一版。',
      'live.refresh': '刷一下',
      'live.refreshing': '更新中…',
      'live.refreshSent': '已请 Agent 刷新这一页，写好后会自动出现在纸上',
      'live.refreshFailed': '没能请它刷新：{message}',
      'live.updated': '上次更新 · {time}',
      'live.history': '看旧版（{n}）',
      'live.historyAt': '{time} 的版本',
      'live.reqLabel': '刷新要求：{prompt}',
      'live.pendingHint': '已请 Agent 刷新，等它写回…',

      'clip.tag': '剪报',
      'clip.dialog.title': '剪一句到桌上',
      'clip.dialog.editTitle': '改一张剪报',
      'clip.dialog.quote': '想剪下来的话',
      'clip.dialog.quotePlaceholder': '粘贴或写一段想留在桌上的话…',
      'clip.dialog.count': '{n} / 1200',
      'clip.dialog.source': '来自哪里（选填）',
      'clip.dialog.sourcePlaceholder': '例如《发布前检查清单》，或某段对话',
      'clip.dialog.session': '关联对话（选填）',
      'clip.dialog.sessionNone': '不关联对话',
      'clip.dialog.sessionMissing': '原对话（已不在桌上）',
      'clip.dialog.hint': '剪报只留这段话和出处，不会改动原文。',
      'clip.dialog.submit': '剪到桌上',
      'clip.dialog.empty': '先写一句想剪下来的话',
      'clip.created': '已剪到桌上',
      'clip.from': '来自 · 《{label}》',
      'clip.fromLink': '来自 · {label}',
      'clip.unknownSource': '来源没写明',
      'clip.edit': '改字',
      'clip.editSave': '存好',
      'clip.editCancel': '取消',
      'clip.editEmpty': '引文不能是空的',
      'clip.editSaved': '引文改好了',
      'clip.sourceGone': '原对话已不在桌上',
      'clip.sourceNoteHint': '点一下定位到原来的纸',
      'clip.sourceSessionHint': '点一下打开原来的对话',
      'clip.selectionButton': '剪到桌上',
      'clip.selectionTooLong': '这段文字太长了（最多 1200 字），先少选一点',
      'clip.sourceKind.session': '来自对话',
      'clip.sourceKind.note': '来自便签',
      'clip.sourceKind.link': '来自链接',
      'clip.sourceKind.manual': '手填来源',

      'compare.tag': '对照',
      'compare.before': '改前',
      'compare.after': '改后',
      'compare.defaultTitle': '改前 / 改后',
      'compare.openHint': '并排看两版文字的差别。',
      'compare.imageHint': '拖动中间的竖线，比较改前和改后。',
      'compare.sliderAria': '拖动比较改前和改后，当前显示改前 {n}%',
      'compare.missingBefore': '改前图不在桌上了',
      'compare.missingAfter': '改后图不在桌上了',
      'compare.missingBoth': '两张对照图都不在桌上了',
      'compare.imageName.before': '改前图：{name}',
      'compare.imageName.after': '改后图：{name}',
      'compare.dialog.title': '做一张前后对照',
      'compare.dialog.tab.text': '文字',
      'compare.dialog.tab.image': '图片',
      'compare.dialog.titleField': '标题（选填）',
      'compare.dialog.titlePlaceholder': '例如：首页改版前后',
      'compare.dialog.beforeLabel': '左栏标签',
      'compare.dialog.beforeLabelPlaceholder': '改前',
      'compare.dialog.afterLabel': '右栏标签',
      'compare.dialog.afterLabelPlaceholder': '改后',
      'compare.dialog.before': '改前文字',
      'compare.dialog.after': '改后文字',
      'compare.dialog.beforePlaceholder': '原来的说法…',
      'compare.dialog.afterPlaceholder': '改过的说法…',
      'compare.dialog.beforeImage': '改前图片',
      'compare.dialog.afterImage': '改后图片',
      'compare.dialog.pickImage': '选一张图片',
      'compare.dialog.needImages': '桌上至少要有两张图片才能做图片对照。先用底栏的「图片」放两张上来。',
      'compare.dialog.needPick': '改前和改后各选一张图片',
      'compare.dialog.sameImage': '改前和改后要选两张不同的图片',
      'compare.dialog.needText': '改前和改后都写一点吧',
      'compare.dialog.textHint': '两栏并排放在同一张纸上：左边改前，右边改后。',
      'compare.dialog.imageHint': '上桌后拖动中间的竖线，就能比较两张图。',
      'compare.dialog.submit': '做成对照',
      'compare.created': '对照放上桌了',

      'stack.tag': '一叠',
      'stack.defaultTitle': '一叠',
      'stack.count': '{n} 张',
      'stack.moreMembers': '还有 {n} 张',
      'stack.open': '摊开',
      'stack.untie': '解开',
      'stack.openSheetAria': '摊开《{title}》',
      'stack.delete': '拿走这一叠，纸会留在桌上',
      'stack.deleteAria': '拿走《{title}》，里面的纸会回到桌上',
      'stack.sheet.sub': '这一叠里有 {n} 张纸；把叠拖到对话可以整叠引用。',
      'stack.sheet.empty': '这一叠空了。',
      'stack.sheet.close': '收起',
      'stack.sheet.untie': '解开这一叠',
      'stack.sheet.memberHint': '点一张，看看它在桌上的位置',
      'stack.dialog.title': '夹成一叠',
      'stack.dialog.hint': '选几张纸夹在一起，桌面会清爽一些；需要时摊开就能看。',
      'stack.dialog.name': '这一叠叫什么',
      'stack.dialog.namePlaceholder': '一叠',
      'stack.dialog.pick': '选哪些纸（已选 {n} 张）',
      'stack.dialog.empty': '桌上没有可以夹起来的纸了。',
      'stack.dialog.needOne': '至少选一张纸',
      'stack.dialog.submit': '夹成一叠（{n}）',
      'stack.created': '已夹成 {n} 张的一叠',
      'stack.createdOne': '已夹成一张的一叠',
      'stack.untied': '已解开《{title}》，纸回到桌上',
      'stack.quoted': '已把一叠 {n} 张引用进对话',
      'stack.quoteEmpty': '这一叠是空的，没有可引用的纸',
      'stack.renameAria': '重命名这一叠',
      'stack.renamePlaceholder': '一叠的名字',
      'stack.selected': '已选',
      'stack.unselected': '未选',

      'zone.tag': '桌区',
      'zone.defaultTitle': '新桌区',
      'zone.count': '{n} 张',
      'zone.renameAria': '重命名桌区',
      'zone.delete': '拿走这个桌区（里面的纸会留下）',
      'zone.deleteAria': '拿走桌区《{title}》（里面的纸会留下）',
      'zone.resizeAria': '拖右下角调整桌区大小',
      'zone.created': '放了一个桌区；把纸拖进去，它就算这个区的',
      'zone.emptyHint': '把纸拖进这个区域，它就会算在这里',

      'file.tag': '文件',
      'file.untitled': '未命名文件',
      'file.missing': '文件不在了',
      'file.missingHint': '工作区里找不到这份文件了，可能被移走或删掉了。',
      'file.noPreview': '没有可预览的文字',
      'file.reveal': '在访达中显示',
      'file.openHint': '双击打开这份文件',
      'file.revealFailed': '没能打开这份文件：{message}',
      'file.dialog.title': '放一份文件到桌上',
      'file.dialog.hint': '从当前工作区里挑一份文件；只放一张文件卡，不会改动原文件。',
      'file.dialog.search': '找文件…',
      'file.dialog.searchAria': '搜索工作区里的文件',
      'file.dialog.loading': '正在看看工作区里有什么文件…',
      'file.dialog.empty': '这个工作区里还没有能放上桌的文件。',
      'file.dialog.noMatch': '没有找到匹配的文件。',
      'file.dialog.error': '没能读取文件列表：{message}',
      'file.dialog.retry': '再试一次',
      'file.dialog.count': '{n} 个文件',
      'file.added': '已把《{name}》放到桌上',
      'file.addFailed': '没能放上文件卡：{message}',
      'file.modified': '改于 {time}',

      'scratch.tag': '草稿 · 不留',
      'scratch.keep': '留下这张',
      'scratch.keepHint': '把草稿变成一张普通便签，留在桌上',
      'scratch.discard': '揉掉',
      'scratch.discardHint': '把这张草稿揉掉，不留在桌上',
      'scratch.kept': '好，这张草稿留下了',
      'scratch.placeholder': '随手写点什么，草稿不会留到下次…',
      'scratch.aria': '草稿内容',
      'sketch.title': '画张草图纸',
      'sketch.tag': '草图纸',
      'sketch.hint': '随手画两笔，放到桌上就是一张图片；之后可以拖进对话或让 Agent 看看。',
      'sketch.paperAria': '画图区域',
      'sketch.color': '笔色',
      'sketch.color.ink': '墨蓝',
      'sketch.color.graphite': '石墨',
      'sketch.color.amber': '琥珀',
      'sketch.size': '粗细',
      'sketch.size.thin': '细',
      'sketch.size.medium': '中',
      'sketch.size.thick': '粗',
      'sketch.undo': '撤销一笔',
      'sketch.clear': '清空',
      'sketch.save': '放到桌上',
      'sketch.saving': '正在放上桌…',
      'sketch.empty': '还什么都没画，先画两笔再放到桌上。',
      'sketch.name': '草图 · {time}',
      'sketch.saved': '草图已上桌；拖进对话或让 Agent 看看都行',
      'sketch.failed': '没能把草图放上桌：{message}',
      'sketch.close': '关闭草图纸',

      'tour.start': '开始导览',
      'tour.empty': '桌上还没有可以导览的纸，先放一张便签或让 Agent 写点东西吧。',
      'tour.step': '{index} / {total}',
      'tour.prev': '上一张',
      'tour.next': '下一张',
      'tour.done': '结束',
      'tour.close': '结束导览',
      'tour.hint': '← → 翻看 · Esc 结束',
      'tour.cardAria': '桌面导览：第 {index} 张，共 {total} 张',
      'tour.summaryEmpty': '这张纸上还没有写字。',
      'tour.meta.live': '上次更新 · {time}',
      'tour.meta.receipt': '回执 · {status}',
      'tour.meta.clip': '剪报 · 来自《{source}》',
      'tour.meta.compare': '前后对照 · {mode}',
      'tour.meta.compareText': '文字',
      'tour.meta.compareImage': '图片',
      'tour.meta.file': '文件卡 · {path}',
      'postcard.title': '做一张明信片',
      'postcard.tag': '明信片',
      'postcard.brand': 'DSH-on-my-desk',
      'postcard.hint': '把这张桌最近留下的三张纸印成一张 1024×640 的明信片，可以下载带走。',
      'postcard.heading': '这张桌最近留下了',
      'postcard.footer': 'DSH-on-my-desk · 共 {n} 张纸 · {m} 条记忆',
      'postcard.download': '下载 PNG',
      'postcard.filename': '桌上明信片-{name}.png',
      'postcard.previewAria': '明信片预览',
      'postcard.empty': '桌上还没有纸，先放一张再回来做明信片吧。',
      'postcard.failed': '明信片没能画出来：{message}',
      'postcard.tagline': '一张小桌上的工作痕迹',
      'postcard.date': '{year}年{month}月{day}日',

      'resurface.title': '翻旧纸 · 抽一张',
      'resurface.tag': '翻旧纸',
      'resurface.tab.old': '翻旧纸',
      'resurface.tab.draw': '抽一张',
      'resurface.hint.old': '从「已收起」和共同记忆里翻一张出来看看。',
      'resurface.hint.draw': '闭眼从桌上抽一张，看看会遇见什么。',
      'resurface.oldEmpty': '「已收起」和共同记忆里都还没有东西。',
      'resurface.drawEmpty': '桌上还没有能抽的纸。',
      'resurface.noteTag': '已收起',
      'resurface.memoryTag': '共同记忆',
      'resurface.noteDate': '{date} 收起',
      'resurface.memoryDate': '{date} 记下',
      'resurface.restore': '放回桌上',
      'resurface.another': '换一张',
      'resurface.redraw': '再抽一张',
      'resurface.pick': '就是它',
      'resurface.close': '收起',
      'resurface.restored': '已把《{title}》放回桌上',
      'resurface.moreLeft': '还有 {n} 张在等着',
      'resurface.summaryEmpty': '（没有更多可读的文字）',
      'resurface.dateUnknown': '日期不详',

      'paper.tag.receipt': '回执',
      'paper.tag.live': '活页',
      'paper.tag.clip': '剪报',
      'paper.tag.compare': '对照',
      'paper.tag.file': '文件',
      'paper.tag.link': '链接',
      'paper.tag.app': '应用',
      'paper.tag.image': '图片',
      'paper.tag.zone': '桌区',
      'paper.tag.stack': '一叠',
    }

    const EN = {
      'panel.title': 'DSH-on-my-desk',
      'brand.name': 'DSH-on-my-desk',
      'top.notes': '{n} notes',
      'top.objects': '{n} items',
      'top.desks': 'DSH workspaces',
      'workspace.untitled': 'Untitled workspace',
      'workspace.default': 'Default workspace',
      'workspace.icon.edit': "Change icon",
      'workspace.icon.aria': "Change the icon for “{name}”",
      'workspace.icon.title': "Choose a workspace icon",
      'workspace.icon.subtitle': "Shown in this desk’s top bar",
      'workspace.icon.tabs': "Icon style",
      'workspace.icon.tab.glyphs': "Icons",
      'workspace.icon.tab.emoji': "Emoji",
      'workspace.icon.group.glyphs': "Curated icons",
      'workspace.icon.group.emoji': "System emoji",
      'workspace.icon.hint': "This changes only the desk’s top bar; DSH’s own workspace list is unaffected.",
      'workspace.icon.default': "Default",
      'workspace.icon.usingDefault': "Default icon in use",
      'workspace.icon.autosave': "Saved as you pick",
      'workspace.icon.reset': "Reset to default",
      'workspace.icon.toneLabel': "Icon color",
      'workspace.icon.tone.blue': "Blue",
      'workspace.icon.tone.teal': "Teal",
      'workspace.icon.tone.green': "Green",
      'workspace.icon.tone.amber': "Amber",
      'workspace.icon.tone.coral': "Coral",
      'workspace.icon.tone.rose': "Rose",
      'workspace.icon.tone.violet': "Violet",
      'workspace.icon.tone.slate': "Slate",
      'workspace.icon.glyph.folder': "Project",
      'workspace.icon.glyph.code': "Code",
      'workspace.icon.glyph.terminal': "Terminal",
      'workspace.icon.glyph.pen': "Writing",
      'workspace.icon.glyph.palette': "Design",
      'workspace.icon.glyph.book': "Research",
      'workspace.icon.glyph.flask': "Lab",
      'workspace.icon.glyph.chart': "Data",
      'workspace.icon.glyph.briefcase': "Work",
      'workspace.icon.glyph.house': "Personal",
      'workspace.icon.glyph.rocket': "Launch",
      'workspace.icon.glyph.globe': "Global",
      'workspace.icon.glyph.camera': "Media",
      'workspace.icon.glyph.music': "Music",
      'workspace.icon.glyph.sparkles': "Ideas",
      'workspace.icon.emojiSearch': "Search emoji, or paste any emoji",
      'workspace.icon.emojiClear': "Clear search",
      'workspace.icon.emojiUse': "Use this emoji:",
      'workspace.icon.emojiEmpty': "No matching emoji. You can also paste any system emoji.",
      'workspace.icon.emojiCategories': "Emoji categories",
      'workspace.icon.cat.common': "Popular",
      'workspace.icon.cat.smileys': "Smileys",
      'workspace.icon.cat.people': "People",
      'workspace.icon.cat.nature': "Nature",
      'workspace.icon.cat.food': "Food",
      'workspace.icon.cat.travel': "Travel",
      'workspace.icon.cat.activities': "Activities",
      'workspace.icon.cat.objects': "Objects",
      'workspace.icon.cat.symbols': "Symbols",
      'workspace.icon.cat.flags': "Flags",
      'workspace.icon.emojiPasteHint': "Or press ⌃⌘ Space for the system emoji panel, copy any emoji and paste it here.",
      'workspace.menu.label': "More actions",
      'workspace.menu.aria': "More actions for workspace “{name}”",
      'workspace.menu.rename': "Rename workspace",
      'workspace.menu.delete': "Delete workspace",
      'workspace.action.cancel': "Cancel",
      'workspace.action.failed': "That did not work. Please try again.",
      'workspace.action.unavailable': "DSH is not offering this action right now.",
      'workspace.rename.title': "Rename workspace",
      'workspace.rename.field': "Workspace name",
      'workspace.rename.submit': "Rename",
      'workspace.rename.busy': "Renaming…",
      'workspace.rename.duplicate': "A workspace named “{name}” already exists.",
      'workspace.delete.desc': "This removes “{name}” from the workspace list. Its folder and conversation history are kept, and its conversations move to “Ungrouped”. This desk is moved to Archived desks and can be restored later.",
      'workspace.delete.busy': "Deleting workspace…",
      'workspace.delete.busyAction': "Deleting…",
      'workspace.delete.done': "Deleted workspace “{name}”",
      'workspaces.emptyTitle': 'No DSH workspaces yet',
      'workspaces.emptyBody': 'Add a workspace in DSH first. Every workspace gets a desk here.',
      'workspaces.loading': 'Finding your workspaces…',
      'dock.chat': 'Chat',
      'dock.note': 'New note',
      'dock.chatHint': 'Return to the current conversation, or open the most recent one',
      'dock.noteHint': 'Put a new note on the desk',
      'dock.image': 'Image',
      'dock.imageHint': 'Choose an image from this Mac, or paste one straight from the clipboard',
      'dock.link': 'Link',
      'dock.linkHint': 'Pin a web address',
      'dock.app': 'App entry',
      'dock.appHint': 'Keep a web app within reach',
      'view.controls': 'Canvas zoom',
      'view.zoomIn': 'Zoom in',
      'view.zoomOut': 'Zoom out',
      'view.reset': 'Reset to 100%',
      'view.fit': 'Fit desk',
      'view.hint': 'Drag empty space or use arrow keys to pan · Ctrl/⌘ scroll to zoom',
      'view.zoomStatus': 'Zoom {percent}%',
      'view.newContent': 'New on the desk (use Fit desk to see it)',
      'view.fitClipped': 'Fit desk (10% minimum — some objects are still out of view)',
      'chat.title': 'Desk conversation',
      'chat.working': 'Working…',
      'chat.untitled': 'New conversation',
      'chat.opening': 'Opening the conversation…',
      'chat.refs': 'Referenced',
      'chat.removeRef': 'Remove reference',
      'chat.dropRef': 'Referenced “{title}”',
      'chat.refHint': 'You can also drag a note into this window to quote it.',
      'tasks.label': 'Sessions',
      'tasks.title': 'Sessions',
      'tasks.scopes': 'Session scope',
      'tasks.scopeDesk': 'This desk',
      'tasks.scopeAll': 'All workspaces',
      'tasks.tabAria': '{label}, {n} sessions',
      'tasks.toggleAria': 'Sessions, {n} running or needing you on this desk',
      'tasks.real': 'Agent steps',
      'tasks.conversations': 'Conversations',
      'tasks.empty': 'No conversations yet. Double-click an empty spot on the desk, or start a new one below.',
      'tasks.emptyReal': 'No Agent steps yet. When the Agent splits work into steps, they will show up here.',
      'tasks.emptyDesk': 'No Agent steps yet. When the Agent splits work into steps, they will show up here.',
      'tasks.moreChats': '{n} older conversations',
      'tasks.newChat': 'New conversation',
      'session.cardAria': 'Conversation: {title} ({status})',
      'session.railAria': 'Sessions on this desk',
      'session.status.new': 'New conversation',
      'session.status.running': 'Working',
      'session.status.waiting': 'Waiting for you',
      'session.status.stalled': 'Stopped halfway',
      'session.status.failed': 'Last turn failed',
      'session.status.done': 'Done',
      'session.status.idle': 'Idle',
      'session.status.unread': 'New reply',
      'session.new': 'New conversation',
      'session.newHint': 'Start one in this workspace',
      'session.continue': 'Continue',
      'session.reply': 'Reply',
      'session.archive': 'Archive',
      'session.archiveAria': 'Archive conversation: {title}',
      'session.archiveConfirmTitle': 'Stop and archive this conversation?',
      'session.archiveConfirmBody': 'This conversation is still working. Archiving will stop its running work first; already-stopped work is not resumed by unarchiving. The history stays, and you can unarchive it in DSH later.',
      'session.archiveConfirmAction': 'Stop and archive',
      'session.archiveConfirmCancel': 'Cancel',
      'session.archiving': 'Archiving…',
      'session.archived': 'Archived “{title}”',
      'session.stoppedArchived': 'Stopped and archived “{title}”',
      'session.unarchive': 'Unarchive',
      'session.unarchived': 'Unarchived “{title}”',
      'session.archiveFailed': 'Could not archive this conversation: {message}',
      'session.unarchiveFailed': 'Could not unarchive: {message}',
      'session.archiveUnavailable': 'DSH’s session archive service is not available right now',
      'context.aria': 'DSH-on-my-desk for this conversation',
      'context.title': 'DSH-on-my-desk',
      'context.description': 'This conversation’s desk: notes, pictures, and links',
      'context.openFull': 'Full desk',
      'context.openFullHint': 'Open this desk in the full DSH-on-my-desk panel',
      'context.headerHint': 'Open this conversation’s desk',
      'context.emptyTitle': 'This desk is empty',
      'context.emptyBody': 'Write a note, or use the buttons below to add a picture, link, or app.',
      'context.emptyAction': 'Write a note',
      'context.missingTitle': 'Desk not found',
      'context.missingBody': 'The DSH workspace for this conversation is not in the list right now.',
      'tray.label': 'This desk',
      'tray.title': 'This desk',
      'tray.hint': 'What needs you, what got done, and what it remembers',
      'tray.scopes': 'View scope',
      'tray.subtitle': 'Every conversation on this desk reads from here.',
      'assist.kicker': "This desk's assistant",
      'assist.subtitle': 'What needs you, what got done, and what it remembers.',
      'assist.aria': 'This desk · assistant',
      'assist.close': 'Collapse assistant panel',
      'assist.needs': 'Needs you',
      'assist.attentionAria': '{n} things need you',
      'assist.needsEmpty': 'Nothing is waiting for you right now.',
      'assist.failedTag': 'Stopped halfway',
      'assist.needFallback': 'It stopped here and could use your decision.',
      'assist.runningNow': 'Working on: {title}',
      'assist.runningMore': '; {n} more in progress',
      'assist.recent': 'Recently done',
      'assist.progressEmpty': 'Nothing here yet. Milestones worth a look will land here.',
      'assist.noDetail': 'No further details were recorded.',
      'assist.taskLine': 'Task: {title}',
      'assist.openDeliverable': 'Open deliverable “{title}”',
      'assist.moreProgress': 'Show {n} more',
      'assist.less': 'Show fewer',
      'assist.handoffs': 'Handoff cards',
      'assist.moreHandoffs': 'All {n} handoff cards',
      'assist.memory': 'It remembers',
      'assist.archive': 'Tucked & archived',
      'assist.tucked': 'Tucked papers',
      'assist.archiveEmpty': 'No tucked papers or archived desks.',
      'assist.settings': 'Settings',
      'assist.settingsTitle': 'Assistant settings',
      'assist.settingsOpen': 'Expand the assistant panel when I open a desk',
      'assist.settingsHint': 'Only affects this device. After collapsing, reopen it from This desk at the top right.',
      'tray.search': 'Find something remembered',
      'tray.searchAria': 'Search memories on this desk',
      'tray.searchClear': 'Clear search',
      'tray.searchStatus': '{n} memories found',
      'memory.locale': 'en',
      'memory.title': 'Remembered on this desk',
      'memory.count': '{n} entries',
      'memory.kind.done': 'Done',
      'memory.kind.seen': 'Seen',
      'memory.kind.note': 'Note',
      'memory.more': 'Read more',
      'memory.less': 'Show less',
      'memory.forget': 'Forget this shared memory',
      'memory.forgetLong': 'Forget this',
      'memory.forgetShort': 'Forget',
      'memory.forgotten': 'Forgot that memory',
      'memory.forgottenLong': 'Forgot that',
      'memory.restored': 'Restored',
      'memory.undo': 'Undo',
      'memory.moreEntries': 'Show {n} more',
      'memory.emptyTitle': 'Nothing remembered here yet',
      'memory.emptyBody': 'Finish something together, or understand a picture or link, and it will stay here.',
      'memory.searchEmptyTitle': 'No matching memories',
      'memory.searchEmptyBody': 'Try another word. You can also ask the conversation on this desk, which can read everything here.',
      'keep.title': 'What you asked me to remember',
      'keep.tag': 'Every desk',
      'keep.emptyTitle': 'Nothing kept for every desk yet',
      'keep.emptyBody': 'Say “remember…” in any conversation and I will keep it wherever you sit down next.',
      'session.steps': 'View steps',
      'session.stepsEmpty': 'The Agent has not split this conversation into steps yet.',
      'session.detail.doing': 'Working on: {title}',
      'session.detail.interrupted': 'Open the conversation to pick up where it stopped.',
      'session.detail.failed': 'This turn did not finish. Open it to see what happened.',
      'session.detail.unread': 'Open to see how this turn ended.',
      'deskMemory.title': 'Shared desk memory · {n}',
      'deskMemory.empty': 'Nothing yet. Conversations on this desk record reusable conclusions, understood images and links, and finished tasks here.',
      'deskMemory.remove': 'Forget this shared memory',
      'deskMemory.more': '{n} older entries; the Agent can search them with desk_memory_search.',
      'task.status.running': 'Running',
      'task.status.waiting': 'Waiting for you',
      'task.status.done': 'Done',
      'task.status.failed': 'Failed',
      'task.status.interrupted': 'Interrupted',
      'task.paperTag': 'Task',
      'task.hidePaper': 'Hide the task paper (the task stays in Tasks)',
      'task.aria': 'Task: {title} ({status})',
      'task.stepsProgress': '{done}/{total} steps',
      'task.attempt': 'attempt {n}',
      'task.waitingTag': 'Waiting for you',
      'task.deliverable': 'Deliverable',
      'task.openDeliverable': 'Open the deliverable note',
      'task.retry': 'Retry',
      'task.continue': 'Continue',
      'task.continuing': 'Continuing…',
      'task.continuingShort': 'Continuing…',
      'task.reply': 'Reply',
      'task.openChat': 'Open conversation',
      'task.retryStarted': 'Asked the conversation to continue “{title}”',
      'task.retryFailed': 'Could not continue the task: {message}',
      'task.remove': 'Remove task',
      'task.doneGroup': 'Completed',
      'memories.title': 'Remembered',
      'memories.empty': 'Nothing remembered yet. Say “remember…” in a desk conversation and it will appear here.',
      'memories.remove': 'Forget this',
      'archived.title': 'Archived desks',
      'archived.hint': 'When a workspace leaves DSH, its notes, tasks and memory wait here.',
      'archived.untitled': 'Removed workspace',
      'archived.meta': '{objects} items · {tasks} tasks',
      'archived.restore': 'Bring this desk back',
      'archived.restoring': 'Putting it back…',
      'archived.restored': 'Brought “{title}” and its desk back to DSH',
      'archived.failed': 'Could not bring this desk back: {message}',
      'common.close': 'Close',
      'chat.new': 'New conversation',
      'chat.close': 'Close window',
      'chat.failed': 'Could not open this conversation: {message}',
      'chat.hintTitle': 'Say something to this desk',
      'chat.hintBody': 'Try: “Look at what’s on the desk and turn it into a note.”',
      'chat.widthHint': 'Drag the left edge to adjust the width; double-click to reset to automatic',
      'chat.resizeAria': 'Resize the conversation; use the left and right arrow keys, or Home to reset to automatic',
      'note.placeholder': 'Write something…',
      'note.aria': 'Note text',
      'note.untitled': 'Blank note',
      'note.color': 'Change paper colour',
      'note.delete': 'Remove this note',
      'note.agent': 'Agent',
      'note.writing': 'Agent writing…',
      'note.draftPlaceholder': 'Starting the page…',
      'handoff.badge': 'Handoff card',
      'handoff.request': 'Wrap up',
      'handoff.requesting': 'Wrapping up…',
      'handoff.requestHint': 'Ask this conversation to leave a handoff card for next time',
      'handoff.requested': 'Asked this conversation for a handoff card. Once written, it will appear in this session’s card.',
      'handoff.requestFailed': 'Could not wrap up: {message}',
      'handoff.resume': 'Continue from this card',
      'handoff.resuming': 'Resuming…',
      'handoff.resumeHint': 'Start a new conversation from “Next step”',
      'handoff.resumed': 'Opened a new conversation from this handoff',
      'handoff.resumeFailed': 'Could not continue: {message}',
      'progress.badge': 'Progress',
      'progress.hint': 'A quiet record of meaningful outcomes; in Recently done in 本桌 at the top right',
      'activity.label': 'Activity',
      'activity.title': 'Activity',
      'activity.hint': 'This desk’s progress timeline and handoff cards',
      'activity.progress': 'Progress',
      'activity.handoffs': 'Handoff cards',
      'activity.progressSub': 'This desk keeps moving.',
      'activity.progressEmpty': 'No progress yet. Meaningful outcomes will appear here automatically.',
      'activity.handoffEmpty': 'No handoff cards yet.',
      'activity.openHandoff': 'Open handoff card',
      'activity.count': '{n}',
      'activity.back': 'Back to the desk',
      'paper.tag.outcome': 'Outcome',
      'paper.tag.doc': 'Document',
      'paper.tag.checklist': 'Checklist',
      'paper.tag.note': 'Note',
      'paper.tag.yours': 'Yours',
      'paper.agent': 'Agent',
      'paper.source': 'From · {title}',
      'paper.sourceUnknown': 'From a conversation',
      'paper.sessionFallback': 'a conversation',
      'paper.readDetail': 'Details',
      'paper.readDoc': 'Read',
      'paper.expandAll': 'Show all',
      'paper.collapse': 'Fold',
      'paper.moreItems': '{n} more',
      'paper.itemsDone': '{done}/{total} done',
      'paper.charCount': '{n} chars',
      'paper.expandHint': 'Open “{title}”',
      'paper.collapseHint': 'Fold “{title}”',
      'paper.delete': 'Remove this paper',
      'paper.userTagHint': 'Your own note',
      'paper.agentTagHint': 'Left by the Agent',
      'paper.toggleItem': 'Toggle item: {text}',
      'paper.drafting': 'Agent is writing…',
      'paper.noDetail': 'Nothing more',
      'handoff.cardTag': 'Handoff card',
      'handoff.cardKicker': 'Left at wrap-up',
      'handoff.chipHint': 'A handoff card this conversation left for next time',
      'handoff.cardAria': 'Open the handoff card for “{title}”',
      'handoff.cardAriaNext': 'Open the handoff card for “{title}”. Next: {next}',
      'handoff.dialogHint': 'A short handoff from this conversation to the next',
      'handoff.section.done': 'Done',
      'handoff.section.decided': 'Decided',
      'handoff.section.open': 'Open',
      'handoff.section.next': 'Next step',
      'handoff.fromSession': 'From this conversation · {time}',
      'handoff.missing': 'This handoff card is gone',
      'handoff.requestShort': 'Ask for a handoff',
      'paper.archive': 'Tuck away',
      'paper.archiveHint': 'Move into Activity → Tucked away to clear the desk; bring it back anytime',
      'paper.archiveAria': 'Tuck away “{title}”',
      'activity.archived': 'Tucked away',
      'activity.restore': 'Put back',
      'activity.restoreAria': 'Put “{title}” back on the desk',
      'activity.removeArchived': 'Remove',
      'activity.removeArchivedAria': 'Remove “{title}”',
      'activity.tidy': 'Tidy desk',
      'activity.tidyHint': 'Move folded Agent papers into Tucked away to clear the desk; your notes and open papers stay',
      'activity.tidied': 'Tucked away {n} Agent papers',
      'activity.tidyNone': 'The desk is already clear',
      'note.autoSizeHint': 'Drag to resize; double-click to fit the content again',
      'image.untitled': 'Image',
      'image.loading': 'Loading image…',
      'image.unavailable': 'The image cannot be shown right now',
      'image.failed': 'Could not put the image on the desk: {message}',
      'image.tooBig': 'That image is too large (8 MB max)',
      'image.unsupported': 'PNG, JPEG, WebP and GIF images are supported',
      'image.pastedName': 'Pasted image',
      'image.pasteEmpty': 'There is no image on the clipboard',
      'image.pasteDenied': 'Clipboard access was not allowed. Press {shortcut} on the desk instead.',
      'image.pasteUnavailable': 'This browser cannot read the clipboard directly. Press {shortcut} on the desk instead.',
      'image.pasteFailed': 'Could not read the image from the clipboard: {message}',
      'deskMenu.aria': 'Desk actions',
      'deskMenu.pasteImage': 'Paste image',
      'deskMenu.pickImage': 'Choose image from this Mac…',
      'link.open': 'Open “{title}”',
      'link.reading': 'Reading page…',
      'link.readFailed': 'Couldn’t read page',
      'object.understood': 'Understood',
      'empty.title': 'This desk is still empty',
      'empty.lede': 'Write a note, or start with a sentence. The conversation here can see what is on the desk.',
      'empty.chat': 'Start a conversation',
      'empty.note': 'Write a note',
      'modal.link.title': 'Add a link',
      'modal.link.appTitle': 'Add an app entry',
      'modal.link.name': 'Name',
      'modal.link.nameHint': 'Optional — defaults to the domain',
      'modal.link.appNameHint': 'e.g. My journal',
      'modal.link.url': 'URL',
      'modal.link.urlHint': 'Enter an address, e.g. figma.com',
      'modal.link.openTip': 'The card opens in a new window.',
      'modal.link.appTip': 'Keep a web app beside the desk; click to open it.',
      'modal.link.cancel': 'Cancel',
      'modal.link.submit': 'Put it on the desk',
      'modal.link.invalidUrl': 'Enter a valid http or https URL',
      'error.load': 'Could not open the desk: {message}',
      'error.op': 'That did not work: {message}',
      'error.chat': 'Could not open a conversation: {message}',
      'loading': 'Opening the desk…',

      // ---------------------------------------------------------- new plays
      'common.cancel': 'Cancel',
      'play.label': 'New plays',
      'play.hint': 'New things to try at the desk: receipts, live pages, reminders, stacks, zones, file cards, clips, scratch paper, marks, arranging, comparisons, resurfacing, tours and postcards',
      'play.title': 'New plays',
      'play.sub': 'Thirteen small things added beside the desk. Try each one; keep what fits and leave the rest.',
      'play.foot': 'These are playful experiments. Your notes, chats and pictures are untouched.',
      'play.row.receipt.title': 'Receipts',
      'play.row.receipt.desc': 'A paper that asks you to decide or sign off; your answer goes back to the conversation that asked.',
      'play.row.live.title': 'Live page',
      'play.row.live.desc': 'A paper that can refresh itself. Hit Refresh and the Agent rewrites it from the latest desk, keeping old versions.',
      'play.row.reminder.title': 'Reminders',
      'play.row.reminder.desc': 'Pick a time for any paper; it lights up when due. Also available from every paper’s ⋯ menu.',
      'play.row.stack.title': 'Stacks',
      'play.row.stack.desc': 'Clip a few papers into one stack; open it when needed, or drag it into a chat to cite the whole stack.',
      'play.row.zone.title': 'Zones',
      'play.row.zone.desc': 'Draw a soft area for one topic; drag papers in and they count as part of it.',
      'play.row.file.title': 'File cards',
      'play.row.file.desc': 'Put a workspace file on the desk with a preview; double-click to open it.',
      'play.row.clip.title': 'Clips',
      'play.row.clip.desc': 'Snip a passage onto the desk with its source. You can also select text in a chat and clip it.',
      'play.row.scratch.title': 'Scratch paper & sketchpad',
      'play.row.scratch.desc': 'Jot or doodle freely. Scratch notes can be kept or crumpled; sketches land on the desk as pictures.',
      'play.row.marks.title': 'Stamps & corner folds',
      'play.row.marks.desc': 'Stamp a paper Agreed / Accepted / Void, or fold a corner as Focus / Later.',
      'play.row.arrange.title': 'Let the Agent arrange',
      'play.row.arrange.desc': 'Send any line below to the Agent in a chat; it can move papers, group them and point things out.',
      'play.row.compare.title': 'Before / after',
      'play.row.compare.desc': 'Set two versions side by side on one paper, or overlay two images with a draggable divider.',
      'play.row.resurface.title': 'Resurface & draw one',
      'play.row.resurface.desc': 'Bring back a tucked-away or remembered paper, or draw a random one from the desk.',
      'play.row.tour.title': 'Desk tour & postcard',
      'play.row.tour.desc': 'Walk through the papers that matter here in order, or turn what the desk kept into a postcard.',
      'play.action.receiptDecision': 'Place a decision card',
      'play.action.receiptAcceptance': 'Place a sign-off slip',
      'play.action.live': 'Place a live page',
      'play.action.reminder': 'Set a reminder',
      'play.action.stack': 'Make a stack',
      'play.action.zone': 'Place a zone',
      'play.action.file': 'Pick a file',
      'play.action.clip': 'Write a clip',
      'play.action.scratch': 'Start a scratch note',
      'play.action.sketch': 'Open sketchpad',
      'play.action.marks': 'Stamp / fold',
      'play.action.copy': 'Copy this line',
      'play.action.compare': 'Make a comparison',
      'play.action.resurface': 'Browse old papers',
      'play.action.tour': 'Start the tour',
      'play.action.postcard': 'Make a postcard',
      'play.copied': 'Copied. Paste it to the Agent in a chat.',
      'play.copyFailed': 'Could not copy; select the text and copy it by hand.',
      'play.arrange.p1': 'Move every paper about “launch” to the left, then draw a zone around them.',
      'play.arrange.p2': 'Put “Before” and “After” side by side so I can compare them.',
      'play.arrange.p3': 'Point out the most important paper on the desk for me.',
      'play.receipt.sampleTitle': 'Should we announce on Friday?',
      'play.receipt.samplePrompt': 'The copy and screenshots are ready; I’d like your call.',
      'play.receipt.optionA': 'Yes, announce Friday morning as planned',
      'play.receipt.optionB': 'Wait two more days for the final design pass',
      'play.receipt.acceptTitle': 'Sign off on the homepage revision',
      'play.receipt.acceptPrompt': 'The revision is on the desk now; take a look and accept it if it’s right.',
      'play.live.sampleTitle': 'Three things for today',
      'play.live.samplePrompt': 'Look at the notes on the desk and recent chats; pick the three most important things for today and explain each in a sentence.',
      'play.live.sampleBody': 'Three things for today\n\n· Freeze the launch copy\n· Reply to the two notes on the design\n· Go through the checklist before 3 pm\n\n(Hit Refresh and the Agent will rewrite this page from the latest desk.)',
      'play.zone.sampleTitle': 'Before launch',
      'play.placed.receipt': 'A receipt is on the desk — go take a look',
      'play.placed.acceptance': 'A sign-off slip is on the desk — go take a look',
      'play.placed.live': 'A live page is on the desk; hit Refresh to get its first version',
      'play.placed.zone': 'A zone is on the desk; drag papers in and they count as part of it',
      'play.placed.scratch': 'Scratch paper is ready — jot something down',

      'menu.aria': 'More actions for “{title}”',
      'menu.group.fold': 'Corner fold',
      'menu.group.stamp': 'Stamp',
      'menu.group.remind': 'Reminder',
      'menu.group.paper': 'This paper',
      'menu.corner.focus': 'Fold · Focus',
      'menu.corner.later': 'Fold · Later',
      'menu.stamp.agreed': 'Agreed',
      'menu.stamp.accepted': 'Accepted',
      'menu.stamp.void': 'Void',
      'menu.remind.set': 'Set a reminder…',
      'menu.remind.edit': 'Edit reminder…',
      'menu.remind.clear': 'Clear reminder',
      'menu.stack': 'Add to a stack…',
      'menu.clip': 'Clip a line…',
      'menu.compare': 'Compare with another…',
      'menu.stackRename': 'Rename stack…',
      'menu.stackOpen': 'Open stack',
      'menu.stackUntie': 'Unstack',

      'marks.stamp.agreed': 'Agreed',
      'marks.tag': 'Stamps & folds',
      'marks.stamp.accepted': 'Accepted',
      'marks.stamp.void': 'Void',
      'marks.corner.focus': 'Fold · Focus',
      'marks.corner.later': 'Fold · Later',
      'marks.dialog.title': 'Stamps & corner folds',
      'marks.dialog.hint': 'Give a paper a stamp or fold a corner so its state reads at a glance.',
      'marks.dialog.target': 'Which paper',
      'marks.dialog.stamp': 'Stamp',
      'marks.dialog.corner': 'Corner fold',
      'marks.dialog.none': 'No stamp',
      'marks.dialog.noneCorner': 'No fold',
      'marks.dialog.submit': 'Apply',
      'marks.dialog.saved': 'Paper marks updated',
      'marks.dialog.noPaper': 'No paper can be stamped yet. Put a note down first.',

      'reminder.defaultText': 'Take another look at this paper',
      'reminder.tag': 'Reminder',
      'reminder.chip': 'Reminder · {time}',
      'reminder.chipTitle': 'Reminder: {time} · {text}',
      'reminder.due': 'It’s time · {text}',
      'reminder.ack': 'Got it',
      'reminder.acked': 'Done — this reminder is cleared',
      'reminder.dueToast': '“{title}” is due',
      'reminder.dueToastMore': '“{title}” is due, and {n} more too',
      'reminder.dialog.title': 'Set a reminder',
      'reminder.dialog.hint': 'When it’s due, the paper lights up on the desk and reminds you once here.',
      'reminder.dialog.fixed': 'Set a reminder for “{title}”',
      'reminder.dialog.target': 'Which paper',
      'reminder.dialog.when': 'When',
      'reminder.dialog.text': 'What to say',
      'reminder.dialog.textPlaceholder': 'Take another look at this paper',
      'reminder.dialog.quick1h': 'In 1 hour',
      'reminder.dialog.quickTomorrow': 'Tomorrow 09:00',
      'reminder.dialog.quickFriday': 'Friday 18:00',
      'reminder.dialog.existing': 'This paper already has a reminder: {time}',
      'reminder.dialog.clear': 'Clear reminder',
      'reminder.dialog.submit': 'Set reminder',
      'reminder.dialog.needTime': 'Pick a time in the future',
      'reminder.dialog.noPaper': 'No paper to remind you about yet. Put a note down or let the Agent leave one.',
      'reminder.set': 'Set: you’ll be reminded {time}',
      'reminder.cleared': 'Reminder cleared',
      'reminder.clearFailed': 'Could not clear the reminder: {message}',

      'receipt.tag': 'Receipt',
      'receipt.kind.decision': 'Decision card',
      'receipt.kind.acceptance': 'Sign-off slip',
      'receipt.open.decision': 'Waiting for your call',
      'receipt.open.acceptance': 'Waiting for your sign-off',
      'receipt.openHint.decision': 'Pick one, or say it your own way; your reply goes back to the original chat.',
      'receipt.openHint.acceptance': 'Accept it if it looks right; or say what to change and ask for another pass.',
      'receipt.seal.chosen': 'Decided',
      'receipt.seal.accepted': 'Accepted',
      'receipt.seal.rework': 'Needs changes',
      'receipt.custom': 'None of these — say it my way',
      'receipt.customHide': 'Never mind',
      'receipt.customPlaceholder': 'Share what you think…',
      'receipt.customSubmit': 'Send this answer',
      'receipt.chooseAria': 'Choose this option: {label}',
      'receipt.accept': 'Accept',
      'receipt.rework': 'Needs changes',
      'receipt.reworkPlaceholder': 'What should change?',
      'receipt.reworkSubmit': 'Ask for another pass',
      'receipt.picked': 'You chose: {label}',
      'receipt.yourWords': 'In your words: {text}',
      'receipt.reworkFeedback': 'Changes requested: {text}',
      'receipt.withSession': 'Replied to the original chat',
      'receipt.recorded': 'Recorded on this desk',
      'receipt.needCustom': 'Write a line first',
      'receipt.needRework': 'Say what should change first',
      'receipt.sentToast': 'Receipt recorded; your reply went back to the chat',
      'receipt.recordedToast': 'Receipt recorded on the desk',
      'receipt.failedToast': 'Could not record the receipt: {message}',
      'receipt.demo': 'Example',
      'receipt.busy': 'Recording…',

      'live.tag': 'Live page',
      'live.empty': 'This page is blank. Hit Refresh and the Agent will write a fresh take from the desk.',
      'live.refresh': 'Refresh',
      'live.refreshing': 'Updating…',
      'live.refreshSent': 'Asked the Agent to refresh this page; it will appear here once written',
      'live.refreshFailed': 'Could not ask for a refresh: {message}',
      'live.updated': 'Last updated · {time}',
      'live.history': 'Old versions ({n})',
      'live.historyAt': 'Version from {time}',
      'live.reqLabel': 'Refresh brief: {prompt}',
      'live.pendingHint': 'Refresh requested; waiting for the Agent to write back…',

      'clip.tag': 'Clip',
      'clip.dialog.title': 'Clip a line onto the desk',
      'clip.dialog.editTitle': 'Edit a clip',
      'clip.dialog.quote': 'The passage to clip',
      'clip.dialog.quotePlaceholder': 'Paste or write a passage worth keeping on the desk…',
      'clip.dialog.count': '{n} / 1200',
      'clip.dialog.source': 'Where it’s from (optional)',
      'clip.dialog.sourcePlaceholder': 'e.g. Launch checklist, or a chat',
      'clip.dialog.session': 'Link a chat (optional)',
      'clip.dialog.sessionNone': 'No linked chat',
      'clip.dialog.sessionMissing': 'Original chat (no longer on the desk)',
      'clip.dialog.hint': 'A clip keeps just this passage and its source; the original stays untouched.',
      'clip.dialog.submit': 'Clip to the desk',
      'clip.dialog.empty': 'Write a passage to clip first',
      'clip.created': 'Clipped onto the desk',
      'clip.from': 'From · “{label}”',
      'clip.fromLink': 'From · {label}',
      'clip.unknownSource': 'Source not noted',
      'clip.edit': 'Edit text',
      'clip.editSave': 'Save',
      'clip.editCancel': 'Cancel',
      'clip.editEmpty': 'A clip cannot be empty',
      'clip.editSaved': 'Clip text updated',
      'clip.sourceGone': 'Original chat is no longer on the desk',
      'clip.sourceNoteHint': 'Click to find the original paper',
      'clip.sourceSessionHint': 'Click to open the original chat',
      'clip.selectionButton': 'Clip to desk',
      'clip.selectionTooLong': 'That passage is too long (1200 characters max); select a little less',
      'clip.sourceKind.session': 'From a chat',
      'clip.sourceKind.note': 'From a paper',
      'clip.sourceKind.link': 'From a link',
      'clip.sourceKind.manual': 'Manual source',

      'compare.tag': 'Compare',
      'compare.before': 'Before',
      'compare.after': 'After',
      'compare.defaultTitle': 'Before / After',
      'compare.openHint': 'Read two versions side by side.',
      'compare.imageHint': 'Drag the divider to compare before and after.',
      'compare.sliderAria': 'Compare before and after; showing {n}% before',
      'compare.missingBefore': 'Before image is not on the desk',
      'compare.missingAfter': 'After image is not on the desk',
      'compare.missingBoth': 'Neither comparison image is on the desk',
      'compare.imageName.before': 'Before image: {name}',
      'compare.imageName.after': 'After image: {name}',
      'compare.dialog.title': 'Make a before / after',
      'compare.dialog.tab.text': 'Text',
      'compare.dialog.tab.image': 'Images',
      'compare.dialog.titleField': 'Title (optional)',
      'compare.dialog.titlePlaceholder': 'e.g. Homepage before and after',
      'compare.dialog.beforeLabel': 'Left label',
      'compare.dialog.beforeLabelPlaceholder': 'Before',
      'compare.dialog.afterLabel': 'Right label',
      'compare.dialog.afterLabelPlaceholder': 'After',
      'compare.dialog.before': 'Before text',
      'compare.dialog.after': 'After text',
      'compare.dialog.beforePlaceholder': 'The earlier wording…',
      'compare.dialog.afterPlaceholder': 'The revised wording…',
      'compare.dialog.beforeImage': 'Before image',
      'compare.dialog.afterImage': 'After image',
      'compare.dialog.pickImage': 'Pick an image',
      'compare.dialog.needImages': 'An image comparison needs two pictures on the desk. Put two up with “Image” in the dock first.',
      'compare.dialog.needPick': 'Pick one image for before and one for after',
      'compare.dialog.sameImage': 'Pick two different images for before and after',
      'compare.dialog.needText': 'Write a little for both before and after',
      'compare.dialog.textHint': 'Two columns on one paper: before on the left, after on the right.',
      'compare.dialog.imageHint': 'Once on the desk, drag the middle divider to compare the two images.',
      'compare.dialog.submit': 'Make the comparison',
      'compare.created': 'Comparison placed on the desk',

      'stack.tag': 'Stack',
      'stack.defaultTitle': 'Stack',
      'stack.count': '{n} papers',
      'stack.moreMembers': '{n} more',
      'stack.open': 'Open',
      'stack.untie': 'Untie',
      'stack.openSheetAria': 'Open the stack “{title}”',
      'stack.delete': 'Remove this stack; its papers stay on the desk',
      'stack.deleteAria': 'Remove “{title}”; its papers return to the desk',
      'stack.sheet.sub': '{n} papers in this stack; drag the stack into a chat to cite all of them.',
      'stack.sheet.empty': 'This stack is empty.',
      'stack.sheet.close': 'Close',
      'stack.sheet.untie': 'Untie this stack',
      'stack.sheet.memberHint': 'Click one to find it on the desk',
      'stack.dialog.title': 'Make a stack',
      'stack.dialog.hint': 'Clip a few papers together so the desk stays calm; open the stack whenever you need them.',
      'stack.dialog.name': 'Stack name',
      'stack.dialog.namePlaceholder': 'Stack',
      'stack.dialog.pick': 'Pick papers ({n} selected)',
      'stack.dialog.empty': 'No papers are free to stack right now.',
      'stack.dialog.needOne': 'Pick at least one paper',
      'stack.dialog.submit': 'Make a stack ({n})',
      'stack.created': 'Clipped {n} papers into a stack',
      'stack.createdOne': 'Clipped one paper into a stack',
      'stack.untied': 'Untied “{title}”; its papers are back on the desk',
      'stack.quoted': 'Cited all {n} papers from the stack in the chat',
      'stack.quoteEmpty': 'This stack is empty; nothing to cite',
      'stack.renameAria': 'Rename this stack',
      'stack.renamePlaceholder': 'Stack name',
      'stack.selected': 'Selected',
      'stack.unselected': 'Not selected',

      'zone.tag': 'Zone',
      'zone.defaultTitle': 'New zone',
      'zone.count': '{n} papers',
      'zone.renameAria': 'Rename zone',
      'zone.delete': 'Remove this zone (papers inside stay)',
      'zone.deleteAria': 'Remove the zone “{title}” (papers inside stay)',
      'zone.resizeAria': 'Drag the bottom-right corner to resize the zone',
      'zone.created': 'Zone placed; drag papers in and they count as part of it',
      'zone.emptyHint': 'Drag papers into this area to group them here',

      'file.tag': 'File',
      'file.untitled': 'Untitled file',
      'file.missing': 'File is gone',
      'file.missingHint': 'This file can no longer be found in the workspace; it may have been moved or deleted.',
      'file.noPreview': 'No text to preview',
      'file.reveal': 'Reveal in Finder',
      'file.openHint': 'Double-click to open this file',
      'file.revealFailed': 'Could not open this file: {message}',
      'file.dialog.title': 'Put a file on the desk',
      'file.dialog.hint': 'Pick a file from this workspace; it only adds a card and never changes the file.',
      'file.dialog.search': 'Find a file…',
      'file.dialog.searchAria': 'Search workspace files',
      'file.dialog.loading': 'Looking through the workspace files…',
      'file.dialog.empty': 'This workspace has no files that can go on the desk yet.',
      'file.dialog.noMatch': 'No matching files.',
      'file.dialog.error': 'Could not read the file list: {message}',
      'file.dialog.retry': 'Try again',
      'file.dialog.count': '{n} files',
      'file.added': '“{name}” is on the desk',
      'file.addFailed': 'Could not place the file card: {message}',
      'file.modified': 'Edited {time}',

      'scratch.tag': 'Scratch · not kept',
      'scratch.keep': 'Keep this one',
      'scratch.keepHint': 'Turn this scratch note into a regular note on the desk',
      'scratch.discard': 'Crumple it',
      'scratch.discardHint': 'Crumple this scratch note; it will not stay on the desk',
      'scratch.kept': 'Kept — this scratch note is now a regular note',
      'scratch.placeholder': 'Jot something down; scratch notes won’t survive to next time…',
      'scratch.aria': 'Scratch note',
      'sketch.title': 'Sketch a note',
      'sketch.tag': 'Sketchpad',
      'sketch.hint': 'Doodle a little; it lands on the desk as a picture you can drag into a chat or show the Agent.',
      'sketch.paperAria': 'Drawing area',
      'sketch.color': 'Ink color',
      'sketch.color.ink': 'Ink blue',
      'sketch.color.graphite': 'Graphite',
      'sketch.color.amber': 'Amber',
      'sketch.size': 'Brush size',
      'sketch.size.thin': 'Thin',
      'sketch.size.medium': 'Medium',
      'sketch.size.thick': 'Thick',
      'sketch.undo': 'Undo stroke',
      'sketch.clear': 'Clear',
      'sketch.save': 'Put it on the desk',
      'sketch.saving': 'Placing…',
      'sketch.empty': 'Nothing drawn yet — sketch a couple of strokes first.',
      'sketch.name': 'Sketch · {time}',
      'sketch.saved': 'Sketch is on the desk; drag it into a chat or let the Agent take a look',
      'sketch.failed': 'Could not place the sketch: {message}',
      'sketch.close': 'Close sketchpad',

      'tour.start': 'Start the tour',
      'tour.empty': 'No papers to tour yet. Put a note down or let the Agent write something.',
      'tour.step': '{index} / {total}',
      'tour.prev': 'Previous',
      'tour.next': 'Next',
      'tour.done': 'Done',
      'tour.close': 'End tour',
      'tour.hint': '← → to browse · Esc to end',
      'tour.cardAria': 'Desk tour: paper {index} of {total}',
      'tour.summaryEmpty': 'Nothing written on this paper yet.',
      'tour.meta.live': 'Last updated · {time}',
      'tour.meta.receipt': 'Receipt · {status}',
      'tour.meta.clip': 'Clip · from “{source}”',
      'tour.meta.compare': 'Comparison · {mode}',
      'tour.meta.compareText': 'Text',
      'tour.meta.compareImage': 'Images',
      'tour.meta.file': 'File card · {path}',
      'postcard.title': 'Make a postcard',
      'postcard.tag': 'Postcard',
      'postcard.brand': 'DSH-on-my-desk',
      'postcard.hint': 'Print the three latest things this desk kept onto a 1024×640 postcard you can download.',
      'postcard.heading': 'Lately on this desk',
      'postcard.footer': 'DSH-on-my-desk · {n} papers · {m} memories',
      'postcard.download': 'Download PNG',
      'postcard.filename': 'desk-postcard-{name}.png',
      'postcard.previewAria': 'Postcard preview',
      'postcard.empty': 'No papers on the desk yet; put one down and come back.',
      'postcard.failed': 'Could not draw the postcard: {message}',
      'postcard.tagline': 'traces of work on a small desk',
      'postcard.date': '{month} {day}, {year}',

      'resurface.title': 'Resurface · Draw one',
      'resurface.tag': 'Resurface',
      'resurface.tab.old': 'Old papers',
      'resurface.tab.draw': 'Draw one',
      'resurface.hint.old': 'Bring up one tucked-away paper or shared memory.',
      'resurface.hint.draw': 'Draw a paper at random from the desk and see what turns up.',
      'resurface.oldEmpty': 'Nothing tucked away and no shared memories yet.',
      'resurface.drawEmpty': 'No papers on the desk to draw from yet.',
      'resurface.noteTag': 'Tucked away',
      'resurface.memoryTag': 'Shared memory',
      'resurface.noteDate': 'Tucked away {date}',
      'resurface.memoryDate': 'Remembered {date}',
      'resurface.restore': 'Put it back',
      'resurface.another': 'Another one',
      'resurface.redraw': 'Draw again',
      'resurface.pick': 'That’s the one',
      'resurface.close': 'Close',
      'resurface.restored': '“{title}” is back on the desk',
      'resurface.moreLeft': '{n} more waiting',
      'resurface.summaryEmpty': '(no more text to read)',
      'resurface.dateUnknown': 'Date unknown',

      'paper.tag.receipt': 'Receipt',
      'paper.tag.live': 'Live page',
      'paper.tag.clip': 'Clip',
      'paper.tag.compare': 'Compare',
      'paper.tag.file': 'File',
      'paper.tag.link': 'Link',
      'paper.tag.app': 'App',
      'paper.tag.image': 'Image',
      'paper.tag.zone': 'Zone',
      'paper.tag.stack': 'Stack',
    }

    let localeService = null
    let translate = (key, params) => fallbackTranslate(key, params)
    // The desk that last received a pointer or focus: a paste event on the
    // page body belongs to that desk when both the full desk and the
    // right-sidebar copy are mounted at once.
    let deskPasteScope = null

    function fill(template, params) {
      if (params == null) return template
      return template.replace(/\{(\w+)\}/g, (match, name) => (
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
      ))
    }

    function isChinese() {
      const language = typeof navigator === 'undefined' ? '' : String(navigator.language || '')
      return language.toLowerCase().startsWith('zh')
    }

    function fallbackTranslate(key, params) {
      const dict = isChinese() ? ZH : EN
      return fill(dict[key] ?? EN[key] ?? key, params)
    }

    function tt(key, params) { return translate(key, params) }

    function useLocaleRevision() {
      const [revision, setRevision] = useState(0)
      useEffect(() => {
        if (localeService === null || typeof localeService.subscribe !== 'function') return undefined
        let active = true
        const dispose = localeService.subscribe(() => { if (active) setRevision(value => value + 1) })
        return () => {
          active = false
          if (typeof dispose === 'function') dispose()
        }
      }, [])
      return revision
    }

    // ------------------------------------------------------------- 小工具

    const CHAT_WIN_W = 448
    const CHAT_WIN_MIN = 320
    const CHAT_WIN_MAX = 600
    const CHAT_DOCK_GAP = 40
    const CHAT_DOCK_MIN_LEFT = 420
    const COLORS = ['#fff0b8', '#def3e7', '#d7ecff', '#ffe4de', '#fffef8']
    const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
    const MAX_IMAGE_BYTES = 8 * 1024 * 1024
    const OBJECT_KINDS = ['note', 'link', 'app', 'image', 'file', 'zone', 'stack']
    const NOTE_ROLES = ['note', 'outcome', 'doc', 'checklist', 'receipt', 'live', 'clip', 'compare']
    const PLAY_PAPER_ROLES = ['receipt', 'live', 'clip', 'compare']
    const STAMP_IDS = ['agreed', 'accepted', 'void']
    const CORNER_IDS = ['focus', 'later']
    const LIVE_CADENCES = ['manual', 'daily', 'weekly']
    const RECEIPT_KINDS = ['decision', 'acceptance']
    const RECEIPT_STATUSES = ['open', 'chosen', 'accepted', 'rework']
    const REMINDER_SEEN_KEY = 'on-my-desk:reminder-seen:v1'
    const WEEKDAY_NAMES_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const WEEKDAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const TASK_PAPER_WIDTH = 292
    const SESSION_RAIL_W = 264
    const MEMORY_FIRST_PAGE = 6
    const ASSIST_RAIL_W = 360
    const ASSIST_PIN_MIN = 1500
    const ASSIST_RECENT_PAGE = 4
    const ASSIST_HANDOFF_PAGE = 2
    const ASSIST_OPEN_KEY = 'on-my-desk:assistant-open:v1'
    const TASK_ORDER = { running: 0, waiting: 1, failed: 2, interrupted: 3, done: 4 }
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
    const objectKind = (object) => (object && OBJECT_KINDS.includes(object.kind) ? object.kind : 'note')

    /** Keep enough left-hand room for the scene and dock when the chat is docked right. */
    function maxChatWidth(box) {
      const width = Math.max(0, Number(box && box.w) || 0)
      return Math.max(CHAT_WIN_MIN, Math.min(CHAT_WIN_MAX, width - CHAT_DOCK_MIN_LEFT))
    }

    /** CJK/full-width glyphs take roughly two Latin positions. */
    function visualUnits(value) {
      let units = 0
      for (const char of String(value ?? '')) units += char.codePointAt(0) > 0x2e7f ? 2 : 1
      return units
    }

    /**
     * A conversation starts at the calm 448px width and opens sideways for a
     * long title or a stack of attached references. Long bodies are measured
     * separately after a turn finishes; this baseline never reads DSH DOM.
     */
    function preferredChatWidth(title, refLabels = []) {
      const titleUnits = visualUnits(String(title ?? '').trim())
      let width = CHAT_WIN_W
      if (titleUnits > 24) width += Math.min(80, (titleUnits - 24) * 3)
      const refUnits = refLabels.reduce((count, label) => count + visualUnits(label) + 3, 0)
      if (refUnits > 36) width += Math.min(48, Math.ceil((refUnits - 36) * 0.8))
      return Math.round(clamp(width, CHAT_WIN_W, CHAT_WIN_MAX))
    }

    /** After a turn settles, a long visible answer may ask for a wider page. */
    function preferredChatContentWidth(textLength, hasWideContent = false) {
      let width = CHAT_WIN_W
      if (textLength >= 700) width = 480
      if (textLength >= 1600) width = 520
      if (textLength >= 3200) width = 560
      if (textLength >= 6000) width = 600
      if (hasWideContent) width = Math.max(width, 540)
      return width
    }

    /** A Session is the user-facing unit; its internal tasks only feed the status. */
    function sessionStatusFor(running, blank, taskStatuses = []) {
      if (blank) return 'new'
      if (running) return 'running'
      if (taskStatuses.includes('waiting')) return 'waiting'
      if (taskStatuses.some((status) => status === 'failed' || status === 'interrupted')) return 'stalled'
      if (taskStatuses.length > 0) return 'done'
      return 'idle'
    }

    /** DSH's StateDot vocabulary for the visible Session indicator. */
    function sessionIndicatorFor(nativeStatus, running, taskStatuses = []) {
      const nativeRunning = nativeStatus && typeof nativeStatus.running === 'boolean'
        ? nativeStatus.running : Boolean(running)
      if (nativeStatus && nativeStatus.pendingInteraction) return 'warning'
      if (nativeRunning) return 'ongoing'
      if (nativeStatus && nativeStatus.completionUnread) {
        return nativeStatus.completionFailed ? 'error' : 'done'
      }
      if (taskStatuses.includes('waiting')) return 'warning'
      if (taskStatuses.some((status) => status === 'failed' || status === 'interrupted')) return 'error'
      // A finished desk task is content, not a permanent unread badge. Like
      // DSH's own Session rows, the green completion dot is driven only by
      // DSH's reading record and turns back to idle once the Session is read.
      return 'idle'
    }

    /**
     * One visible, user-level tone per Session card. DSH's native activity
     * stays primary; the desk's own task state explains quiet Sessions. A
     * finished task reads as done after its green unread reminder is cleared,
     * and a truly idle Session has no status row.
     */
    function sessionToneFor(indicator, status) {
      if (indicator === 'warning') return 'waiting'
      if (indicator === 'error') return 'stalled'
      if (indicator === 'ongoing') return 'running'
      if (indicator === 'done') return 'unread'
      if (status === 'running') return 'running'
      if (status === 'waiting') return 'waiting'
      if (status === 'stalled') return 'stalled'
      if (status === 'done') return 'done'
      return 'idle'
    }

    /**
     * Mark a Session read through DSH's own reading record. A desk-opened
     * conversation does not count as DSH's main view, so opening a card here
     * has to acknowledge the read explicitly; a missing or not-yet-ready
     * reading state is harmless (the native reading UI still owns it).
     */
    async function acknowledgeSessionRead(sessionStatus, sessionId) {
      if (!sessionId || !sessionStatus || typeof sessionStatus.mark !== 'function') return false
      try {
        await sessionStatus.mark(sessionId, false)
        return true
      } catch {
        return false
      }
    }

    function sessionTimeLabel(epoch) {
      const value = Number(epoch)
      if (!Number.isFinite(value) || value <= 0) return ''
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      const now = new Date()
      if (date.toDateString() === now.toDateString()) {
        return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      }
      return `${date.getMonth() + 1}月${date.getDate()}日`
    }

    /** A session-context tab belongs to the workspace that owns the session. */
    function workspaceIdForSession(items, sessionId) {
      if (!Array.isArray(items) || typeof sessionId !== 'string' || sessionId === '') return null
      const item = items.find((entry) => Array.isArray(entry.sessionIds) && entry.sessionIds.includes(sessionId))
      return item ? item.workspaceId : null
    }

    /** DSH's archive set is authoritative for every desk-facing membership list. */
    function withoutArchivedSessions(sessionIds, archivedSessionIds) {
      if (!Array.isArray(sessionIds)) return []
      const archived = new Set(Array.isArray(archivedSessionIds) ? archivedSessionIds : [])
      return sessionIds.filter((sessionId) => !archived.has(sessionId))
    }

    /** Entering the desk folds DSH's own session sidebar once, not on every render. */
    function shouldFoldNativeSidebar(previousPanelId, nextPanelId, nativeCollapsed) {
      return nextPanelId === PANEL_ID && previousPanelId !== PANEL_ID && !nativeCollapsed
    }

    /** The frame publishes its sidebar state for integrations (data-sidebar-collapsed). */
    function nativeSidebarCollapsed() {
      if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return true
      return Boolean(document.querySelector('[data-sidebar-collapsed]'))
    }

    /**
     * Watch the layout's selected main panel. On entering the desk, fold an
     * open native session sidebar once; a sidebar the user reopens while on
     * the desk stays theirs. While an archive started here is in flight, keep
     * the desk selected if DSH's archived-current-session policy clears it.
     */
    function watchDeskEntry(layout, isNativeSidebarCollapsed, isNarrowDrawer) {
      const inert = { dispose() {}, holdForArchive(operation) { return operation() } }
      if (!layout || !layout.panelInfo
        || typeof layout.panelInfo.getSnapshot !== 'function'
        || typeof layout.panelInfo.subscribe !== 'function') return inert
      const readPanel = () => {
        try {
          const info = layout.panelInfo.getSnapshot()
          return info && info.activePanelId ? info.activePanelId : null
        } catch { return null }
      }
      let previous = null
      let holding = 0
      let stopped = false
      const sync = () => {
        if (stopped) return
        const next = readPanel()
        if (holding > 0 && previous === PANEL_ID && next === null) {
          try { layout.selectPanel(PANEL_ID) } catch {}
          previous = readPanel()
          return
        }
        const collapsed = Boolean(isNativeSidebarCollapsed && isNativeSidebarCollapsed())
        // Below DSH's drawer breakpoint, selectPanel() itself just collapsed
        // the sidebar. The DOM has not repainted yet, so toggling here would
        // reopen the drawer instead of folding it.
        const narrow = Boolean(typeof isNarrowDrawer === 'function'
          ? isNarrowDrawer()
          : typeof window !== 'undefined' && Number(window.innerWidth) > 0 && Number(window.innerWidth) < 768)
        const fold = !narrow && shouldFoldNativeSidebar(previous, next, collapsed)
        // Commit the entered panel before toggling: the layout store notifies
        // this same listener synchronously, and the DOM flag has not repainted.
        // Without this, the nested notification would fold, unfold and fold
        // forever.
        previous = next
        if (fold) {
          try { layout.toggleSidebar() } catch {}
        }
      }
      let off
      try { off = layout.panelInfo.subscribe(sync) } catch { return inert }
      sync()
      return {
        dispose() {
          stopped = true
          if (typeof off === 'function') { try { off() } catch {} }
        },
        holdForArchive(operation) {
          holding += 1
          let result
          try { result = operation() } catch (error) { holding -= 1; throw error }
          if (result && typeof result.then === 'function') {
            return result.then(
              (value) => { holding -= 1; return value },
              (error) => { holding -= 1; throw error },
            )
          }
          holding -= 1
          return result
        },
      }
    }

    /** DSH refuses a plain archive while a Session still reports running work. */
    function isSessionActiveArchiveError(error) {
      return Boolean(error && error.name === 'WorkspaceArchiveError'
        && error.rpcError && error.rpcError.code === 'workspace/session-active')
    }

    // ---------------------------------------------------------- 无限画布视口
    // 物件坐标是场景坐标，不再受 1120×760 的原点画布限制；用户手动缩放/平移后，
    // 视口只记「舞台中心对应的场景点 + 缩放倍率」，窗口或对话窗口变化时不会跳走。
    const MIN_ZOOM = 0.1
    const MAX_ZOOM = 4
    const ZOOM_STOPS = [0.1, 0.15, 0.2, 0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 2.5, 3, 4]
    const SCENE_LIMIT = 100000
    // v2 accompanies the workbench layout: old manual viewports were framed
    // around the pre-migration paper positions, so they are dropped once.
    const VIEW_STORE_KEY = 'on-my-desk:view:v2'
    // Trackpad pinch matches desktop Desvis: Chromium reports a pinch as
    // Ctrl+wheel with deltaY = -100·ln(scale), so exp(-deltaY * 0.01) follows
    // the fingers 1:1. Figma is a little quicker (about 0.0139 per delta).
    // The delta limit keeps one oversized event (for example a mouse-wheel
    // notch) from jumping across the whole 10%–400% range at once.
    const WHEEL_ZOOM_RATE = 0.01
    const WHEEL_ZOOM_DELTA_LIMIT = 80
    const clampZoom = (value) => clamp(Number.isFinite(value) ? value : 1, MIN_ZOOM, MAX_ZOOM)

    /** Next meaningful zoom stop in a direction; the buttons never crawl by tiny steps. */
    function nextZoomStop(current, direction) {
      if (direction > 0) {
        for (const stop of ZOOM_STOPS) if (stop > current * 1.1) return stop
        return MAX_ZOOM
      }
      for (let i = ZOOM_STOPS.length - 1; i >= 0; i -= 1) if (ZOOM_STOPS[i] <= current / 1.1) return ZOOM_STOPS[i]
      return MIN_ZOOM
    }

    /** A manual viewport keeps a scene point at the stage centre. */
    function manualView(center, box) {
      const k = clampZoom(center.k)
      return { scale: k, offsetX: box.w / 2 - center.cx * k, offsetY: box.h / 2 - center.cy * k }
    }

    /** Zoom around a stage point, keeping the scene point under it exactly where it is. */
    function zoomAtPoint(view, box, nextScale, px, py) {
      const k = clampZoom(nextScale)
      const sx = (px - view.offsetX) / view.scale
      const sy = (py - view.offsetY) / view.scale
      return { cx: sx + (box.w / 2 - px) / k, cy: sy + (box.h / 2 - py) / k, k }
    }

    /** Scale after one wheel/pinch event; incremental ticks multiply into the full gesture. */
    function zoomAfterWheel(scale, deltaY) {
      const delta = clamp(Number.isFinite(deltaY) ? deltaY : 0, -WHEEL_ZOOM_DELTA_LIMIT, WHEEL_ZOOM_DELTA_LIMIT)
      return clampZoom(scale * Math.exp(-delta * WHEEL_ZOOM_RATE))
    }

    /**
     * A 100% reset from fit mode should land on real content, not the empty
     * middle between two far-apart clusters. Pick the object centre nearest
     * the median centre, which is robust when one object is far away.
     */
    function pickContentAnchor(centers) {
      if (!Array.isArray(centers) || centers.length === 0) return null
      const xs = centers.map((center) => center.x).sort((a, b) => a - b)
      const ys = centers.map((center) => center.y).sort((a, b) => a - b)
      const mx = xs[Math.floor(xs.length / 2)]
      const my = ys[Math.floor(ys.length / 2)]
      let best = centers[0]
      let bestD = Infinity
      for (const center of centers) {
        const dx = center.x - mx
        const dy = center.y - my
        const d = dx * dx + dy * dy
        if (d < bestD) { bestD = d; best = center }
      }
      return { x: best.x, y: best.y }
    }

    function readStoredViews() {
      try {
        const raw = JSON.parse(window.localStorage.getItem(VIEW_STORE_KEY) || '{}')
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
        const views = {}
        for (const [deskId, value] of Object.entries(raw)) {
          if (!value || typeof value !== 'object') continue
          if (!Number.isFinite(value.cx) || !Number.isFinite(value.cy) || !Number.isFinite(value.k)) continue
          views[deskId] = {
            cx: clamp(value.cx, -SCENE_LIMIT, SCENE_LIMIT),
            cy: clamp(value.cy, -SCENE_LIMIT, SCENE_LIMIT),
            k: clampZoom(value.k),
          }
        }
        return views
      } catch { return {} }
    }

    /** null means this device has never chosen; a wide main view opens once. */
    function readAssistantPref() {
      try {
        const raw = window.localStorage.getItem(ASSIST_OPEN_KEY)
        if (raw === '1') return true
        if (raw === '0') return false
        return null
      } catch { return null }
    }

    /** Mirrors lib/store.js taskPaperHeight so fitDesk and drag bounds know a paper's footprint. */
    function taskPaperHeight(task) {
      const title = String(task?.title ?? '')
      let h = 2 + 36 + 1 + 13
      h += Math.max(23, Math.ceil(title.length / 12) * 23) + 5
      h += 26
      const steps = Array.isArray(task?.steps) ? task.steps : []
      h += steps.length * 25 + (steps.length > 0 ? 2 : 0)
      if (task?.status === 'waiting' && task.waitingQuestion) {
        h += 8 + 8 + 9 + 15.5 + 2 + Math.min(3, Math.ceil(task.waitingQuestion.length / 17)) * 19.4
      }
      if (task?.status === 'done' && task.summary) h += 8 + Math.min(3, Math.ceil(task.summary.length / 21)) * 20
      if (task?.status === 'failed' && task.error) h += 8 + Math.min(3, Math.ceil(task.error.length / 21)) * 20
      if (task?.deliverableNoteId) h += 40
      h += 41
      return Math.round(clamp(h, 150, 480))
    }

    function taskPaperVisible(task, desk) {
      if (!task || task.paperHidden) return false
      if (task.status !== 'done') return true
      return Boolean(task.deliverableNoteId && desk && (desk.notes ?? []).some((note) => note.id === task.deliverableNoteId && objectKind(note) === 'note'))
    }

    function effectiveTaskStatus(task, running) {
      // `waiting` stays waiting until the Agent marks a step active (even if the
      // session is running again after the user answered); only an unfinished
      // running task turns into "interrupted" when its session is no longer running.
      if (task.status === 'running') return running ? 'running' : 'interrupted'
      return task.status
    }

    function linkHostname(value) {
      try { return new URL(value).hostname.replace(/^www\./, '') } catch { return '' }
    }

    /** Mirrors the Host's URL rule so the dialog can point at a typo before sending. */
    function cleanLinkUrlInput(value) {
      if (typeof value !== 'string') return null
      let text = value.trim()
      if (text === '' || text.length > 2000) return null
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(text)) text = `https://${text}`
      try {
        const parsed = new URL(text)
        if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) return null
        return parsed.href
      } catch { return null }
    }

    // The desk's home area in scene coordinates. Fitting this (rather than an
    // arbitrary rectangle) keeps an empty desk at a comfortable size. The top
    // gutter leaves room for the floating zoom control.
    const DESK_FRAME = { x: 30, y: 70, w: 720, h: 680 }
    const VIEW_TOP = 56
    const VIEW_BOTTOM = 78

    function fitDesk(box, notes, showChat, extras = [], chatWidth = CHAT_WIN_W, bottomInset = VIEW_BOTTOM) {
      const reserved = showChat ? clamp(Number(chatWidth) || CHAT_WIN_W, CHAT_WIN_MIN, CHAT_WIN_MAX) + CHAT_DOCK_GAP : 0
      const availW = Math.max(320, box.w - reserved)
      let minX = DESK_FRAME.x
      let minY = DESK_FRAME.y
      let maxX = DESK_FRAME.x + DESK_FRAME.w
      let maxY = DESK_FRAME.y + DESK_FRAME.h
      for (const n of notes) {
        minX = Math.min(minX, n.x)
        minY = Math.min(minY, n.y)
        maxX = Math.max(maxX, n.x + n.w)
        maxY = Math.max(maxY, n.y + n.h)
      }
      for (const rect of extras) {
        minX = Math.min(minX, rect.x)
        minY = Math.min(minY, rect.y)
        maxX = Math.max(maxX, rect.x + rect.w)
        maxY = Math.max(maxY, rect.y + rect.h)
      }
      const w = Math.max(120, maxX - minX)
      const h = Math.max(120, maxY - minY)
      const top = VIEW_TOP
      const bottom = bottomInset
      const availH = Math.max(180, box.h - top - bottom)
      const rawScale = Math.min((availW - 48) / w, availH / h)
      const scale = Math.max(MIN_ZOOM, Math.min(1.04, rawScale))
      const offsetX = (availW - w * scale) / 2 - minX * scale
      const offsetY = top + (availH - h * scale) / 2 - minY * scale
      return { scale, offsetX, offsetY, availW, clipped: rawScale < MIN_ZOOM - 1e-9 }
    }

    async function api(path, init) {
      const response = await fetch(API_BASE + '/' + path, init)
      let data = null
      try { data = await response.json() } catch {}
      if (!response.ok || data === null || data.ok !== true) {
        throw new Error((data && data.error) || ('HTTP ' + response.status))
      }
      return data
    }

    /** Read a local image in the browser so it can be sent to the Host once. */
    async function readImageFile(file) {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('read failed'))
        reader.onload = () => resolve(String(reader.result || ''))
        reader.readAsDataURL(file)
      })
      const dimensions = await new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file)
        const image = new window.Image()
        image.onload = () => {
          URL.revokeObjectURL(objectUrl)
          resolve({ width: image.naturalWidth, height: image.naturalHeight })
        }
        image.onerror = () => {
          URL.revokeObjectURL(objectUrl)
          reject(new Error('decode failed'))
        }
        image.src = objectUrl
      })
      return { dataUrl, ...dimensions }
    }

    // ------------------------------------------------------------- 图标

    // The desktop Desvis app's current default product icon (classic black cat
    // on a cloud, 47.png). Fetch the real icon.png from the Host API as a blob
    // and show an object URL, the same reliable path the desk's image cards use.
    const BRAND_ICON_URL = API_BASE + '/brand-icon'
    let brandIconObjectUrl = null
    let brandIconRequest = null

    function useBrandIconUrl() {
      const [src, setSrc] = useState(brandIconObjectUrl)
      useEffect(() => {
        if (brandIconObjectUrl) {
          setSrc(brandIconObjectUrl)
          return undefined
        }
        let live = true
        if (brandIconRequest === null) {
          brandIconRequest = fetch(BRAND_ICON_URL, { cache: 'force-cache' })
            .then((response) => {
              if (!response.ok) throw new Error(`HTTP ${response.status}`)
              return response.blob()
            })
            .then((blob) => {
              brandIconObjectUrl = URL.createObjectURL(blob)
              return brandIconObjectUrl
            })
            .catch(() => {
              brandIconRequest = null
              return null
            })
        }
        brandIconRequest.then((value) => {
          if (live && value) setSrc(value)
        })
        return () => { live = false }
      }, [])
      return src
    }

    function PanelIcon(props) {
      const size = Number(props.size) || 20
      const src = useBrandIconUrl()
      const [failed, setFailed] = useState(false)
      if (!src || failed) return h(DeskIcon, { size })
      return h('img', {
        src, width: size, height: size, alt: '', draggable: false,
        'aria-hidden': true,
        onError: () => setFailed(true),
        style: { display: 'block', flex: 'none', borderRadius: '23%' },
      })
    }

    function BrandMark({ size = 36 }) {
      const src = useBrandIconUrl()
      if (!src) return h('span', {
        className: 'omd-mark', 'aria-hidden': true,
        style: { width: size, height: size },
      })
      return h('img', {
        src, width: size, height: size, alt: '', draggable: false,
        'aria-hidden': true, className: 'omd-mark',
      })
    }

    /** One four-point spark, with a smaller echo: the same light as the brand tile. */
    function SparkIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'currentColor', 'aria-hidden': true,
      },
        h('path', { d: 'M12 2.2c.84 5.4 3.58 8.14 8.9 8.98v.84c-5.32.84-8.06 3.58-8.9 8.98-.84-5.4-3.58-8.14-8.9-8.98v-.84c5.32-.84 8.06-3.58 8.9-8.98Z' }),
        h('path', { d: 'M19.25 3.1c.24 1.42.86 2.04 2.28 2.28-1.42.24-2.04.86-2.28 2.28-.24-1.42-.86-2.04-2.28-2.28 1.42-.24 2.04-.86 2.28-2.28Z', opacity: '.82' }),
      )
    }

    function NoteIcon({ size = 17 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M5 3.5h14v11l-5.5 5.5H5z' }),
        h('path', { d: 'M13.5 20v-5.5H19' }),
        h('path', { d: 'M8.5 8.5h7M8.5 12h4.5' }),
      )
    }

    function PlusIcon({ size = 15 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M12 5v14M5 12h14' }))
    }

    function MinusIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M5 12h14' }))
    }

    function XIcon({ size = 13 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M6 6l12 12M18 6 6 18' }))
    }

    function PencilIcon({ size = 13 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.85, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M4.2 19.8l1-4.4L16.8 3.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8Z' }),
        h('path', { d: 'M14.7 5.9l3.4 3.4' }),
      )
    }

    function LinkIcon({ size = 17 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M10.6 13.4a4.2 4.2 0 0 0 5.94 0l2.3-2.3a4.2 4.2 0 0 0-5.94-5.94l-1.3 1.3' }),
        h('path', { d: 'M13.4 10.6a4.2 4.2 0 0 0-5.94 0l-2.3 2.3a4.2 4.2 0 0 0 5.94 5.94l1.3-1.3' }),
      )
    }

    function CheckIcon({ size = 10 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M5.2 12.6l4.4 4.4 9.2-9.8' }))
    }

    function AppIcon({ size = 17 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('rect', { x: '3.8', y: '3.8', width: '6.4', height: '6.4', rx: '1.6' }),
        h('rect', { x: '13.8', y: '3.8', width: '6.4', height: '6.4', rx: '1.6' }),
        h('rect', { x: '3.8', y: '13.8', width: '6.4', height: '6.4', rx: '1.6' }),
        h('rect', { x: '13.8', y: '13.8', width: '6.4', height: '6.4', rx: '1.6' }),
      )
    }

    function ImageIcon({ size = 17 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('rect', { x: '3.4', y: '4.4', width: '17.2', height: '15.2', rx: '2.4' }),
        h('circle', { cx: '8.4', cy: '9.4', r: '1.5' }),
        h('path', { d: 'M4.4 17.2l4.7-4.3 3.6 3.2 2.4-2.2 4.6 4.2' }),
      )
    }

    function ArrowUpRightIcon({ size = 13 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M7.5 16.5 16.5 7.5M9.2 7.5h7.3v7.3' }))
    }

    function ChevronRightIcon({ size = 13 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M9 5.5 15.5 12 9 18.5' }))
    }

    function RefKindIcon({ kind, size = 11 }) {
      if (kind === 'image') return h(ImageIcon, { size })
      if (kind === 'link') return h(LinkIcon, { size })
      if (kind === 'app') return h(AppIcon, { size })
      return h(NoteIcon, { size })
    }

    /** The line desk glyph Desvis puts before every workspace tab. */
    function DeskIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M3 5h18v14H3zM3 10h18' }),
      )
    }

    /**
     * Workspace icons have two families: a curated built-in pack (Lucide glyphs
     * on one of eight solid tones) and any system-rendered Unicode emoji.
     * Default is the original line desk. Built-ins store as `glyph:<id>`,
     * emoji as `emoji:<char>`, and the first picker's ids remain emoji aliases.
     */
    const WORKSPACE_GLYPHS = [
      { id: "folder", tone: "blue", parts: [["path",{"d":"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]] },
      { id: "code", tone: "violet", parts: [["path",{"d":"m18 16 4-4-4-4"}],["path",{"d":"m6 8-4 4 4 4"}],["path",{"d":"m14.5 4-5 16"}]] },
      { id: "terminal", tone: "slate", parts: [["path",{"d":"m7 11 2-2-2-2"}],["path",{"d":"M11 13h4"}],["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2","ry":"2"}]] },
      { id: "pen", tone: "amber", parts: [["path",{"d":"M12 20h9"}],["path",{"d":"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"}]] },
      { id: "palette", tone: "rose", parts: [["circle",{"cx":"13.5","cy":"6.5","r":".5","fill":"currentColor"}],["circle",{"cx":"17.5","cy":"10.5","r":".5","fill":"currentColor"}],["circle",{"cx":"8.5","cy":"7.5","r":".5","fill":"currentColor"}],["circle",{"cx":"6.5","cy":"12.5","r":".5","fill":"currentColor"}],["path",{"d":"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"}]] },
      { id: "book", tone: "teal", parts: [["path",{"d":"M12 7v14"}],["path",{"d":"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]] },
      { id: "flask", tone: "green", parts: [["path",{"d":"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"}],["path",{"d":"M6.453 15h11.094"}],["path",{"d":"M8.5 2h7"}]] },
      { id: "chart", tone: "blue", parts: [["line",{"x1":"12","x2":"12","y1":"20","y2":"10"}],["line",{"x1":"18","x2":"18","y1":"20","y2":"4"}],["line",{"x1":"6","x2":"6","y1":"20","y2":"16"}]] },
      { id: "briefcase", tone: "amber", parts: [["path",{"d":"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"}],["rect",{"width":"20","height":"14","x":"2","y":"6","rx":"2"}]] },
      { id: "house", tone: "green", parts: [["path",{"d":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{"d":"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]] },
      { id: "rocket", tone: "coral", parts: [["path",{"d":"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"}],["path",{"d":"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"}],["path",{"d":"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"}],["path",{"d":"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"}]] },
      { id: "globe", tone: "teal", parts: [["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{"d":"M2 12h20"}]] },
      { id: "camera", tone: "violet", parts: [["path",{"d":"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"}],["circle",{"cx":"12","cy":"13","r":"3"}]] },
      { id: "music", tone: "rose", parts: [["circle",{"cx":"8","cy":"18","r":"4"}],["path",{"d":"M12 18V2l7 4"}]] },
      { id: "sparkles", tone: "amber", parts: [["path",{"d":"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}],["path",{"d":"M20 3v4"}],["path",{"d":"M22 5h-4"}],["path",{"d":"M4 17v2"}],["path",{"d":"M5 18H3"}]] },
    ]
    const WORKSPACE_GLYPH_IDS = WORKSPACE_GLYPHS.map((glyph) => glyph.id)
    const WORKSPACE_GLYPH_BY_ID = new Map(WORKSPACE_GLYPHS.map((glyph) => [glyph.id, glyph]))
    const WORKSPACE_TONES = [
      { id: 'blue', color: '#2f6fb5' },
      { id: 'teal', color: '#247b82' },
      { id: 'green', color: '#2e7a57' },
      { id: 'amber', color: '#a06617' },
      { id: 'coral', color: '#b5543f' },
      { id: 'rose', color: '#ac4e70' },
      { id: 'violet', color: '#6957ad' },
      { id: 'slate', color: '#4d6177' },
    ]
    const WORKSPACE_TONE_IDS = WORKSPACE_TONES.map((tone) => tone.id)
    const WORKSPACE_TONE_BY_ID = new Map(WORKSPACE_TONES.map((tone) => [tone.id, tone]))
    const LEGACY_WORKSPACE_ICON_EMOJI = {
      sprout: '🌱', book: '📖', code: '💻', palette: '🎨', compass: '🧭', flask: '🧪', rocket: '🚀',
      coffee: '☕️', home: '🏠', music: '🎵', terminal: '⌨️', spark: '✨', moon: '🌙', globe: '🌍',
    }

    // System emoji: Chinese + English labels from emojibase-data (MIT), grouped
    // for browsing and search. Only the Unicode characters are stored.
    const WORKSPACE_EMOJI_LIBRARY = [{"id":"smileys","label":"表情","enLabel":"Smileys","items":[["😀","嘿嘿","grinning face"],["😃","哈哈","grinning face with big eyes"],["😄","大笑","grinning face with smiling eyes"],["😁","嘻嘻","beaming face with smiling eyes"],["😆","斜眼笑","grinning squinting face"],["😅","苦笑","grinning face with sweat"],["🤣","笑得满地打滚","rolling on the floor laughing"],["😂","笑哭了","face with tears of joy"],["🙂","呵呵","slightly smiling face"],["🙃","倒脸","upside-down face"],["🫠","融化","melting face"],["😉","眨眼","winking face"],["😊","羞涩微笑","smiling face with smiling eyes"],["😇","微笑天使","smiling face with halo"],["🥰","喜笑颜开","smiling face with hearts"],["😍","花痴","smiling face with heart-eyes"],["🤩","好崇拜哦","star-struck"],["😘","飞吻","face blowing a kiss"],["😗","亲亲","kissing face"],["☺️","微笑","smiling face"],["😚","羞涩亲亲","kissing face with closed eyes"],["😙","微笑亲亲","kissing face with smiling eyes"],["🥲","含泪的笑脸","smiling face with tear"],["😋","好吃","face savoring food"],["😛","吐舌","face with tongue"],["😜","单眼吐舌","winking face with tongue"],["🤪","滑稽","zany face"],["😝","眯眼吐舌","squinting face with tongue"],["🤑","发财","money-mouth face"],["🤗","抱抱","smiling face with open hands"],["🤭","不说","face with hand over mouth"],["🫢","睁眼捂嘴","face with open eyes and hand over mouth"],["🫣","偷看","face with peeking eye"],["🤫","安静的脸","shushing face"],["🤔","想一想","thinking face"],["🫡","致敬","saluting face"],["🤐","闭嘴","zipper-mouth face"],["🤨","挑眉","face with raised eyebrow"],["😐️","冷漠","neutral face"],["😑","无语","expressionless face"],["😶","沉默","face without mouth"],["🫥","虚线脸","dotted line face"],["😶‍🌫️","迷茫","face in clouds"],["😏","得意","smirking face"],["😒","不高兴","unamused face"],["🙄","翻白眼","face with rolling eyes"],["😬","龇牙咧嘴","grimacing face"],["😮‍💨","呼气","face exhaling"],["🤥","说谎","lying face"],["🫨","颤抖","shaking face"],["🙂‍↔️","左右摇头","head shaking horizontally"],["🙂‍↕️","上下点头","head shaking vertically"],["😌","松了口气","relieved face"],["😔","沉思","pensive face"],["😪","困","sleepy face"],["🤤","流口水","drooling face"],["😴","睡着了","sleeping face"],["🫩","有眼袋","face with bags under eyes"],["😷","感冒","face with medical mask"],["🤒","发烧","face with thermometer"],["🤕","受伤","face with head-bandage"],["🤢","恶心","nauseated face"],["🤮","呕吐","face vomiting"],["🤧","打喷嚏","sneezing face"],["🥵","脸发烧","hot face"],["🥶","冷脸","cold face"],["🥴","头昏眼花","woozy face"],["😵","晕头转向","face with crossed-out eyes"],["😵‍💫","晕","face with spiral eyes"],["🤯","爆炸头","exploding head"],["🤠","牛仔帽脸","cowboy hat face"],["🥳","聚会笑脸","partying face"],["🥸","伪装的脸","disguised face"],["😎","墨镜笑脸","smiling face with sunglasses"],["🤓","书呆子脸","nerd face"],["🧐","带单片眼镜的脸","face with monocle"],["😕","困扰","confused face"],["🫤","郁闷","face with diagonal mouth"],["😟","担心","worried face"],["🙁","微微不满","slightly frowning face"],["☹️","不满","frowning face"],["😮","吃惊","face with open mouth"],["😯","缄默","hushed face"],["😲","震惊","astonished face"],["😳","脸红","flushed face"],["🫪","变形的脸","distorted face"],["🥺","恳求的脸","pleading face"],["🥹","忍住泪水","face holding back tears"],["😦","啊","frowning face with open mouth"],["😧","极度痛苦","anguished face"],["😨","害怕","fearful face"],["😰","冷汗","anxious face with sweat"],["😥","失望但如释重负","sad but relieved face"],["😢","哭","crying face"],["😭","放声大哭","loudly crying face"],["😱","吓死了","face screaming in fear"],["😖","困惑","confounded face"],["😣","痛苦","persevering face"],["😞","失望","disappointed face"],["😓","汗","downcast face with sweat"],["😩","累死了","weary face"],["😫","累","tired face"],["🥱","打呵欠","yawning face"],["😤","傲慢","face with steam from nose"],["😡","怒火中烧","enraged face"],["😠","生气","angry face"],["🤬","嘴上有符号的脸","face with symbols on mouth"],["😈","恶魔微笑","smiling face with horns"],["👿","生气的恶魔","angry face with horns"],["💀","头骨","skull"],["☠️","骷髅","skull and crossbones"],["💩","大便","pile of poo"],["🤡","小丑脸","clown face"],["👹","食人魔","ogre"],["👺","小妖精","goblin"],["👻","鬼","ghost"],["👽️","外星人","alien"],["👾","外星怪物","alien monster"],["🤖","机器人","robot"],["😺","大笑的猫","grinning cat"],["😸","微笑的猫","grinning cat with smiling eyes"],["😹","笑出眼泪的猫","cat with tears of joy"],["😻","花痴的猫","smiling cat with heart-eyes"],["😼","奸笑的猫","cat with wry smile"],["😽","亲亲猫","kissing cat"],["🙀","疲倦的猫","weary cat"],["😿","哭泣的猫","crying cat"],["😾","生气的猫","pouting cat"],["🙈","非礼勿视","see-no-evil monkey"],["🙉","非礼勿听","hear-no-evil monkey"],["🙊","非礼勿言","speak-no-evil monkey"],["💌","情书","love letter"],["💘","心中箭了","heart with arrow"],["💝","系有缎带的心","heart with ribbon"],["💖","闪亮的心","sparkling heart"],["💗","搏动的心","growing heart"],["💓","心跳","beating heart"],["💞","舞动的心","revolving hearts"],["💕","两颗心","two hearts"],["💟","心型装饰","heart decoration"],["❣️","心叹号","heart exclamation"],["💔","心碎","broken heart"],["❤️‍🔥","火上之心","heart on fire"],["❤️‍🩹","修复受伤的心灵","mending heart"],["❤️","红心","red heart"],["🩷","粉红色的心","pink heart"],["🧡","橙心","orange heart"],["💛","黄心","yellow heart"],["💚","绿心","green heart"],["💙","蓝心","blue heart"],["🩵","浅蓝色的心","light blue heart"],["💜","紫心","purple heart"],["🤎","棕心","brown heart"],["🖤","黑心","black heart"],["🩶","灰心","grey heart"],["🤍","白心","white heart"],["💋","唇印","kiss mark"],["💯","一百分","hundred points"],["💢","怒","anger symbol"],["🫯","打斗云团","fight cloud"],["💥","爆炸","collision"],["💫","头晕","dizzy"],["💦","汗滴","sweat droplets"],["💨","尾气","dashing away"],["🕳️","洞","hole"],["💬","话语气泡","speech balloon"],["👁️‍🗨️","眼睛对话框","eye in speech bubble"],["🗨️","朝左的话语气泡","left speech bubble"],["🗯️","愤怒话语气泡","right anger bubble"],["💭","内心活动气泡","thought balloon"],["💤","睡着","ZZZ"]]},{"id":"people","label":"人物","enLabel":"People","items":[["👋","挥手","waving hand"],["🤚","立起的手背","raised back of hand"],["🖐️","手掌","hand with fingers splayed"],["✋️","举起手","raised hand"],["🖖","瓦肯举手礼","vulcan salute"],["🫱","向右的手","rightwards hand"],["🫲","向左的手","leftwards hand"],["🫳","掌心向下的手","palm down hand"],["🫴","掌心向上的手","palm up hand"],["🫷","向左推","leftwards pushing hand"],["🫸","向右推","rightwards pushing hand"],["👌","OK","OK hand"],["🤌","捏手指","pinched fingers"],["🤏","捏合的手势","pinching hand"],["✌️","胜利手势","victory hand"],["🤞","交叉的手指","crossed fingers"],["🫰","食指与拇指交叉的手","hand with index finger and thumb crossed"],["🤟","爱你的手势","love-you gesture"],["🤘","摇滚","sign of the horns"],["🤙","给我打电话","call me hand"],["👈️","反手食指向左指","backhand index pointing left"],["👉️","反手食指向右指","backhand index pointing right"],["👆️","反手食指向上指","backhand index pointing up"],["🖕","竖中指","middle finger"],["👇️","反手食指向下指","backhand index pointing down"],["☝️","食指向上指","index pointing up"],["🫵","指向观察者的食指","index pointing at the viewer"],["👍️","拇指向上","thumbs up"],["👎️","拇指向下","thumbs down"],["✊️","举起拳头","raised fist"],["👊","出拳","oncoming fist"],["🤛","朝左的拳头","left-facing fist"],["🤜","朝右的拳头","right-facing fist"],["👏","鼓掌","clapping hands"],["🙌","举双手","raising hands"],["🫶","做成心形的双手","heart hands"],["👐","张开双手","open hands"],["🤲","掌心向上托起","palms up together"],["🤝","握手","handshake"],["🙏","双手合十","folded hands"],["✍️","写字","writing hand"],["💅","涂指甲油","nail polish"],["🤳","自拍","selfie"],["💪","肌肉","flexed biceps"],["🦾","机械手臂","mechanical arm"],["🦿","机械腿","mechanical leg"],["🦵","腿","leg"],["🦶","脚","foot"],["👂️","耳朵","ear"],["🦻","戴助听器的耳朵","ear with hearing aid"],["👃","鼻子","nose"],["🧠","脑","brain"],["🫀","心脏器官","anatomical heart"],["🫁","肺","lungs"],["🦷","牙齿","tooth"],["🦴","骨头","bone"],["👀","双眼","eyes"],["👁️","眼睛","eye"],["👅","舌头","tongue"],["👄","嘴","mouth"],["🫦","咬住嘴唇","biting lip"],["👶","小宝贝","baby"],["🧒","儿童","child"],["👦","男孩","boy"],["👧","女孩","girl"],["🧑","成人","person"],["👱","金色头发的人","person: blond hair"],["👨","男人","man"],["🧔","有胡子的人","person: beard"],["🧔‍♂️","有络腮胡子的男人","man: beard"],["🧔‍♀️","有络腮胡子的女人","woman: beard"],["👨‍🦰","男人: 红发","man: red hair"],["👨‍🦱","男人: 卷发","man: curly hair"],["👨‍🦳","男人: 白发","man: white hair"],["👨‍🦲","男人: 秃顶","man: bald"],["👩","女人","woman"],["👩‍🦰","女人: 红发","woman: red hair"],["🧑‍🦰","成人: 红发","person: red hair"],["👩‍🦱","女人: 卷发","woman: curly hair"],["🧑‍🦱","成人: 卷发","person: curly hair"],["👩‍🦳","女人: 白发","woman: white hair"],["🧑‍🦳","成人: 白发","person: white hair"],["👩‍🦲","女人: 秃顶","woman: bald"],["🧑‍🦲","成人: 秃顶","person: bald"],["👱‍♀️","金发女","woman: blond hair"],["👱‍♂️","金发男","man: blond hair"],["🧓","老年人","older person"],["👴","老爷爷","old man"],["👵","老奶奶","old woman"],["🙍","皱眉","person frowning"],["🙍‍♂️","皱眉男","man frowning"],["🙍‍♀️","皱眉女","woman frowning"],["🙎","撅嘴","person pouting"],["🙎‍♂️","撅嘴男","man pouting"],["🙎‍♀️","撅嘴女","woman pouting"],["🙅","禁止手势","person gesturing NO"],["🙅‍♂️","禁止手势男","man gesturing NO"],["🙅‍♀️","禁止手势女","woman gesturing NO"],["🙆","OK手势","person gesturing OK"],["🙆‍♂️","OK手势男","man gesturing OK"],["🙆‍♀️","OK手势女","woman gesturing OK"],["💁","前台","person tipping hand"],["💁‍♂️","前台男","man tipping hand"],["💁‍♀️","前台女","woman tipping hand"],["🙋","举手","person raising hand"],["🙋‍♂️","男生举手","man raising hand"],["🙋‍♀️","女生举手","woman raising hand"],["🧏","失聪者","deaf person"],["🧏‍♂️","失聪的男人","deaf man"],["🧏‍♀️","失聪的女人","deaf woman"],["🙇","鞠躬","person bowing"],["🙇‍♂️","男生鞠躬","man bowing"],["🙇‍♀️","女生鞠躬","woman bowing"],["🤦","捂脸","person facepalming"],["🤦‍♂️","男生捂脸","man facepalming"],["🤦‍♀️","女生捂脸","woman facepalming"],["🤷","耸肩","person shrugging"],["🤷‍♂️","男生耸肩","man shrugging"],["🤷‍♀️","女生耸肩","woman shrugging"],["🧑‍⚕️","卫生工作者","health worker"],["👨‍⚕️","男医生","man health worker"],["👩‍⚕️","女医生","woman health worker"],["🧑‍🎓","学生","student"],["👨‍🎓","男学生","man student"],["👩‍🎓","女学生","woman student"],["🧑‍🏫","老师","teacher"],["👨‍🏫","男老师","man teacher"],["👩‍🏫","女老师","woman teacher"],["🧑‍⚖️","法官","judge"],["👨‍⚖️","男法官","man judge"],["👩‍⚖️","女法官","woman judge"],["🧑‍🌾","农民","farmer"],["👨‍🌾","农夫","man farmer"],["👩‍🌾","农妇","woman farmer"],["🧑‍🍳","厨师","cook"],["👨‍🍳","男厨师","man cook"],["👩‍🍳","女厨师","woman cook"],["🧑‍🔧","技工","mechanic"],["👨‍🔧","男技工","man mechanic"],["👩‍🔧","女技工","woman mechanic"],["🧑‍🏭","工人","factory worker"],["👨‍🏭","男工人","man factory worker"],["👩‍🏭","女工人","woman factory worker"],["🧑‍💼","白领","office worker"],["👨‍💼","男白领","man office worker"],["👩‍💼","女白领","woman office worker"],["🧑‍🔬","科学家","scientist"],["👨‍🔬","男科学家","man scientist"],["👩‍🔬","女科学家","woman scientist"],["🧑‍💻","程序员","technologist"],["👨‍💻","男程序员","man technologist"],["👩‍💻","女程序员","woman technologist"],["🧑‍🎤","歌手","singer"],["👨‍🎤","男歌手","man singer"],["👩‍🎤","女歌手","woman singer"],["🧑‍🎨","艺术家","artist"],["👨‍🎨","男艺术家","man artist"],["👩‍🎨","女艺术家","woman artist"],["🧑‍✈️","飞行员","pilot"],["👨‍✈️","男飞行员","man pilot"],["👩‍✈️","女飞行员","woman pilot"],["🧑‍🚀","宇航员","astronaut"],["👨‍🚀","男宇航员","man astronaut"],["👩‍🚀","女宇航员","woman astronaut"],["🧑‍🚒","消防员","firefighter"],["👨‍🚒","男消防员","man firefighter"],["👩‍🚒","女消防员","woman firefighter"],["👮","警察","police officer"],["👮‍♂️","男警察","man police officer"],["👮‍♀️","女警察","woman police officer"],["🕵️","侦探","detective"],["🕵️‍♂️","男侦探","man detective"],["🕵️‍♀️","女侦探","woman detective"],["💂","卫兵","guard"],["💂‍♂️","男卫兵","man guard"],["💂‍♀️","女卫兵","woman guard"],["🥷","忍者","ninja"],["👷","建筑工人","construction worker"],["👷‍♂️","男建筑工人","man construction worker"],["👷‍♀️","女建筑工人","woman construction worker"],["🫅","戴王冠的人","person with crown"],["🤴","王子","prince"],["👸","公主","princess"],["👳","戴头巾的人","person wearing turban"],["👳‍♂️","戴头巾的男人","man wearing turban"],["👳‍♀️","戴头巾的女人","woman wearing turban"],["👲","戴瓜皮帽的人","person with skullcap"],["🧕","带头饰的女人","woman with headscarf"],["🤵","穿燕尾服的人","person in tuxedo"],["🤵‍♂️","穿礼服的男人","man in tuxedo"],["🤵‍♀️","穿礼服的女人","woman in tuxedo"],["👰","戴头纱的人","person with veil"],["👰‍♂️","戴头纱的男人","man with veil"],["👰‍♀️","戴头纱的女人","woman with veil"],["🤰","孕妇","pregnant woman"],["🫃","怀孕的男人","pregnant man"],["🫄","怀孕的人","pregnant person"],["🤱","母乳喂养","breast-feeding"],["👩‍🍼","哺乳的女人","woman feeding baby"],["👨‍🍼","哺乳的男人","man feeding baby"],["🧑‍🍼","哺乳的人","person feeding baby"],["👼","小天使","baby angel"],["🎅","圣诞老人","Santa Claus"],["🤶","圣诞奶奶","Mrs. Claus"],["🧑‍🎄","圣诞人","Mx Claus"],["🦸","超级英雄","superhero"],["🦸‍♂️","男超级英雄","man superhero"],["🦸‍♀️","女超级英雄","woman superhero"],["🦹","超级大坏蛋","supervillain"],["🦹‍♂️","男超级大坏蛋","man supervillain"],["🦹‍♀️","女超级大坏蛋","woman supervillain"],["🧙","法师","mage"],["🧙‍♂️","男法师","man mage"],["🧙‍♀️","女法师","woman mage"],["🧚","精灵","fairy"],["🧚‍♂️","仙人","man fairy"],["🧚‍♀️","仙女","woman fairy"],["🧛","吸血鬼","vampire"],["🧛‍♂️","男吸血鬼","man vampire"],["🧛‍♀️","女吸血鬼","woman vampire"],["🧜","人鱼","merperson"],["🧜‍♂️","男人鱼","merman"],["🧜‍♀️","美人鱼","mermaid"],["🧝","小精灵","elf"],["🧝‍♂️","男小精灵","man elf"],["🧝‍♀️","女小精灵","woman elf"],["🧞","妖怪","genie"],["🧞‍♂️","男妖怪","man genie"],["🧞‍♀️","女妖怪","woman genie"],["🧟","僵尸","zombie"],["🧟‍♂️","男僵尸","man zombie"],["🧟‍♀️","女僵尸","woman zombie"],["🧌","穴居巨怪","troll"],["🫈","毛怪","hairy creature"],["💆","按摩","person getting massage"],["💆‍♂️","男生按摩","man getting massage"],["💆‍♀️","女生按摩","woman getting massage"],["💇","理发","person getting haircut"],["💇‍♂️","男生理发","man getting haircut"],["💇‍♀️","女生理发","woman getting haircut"],["🚶","行人","person walking"],["🚶‍♂️","男行人","man walking"],["🚶‍♀️","女行人","woman walking"],["🚶‍➡️","行人: 面向右边","person walking: facing right"],["🚶‍♀️‍➡️","女行人: 面向右边","woman walking: facing right"],["🚶‍♂️‍➡️","男行人: 面向右边","man walking: facing right"],["🧍","站立者","person standing"],["🧍‍♂️","站立的男人","man standing"],["🧍‍♀️","站立的女人","woman standing"],["🧎","下跪者","person kneeling"],["🧎‍♂️","跪下的男人","man kneeling"],["🧎‍♀️","跪下的女人","woman kneeling"],["🧎‍➡️","下跪者: 面向右边","person kneeling: facing right"],["🧎‍♀️‍➡️","跪下的女人: 面向右边","woman kneeling: facing right"],["🧎‍♂️‍➡️","跪下的男人: 面向右边","man kneeling: facing right"],["🧑‍🦯","拄盲杖的人","person with white cane"],["🧑‍🦯‍➡️","拄盲杖的人: 面向右边","person with white cane: facing right"],["👨‍🦯","拄盲杖的男人","man with white cane"],["👨‍🦯‍➡️","拄盲杖的男人: 面向右边","man with white cane: facing right"],["👩‍🦯","拄盲杖的女人","woman with white cane"],["👩‍🦯‍➡️","拄盲杖的女人: 面向右边","woman with white cane: facing right"],["🧑‍🦼","坐电动轮椅的人","person in motorized wheelchair"],["🧑‍🦼‍➡️","坐电动轮椅的人: 面向右边","person in motorized wheelchair: facing right"],["👨‍🦼","坐电动轮椅的男人","man in motorized wheelchair"],["👨‍🦼‍➡️","坐电动轮椅的男人: 面向右边","man in motorized wheelchair: facing right"],["👩‍🦼","坐电动轮椅的女人","woman in motorized wheelchair"],["👩‍🦼‍➡️","坐电动轮椅的女人: 面向右边","woman in motorized wheelchair: facing right"],["🧑‍🦽","坐手动轮椅的人","person in manual wheelchair"],["🧑‍🦽‍➡️","坐手动轮椅的人: 面向右边","person in manual wheelchair: facing right"],["👨‍🦽","坐手动轮椅的男人","man in manual wheelchair"],["👨‍🦽‍➡️","坐手动轮椅的男人: 面向右边","man in manual wheelchair: facing right"],["👩‍🦽","坐手动轮椅的女人","woman in manual wheelchair"],["👩‍🦽‍➡️","坐手动轮椅的女人: 面向右边","woman in manual wheelchair: facing right"],["🏃","跑步者","person running"],["🏃‍♂️","男生跑步","man running"],["🏃‍♀️","女生跑步","woman running"],["🏃‍➡️","跑步者: 面向右边","person running: facing right"],["🏃‍♀️‍➡️","女生跑步: 面向右边","woman running: facing right"],["🏃‍♂️‍➡️","男生跑步: 面向右边","man running: facing right"],["🧑‍🩰","芭蕾舞者","ballet dancer"],["💃","跳舞的女人","woman dancing"],["🕺","跳舞的男人","man dancing"],["🕴️","西装革履的人","person in suit levitating"],["👯","戴兔耳朵的人","people with bunny ears"],["👯‍♂️","兔先生","men with bunny ears"],["👯‍♀️","兔女郎","women with bunny ears"],["🧖","蒸房里的人","person in steamy room"],["🧖‍♂️","蒸房里的男人","man in steamy room"],["🧖‍♀️","蒸房里的女人","woman in steamy room"],["🧗","攀爬的人","person climbing"],["🧗‍♂️","攀爬的男人","man climbing"],["🧗‍♀️","攀爬的女人","woman climbing"],["🤺","击剑选手","person fencing"],["🏇","赛马","horse racing"],["⛷️","滑雪的人","skier"],["🏂️","滑雪板","snowboarder"],["🏌️","打高尔夫的人","person golfing"],["🏌️‍♂️","男生打高尔夫","man golfing"],["🏌️‍♀️","女生打高尔夫","woman golfing"],["🏄️","冲浪","person surfing"],["🏄‍♂️","男生冲浪","man surfing"],["🏄‍♀️","女生冲浪","woman surfing"],["🚣","划艇","person rowing boat"],["🚣‍♂️","男生划船","man rowing boat"],["🚣‍♀️","女生划船","woman rowing boat"],["🏊️","游泳","person swimming"],["🏊‍♂️","男生游泳","man swimming"],["🏊‍♀️","女生游泳","woman swimming"],["⛹️","玩球","person bouncing ball"],["⛹️‍♂️","男生玩球","man bouncing ball"],["⛹️‍♀️","女生玩球","woman bouncing ball"],["🏋️","举重","person lifting weights"],["🏋️‍♂️","男生举重","man lifting weights"],["🏋️‍♀️","女生举重","woman lifting weights"],["🚴","骑自行车","person biking"],["🚴‍♂️","男生骑自行车","man biking"],["🚴‍♀️","女生骑自行车","woman biking"],["🚵","骑山地车","person mountain biking"],["🚵‍♂️","男生骑山地车","man mountain biking"],["🚵‍♀️","女生骑山地车","woman mountain biking"],["🤸","侧手翻","person cartwheeling"],["🤸‍♂️","男生侧手翻","man cartwheeling"],["🤸‍♀️","女生侧手翻","woman cartwheeling"],["🤼","摔跤选手","people wrestling"],["🤼‍♂️","男生摔跤","men wrestling"],["🤼‍♀️","女生摔跤","women wrestling"],["🤽","水球","person playing water polo"],["🤽‍♂️","男生玩水球","man playing water polo"],["🤽‍♀️","女生玩水球","woman playing water polo"],["🤾","手球","person playing handball"],["🤾‍♂️","男生玩手球","man playing handball"],["🤾‍♀️","女生玩手球","woman playing handball"],["🤹","抛接杂耍","person juggling"],["🤹‍♂️","男生抛接杂耍","man juggling"],["🤹‍♀️","女生抛接杂耍","woman juggling"],["🧘","盘腿的人","person in lotus position"],["🧘‍♂️","盘腿的男人","man in lotus position"],["🧘‍♀️","盘腿的女人","woman in lotus position"],["🛀","洗澡的人","person taking bath"],["🛌","躺在床上的人","person in bed"],["🧑‍🤝‍🧑","手拉手的两个人","people holding hands"],["👭","手拉手的两个女人","women holding hands"],["👫","手拉手的一男一女","woman and man holding hands"],["👬","手拉手的两个男人","men holding hands"],["💏","亲吻","kiss"],["👩‍❤️‍💋‍👨","亲吻: 女人男人","kiss: woman, man"],["👨‍❤️‍💋‍👨","亲吻: 男人男人","kiss: man, man"],["👩‍❤️‍💋‍👩","亲吻: 女人女人","kiss: woman, woman"],["💑","情侣","couple with heart"],["👩‍❤️‍👨","情侣: 女人男人","couple with heart: woman, man"],["👨‍❤️‍👨","情侣: 男人男人","couple with heart: man, man"],["👩‍❤️‍👩","情侣: 女人女人","couple with heart: woman, woman"],["👨‍👩‍👦","家庭: 男人女人男孩","family: man, woman, boy"],["👨‍👩‍👧","家庭: 男人女人女孩","family: man, woman, girl"],["👨‍👩‍👧‍👦","家庭: 男人女人女孩男孩","family: man, woman, girl, boy"],["👨‍👩‍👦‍👦","家庭: 男人女人男孩男孩","family: man, woman, boy, boy"],["👨‍👩‍👧‍👧","家庭: 男人女人女孩女孩","family: man, woman, girl, girl"],["👨‍👨‍👦","家庭: 男人男人男孩","family: man, man, boy"],["👨‍👨‍👧","家庭: 男人男人女孩","family: man, man, girl"],["👨‍👨‍👧‍👦","家庭: 男人男人女孩男孩","family: man, man, girl, boy"],["👨‍👨‍👦‍👦","家庭: 男人男人男孩男孩","family: man, man, boy, boy"],["👨‍👨‍👧‍👧","家庭: 男人男人女孩女孩","family: man, man, girl, girl"],["👩‍👩‍👦","家庭: 女人女人男孩","family: woman, woman, boy"],["👩‍👩‍👧","家庭: 女人女人女孩","family: woman, woman, girl"],["👩‍👩‍👧‍👦","家庭: 女人女人女孩男孩","family: woman, woman, girl, boy"],["👩‍👩‍👦‍👦","家庭: 女人女人男孩男孩","family: woman, woman, boy, boy"],["👩‍👩‍👧‍👧","家庭: 女人女人女孩女孩","family: woman, woman, girl, girl"],["👨‍👦","家庭: 男人男孩","family: man, boy"],["👨‍👦‍👦","家庭: 男人男孩男孩","family: man, boy, boy"],["👨‍👧","家庭: 男人女孩","family: man, girl"],["👨‍👧‍👦","家庭: 男人女孩男孩","family: man, girl, boy"],["👨‍👧‍👧","家庭: 男人女孩女孩","family: man, girl, girl"],["👩‍👦","家庭: 女人男孩","family: woman, boy"],["👩‍👦‍👦","家庭: 女人男孩男孩","family: woman, boy, boy"],["👩‍👧","家庭: 女人女孩","family: woman, girl"],["👩‍👧‍👦","家庭: 女人女孩男孩","family: woman, girl, boy"],["👩‍👧‍👧","家庭: 女人女孩女孩","family: woman, girl, girl"],["🗣️","说话","speaking head"],["👤","人像","bust in silhouette"],["👥","双人像","busts in silhouette"],["🫂","人的拥抱","people hugging"],["👪️","家庭","family"],["🧑‍🧑‍🧒","一孩家庭","family: adult, adult, child"],["🧑‍🧑‍🧒‍🧒","二孩家庭","family: adult, adult, child, child"],["🧑‍🧒","单亲一孩家庭","family: adult, child"],["🧑‍🧒‍🧒","单亲二孩家庭","family: adult, child, child"],["👣","脚印","footprints"],["🫆","指纹","fingerprint"]]},{"id":"nature","label":"自然","enLabel":"Nature","items":[["🐵","猴头","monkey face"],["🐒","猴子","monkey"],["🦍","大猩猩","gorilla"],["🦧","红毛猩猩","orangutan"],["🐶","狗脸","dog face"],["🐕️","狗","dog"],["🦮","导盲犬","guide dog"],["🐕‍🦺","服务犬","service dog"],["🐩","贵宾犬","poodle"],["🐺","狼","wolf"],["🦊","狐狸","fox"],["🦝","浣熊","raccoon"],["🐱","猫脸","cat face"],["🐈️","猫","cat"],["🐈‍⬛","黑猫","black cat"],["🦁","狮子","lion"],["🐯","老虎头","tiger face"],["🐅","老虎","tiger"],["🐆","豹子","leopard"],["🐴","马头","horse face"],["🫎","驼鹿","moose"],["🫏","驴","donkey"],["🐎","马","horse"],["🦄","独角兽","unicorn"],["🦓","斑马","zebra"],["🦌","鹿","deer"],["🦬","大野牛","bison"],["🐮","奶牛头","cow face"],["🐂","公牛","ox"],["🐃","水牛","water buffalo"],["🐄","奶牛","cow"],["🐷","猪头","pig face"],["🐖","猪","pig"],["🐗","野猪","boar"],["🐽","猪鼻子","pig nose"],["🐏","公羊","ram"],["🐑","母羊","ewe"],["🐐","山羊","goat"],["🐪","骆驼","camel"],["🐫","双峰骆驼","two-hump camel"],["🦙","美洲鸵","llama"],["🦒","长颈鹿","giraffe"],["🐘","大象","elephant"],["🦣","猛犸","mammoth"],["🦏","犀牛","rhinoceros"],["🦛","河马","hippopotamus"],["🐭","老鼠头","mouse face"],["🐁","老鼠","mouse"],["🐀","耗子","rat"],["🐹","仓鼠","hamster"],["🐰","兔子头","rabbit face"],["🐇","兔子","rabbit"],["🐿️","松鼠","chipmunk"],["🦫","海狸","beaver"],["🦔","刺猬","hedgehog"],["🦇","蝙蝠","bat"],["🐻","熊","bear"],["🐻‍❄️","北极熊","polar bear"],["🐨","考拉","koala"],["🐼","熊猫","panda"],["🦥","树懒","sloth"],["🦦","水獭","otter"],["🦨","臭鼬","skunk"],["🦘","袋鼠","kangaroo"],["🦡","獾","badger"],["🐾","爪印","paw prints"],["🦃","火鸡","turkey"],["🐔","鸡","chicken"],["🐓","公鸡","rooster"],["🐣","小鸡破壳","hatching chick"],["🐤","小鸡","baby chick"],["🐥","正面朝向的小鸡","front-facing baby chick"],["🐦️","鸟","bird"],["🐧","企鹅","penguin"],["🕊️","鸽","dove"],["🦅","鹰","eagle"],["🦆","鸭子","duck"],["🦢","天鹅","swan"],["🦉","猫头鹰","owl"],["🦤","渡渡鸟","dodo"],["🪶","羽毛","feather"],["🦩","火烈鸟","flamingo"],["🦚","孔雀","peacock"],["🦜","鹦鹉","parrot"],["🪽","翅膀","wing"],["🐦‍⬛","黑色的鸟","black bird"],["🪿","鹅","goose"],["🐦‍🔥","凤凰","phoenix"],["🐸","青蛙","frog"],["🐊","鳄鱼","crocodile"],["🐢","龟","turtle"],["🦎","蜥蜴","lizard"],["🐍","蛇","snake"],["🐲","龙头","dragon face"],["🐉","龙","dragon"],["🦕","蜥蜴类","sauropod"],["🦖","霸王龙","T-Rex"],["🐳","喷水的鲸","spouting whale"],["🐋","鲸鱼","whale"],["🐬","海豚","dolphin"],["🫍","虎鲸","orca"],["🦭","海豹","seal"],["🐟️","鱼","fish"],["🐠","热带鱼","tropical fish"],["🐡","河豚","blowfish"],["🦈","鲨鱼","shark"],["🐙","章鱼","octopus"],["🐚","海螺","spiral shell"],["🪸","珊瑚","coral"],["🪼","水母","jellyfish"],["🦀","蟹","crab"],["🦞","龙虾","lobster"],["🦐","虾","shrimp"],["🦑","乌贼","squid"],["🦪","牡蛎","oyster"],["🐌","蜗牛","snail"],["🦋","蝴蝶","butterfly"],["🐛","毛毛虫","bug"],["🐜","蚂蚁","ant"],["🐝","蜜蜂","honeybee"],["🪲","甲虫","beetle"],["🐞","瓢虫","lady beetle"],["🦗","蟋蟀","cricket"],["🪳","蟑螂","cockroach"],["🕷️","蜘蛛","spider"],["🕸️","蜘蛛网","spider web"],["🦂","蝎子","scorpion"],["🦟","蚊子","mosquito"],["🪰","苍蝇","fly"],["🪱","蠕虫","worm"],["🦠","细菌","microbe"],["💐","花束","bouquet"],["🌸","樱花","cherry blossom"],["💮","白花","white flower"],["🪷","莲花","lotus"],["🏵️","圆形花饰","rosette"],["🌹","玫瑰","rose"],["🥀","枯萎的花","wilted flower"],["🌺","芙蓉","hibiscus"],["🌻","向日葵","sunflower"],["🌼","开花","blossom"],["🌷","郁金香","tulip"],["🪻","风信子","hyacinth"],["🌱","幼苗","seedling"],["🪴","盆栽植物","potted plant"],["🌲","松树","evergreen tree"],["🌳","落叶树","deciduous tree"],["🌴","棕榈树","palm tree"],["🌵","仙人掌","cactus"],["🌾","稻子","sheaf of rice"],["🌿","药草","herb"],["☘️","三叶草","shamrock"],["🍀","四叶草","four leaf clover"],["🍁","枫叶","maple leaf"],["🍂","落叶","fallen leaf"],["🍃","风吹叶落","leaf fluttering in wind"],["🪹","空巢","empty nest"],["🪺","有蛋的巢","nest with eggs"],["🍄","蘑菇","mushroom"],["🪾","无叶树","leafless tree"]]},{"id":"food","label":"饮食","enLabel":"Food","items":[["🍇","葡萄","grapes"],["🍈","甜瓜","melon"],["🍉","西瓜","watermelon"],["🍊","橘子","tangerine"],["🍋","柠檬","lemon"],["🍋‍🟩","青柠","lime"],["🍌","香蕉","banana"],["🍍","菠萝","pineapple"],["🥭","芒果","mango"],["🍎","红苹果","red apple"],["🍏","青苹果","green apple"],["🍐","梨","pear"],["🍑","桃","peach"],["🍒","樱桃","cherries"],["🍓","草莓","strawberry"],["🫐","蓝莓","blueberries"],["🥝","猕猴桃","kiwi fruit"],["🍅","西红柿","tomato"],["🫒","橄榄","olive"],["🥥","椰子","coconut"],["🥑","鳄梨","avocado"],["🍆","茄子","eggplant"],["🥔","土豆","potato"],["🥕","胡萝卜","carrot"],["🌽","玉米","ear of corn"],["🌶️","红辣椒","hot pepper"],["🫑","灯笼椒","bell pepper"],["🥒","黄瓜","cucumber"],["🥬","绿叶蔬菜","leafy green"],["🥦","西兰花","broccoli"],["🧄","蒜","garlic"],["🧅","洋葱","onion"],["🥜","花生","peanuts"],["🫘","豆","beans"],["🌰","栗子","chestnut"],["🫚","姜","ginger root"],["🫛","豌豆荚","pea pod"],["🍄‍🟫","褐色蘑菇","brown mushroom"],["🫜","根菜","root vegetable"],["🍞","面包","bread"],["🥐","羊角面包","croissant"],["🥖","法式长棍面包","baguette bread"],["🫓","扁面包","flatbread"],["🥨","椒盐卷饼","pretzel"],["🥯","面包圈","bagel"],["🥞","烙饼","pancakes"],["🧇","华夫饼","waffle"],["🧀","芝士","cheese wedge"],["🍖","排骨","meat on bone"],["🍗","家禽的腿","poultry leg"],["🥩","肉块","cut of meat"],["🥓","培根","bacon"],["🍔","汉堡","hamburger"],["🍟","薯条","french fries"],["🍕","披萨","pizza"],["🌭","热狗","hot dog"],["🥪","三明治","sandwich"],["🌮","墨西哥卷饼","taco"],["🌯","墨西哥玉米煎饼","burrito"],["🫔","墨西哥粽子","tamale"],["🥙","夹心饼","stuffed flatbread"],["🧆","炸豆丸子","falafel"],["🥚","蛋","egg"],["🍳","煎蛋","cooking"],["🥘","装有食物的浅底锅","shallow pan of food"],["🍲","一锅食物","pot of food"],["🫕","奶酪火锅","fondue"],["🥣","碗勺","bowl with spoon"],["🥗","绿色沙拉","green salad"],["🍿","爆米花","popcorn"],["🧈","黄油","butter"],["🧂","盐","salt"],["🥫","罐头食品","canned food"],["🍱","盒饭","bento box"],["🍘","米饼","rice cracker"],["🍙","饭团","rice ball"],["🍚","米饭","cooked rice"],["🍛","咖喱饭","curry rice"],["🍜","面条","steaming bowl"],["🍝","意粉","spaghetti"],["🍠","烤红薯","roasted sweet potato"],["🍢","关东煮","oden"],["🍣","寿司","sushi"],["🍤","天妇罗","fried shrimp"],["🍥","鱼板","fish cake with swirl"],["🥮","月饼","moon cake"],["🍡","团子","dango"],["🥟","饺子","dumpling"],["🥠","幸运饼干","fortune cookie"],["🥡","外卖盒","takeout box"],["🍦","圆筒冰激凌","soft ice cream"],["🍧","刨冰","shaved ice"],["🍨","冰淇淋","ice cream"],["🍩","甜甜圈","doughnut"],["🍪","饼干","cookie"],["🎂","生日蛋糕","birthday cake"],["🍰","水果蛋糕","shortcake"],["🧁","纸杯蛋糕","cupcake"],["🥧","派","pie"],["🍫","巧克力","chocolate bar"],["🍬","糖","candy"],["🍭","棒棒糖","lollipop"],["🍮","奶黄","custard"],["🍯","蜂蜜","honey pot"],["🍼","奶瓶","baby bottle"],["🥛","一杯奶","glass of milk"],["☕️","热饮","hot beverage"],["🫖","茶壶","teapot"],["🍵","热茶","teacup without handle"],["🍶","清酒","sake"],["🍾","开香槟","bottle with popping cork"],["🍷","葡萄酒","wine glass"],["🍸️","鸡尾酒","cocktail glass"],["🍹","热带水果饮料","tropical drink"],["🍺","啤酒","beer mug"],["🍻","干杯","clinking beer mugs"],["🥂","碰杯","clinking glasses"],["🥃","平底杯","tumbler glass"],["🫗","倾倒液体","pouring liquid"],["🥤","带吸管杯","cup with straw"],["🧋","珍珠奶茶","bubble tea"],["🧃","饮料盒","beverage box"],["🧉","马黛茶","mate"],["🧊","冰块","ice"],["🥢","筷子","chopsticks"],["🍽️","餐具","fork and knife with plate"],["🍴","刀叉","fork and knife"],["🥄","匙","spoon"],["🔪","菜刀","kitchen knife"],["🫙","罐","jar"],["🏺","双耳瓶","amphora"]]},{"id":"travel","label":"旅行","enLabel":"Travel","items":[["🌍️","地球上的欧洲非洲","globe showing Europe-Africa"],["🌎️","地球上的美洲","globe showing Americas"],["🌏️","地球上的亚洲澳洲","globe showing Asia-Australia"],["🌐","带经纬线的地球","globe with meridians"],["🗺️","世界地图","world map"],["🗾","日本地图","map of Japan"],["🧭","指南针","compass"],["🏔️","雪山","snow-capped mountain"],["⛰️","山","mountain"],["🛘","山体滑坡","landslide"],["🌋","火山","volcano"],["🗻","富士山","mount fuji"],["🏕️","露营","camping"],["🏖️","沙滩伞","beach with umbrella"],["🏜️","沙漠","desert"],["🏝️","无人荒岛","desert island"],["🏞️","国家公园","national park"],["🏟️","体育馆","stadium"],["🏛️","古典建筑","classical building"],["🏗️","施工","building construction"],["🧱","砖","brick"],["🪨","岩石","rock"],["🪵","木头","wood"],["🛖","小屋","hut"],["🏘️","房屋建筑","houses"],["🏚️","废墟","derelict house"],["🏠️","房子","house"],["🏡","别墅","house with garden"],["🏢","办公楼","office building"],["🏣","日本邮局","Japanese post office"],["🏤","邮局","post office"],["🏥","医院","hospital"],["🏦","银行","bank"],["🏨","酒店","hotel"],["🏩","情人酒店","love hotel"],["🏪","便利店","convenience store"],["🏫","学校","school"],["🏬","商场","department store"],["🏭️","工厂","factory"],["🏯","日本城堡","Japanese castle"],["🏰","欧洲城堡","castle"],["💒","婚礼","wedding"],["🗼","东京塔","Tokyo tower"],["🗽","自由女神像","Statue of Liberty"],["⛪️","教堂","church"],["🕌","清真寺","mosque"],["🛕","印度寺庙","hindu temple"],["🕍","犹太教堂","synagogue"],["⛩️","神社","shinto shrine"],["🕋","克尔白","kaaba"],["⛲️","喷泉","fountain"],["⛺️","帐篷","tent"],["🌁","有雾","foggy"],["🌃","夜晚","night with stars"],["🏙️","城市风光","cityscape"],["🌄","山顶日出","sunrise over mountains"],["🌅","日出","sunrise"],["🌆","城市黄昏","cityscape at dusk"],["🌇","日落","sunset"],["🌉","夜幕下的桥","bridge at night"],["♨️","温泉","hot springs"],["🎠","旋转木马","carousel horse"],["🛝","游乐场滑梯","playground slide"],["🎡","摩天轮","ferris wheel"],["🎢","过山车","roller coaster"],["💈","理发店","barber pole"],["🎪","马戏团帐篷","circus tent"],["🚂","蒸汽火车","locomotive"],["🚃","轨道车","railway car"],["🚄","高速列车","high-speed train"],["🚅","子弹头高速列车","bullet train"],["🚆","火车","train"],["🚇️","地铁","metro"],["🚈","轻轨","light rail"],["🚉","车站","station"],["🚊","路面电车","tram"],["🚝","单轨","monorail"],["🚞","山区铁路","mountain railway"],["🚋","有轨电车","tram car"],["🚌","公交车","bus"],["🚍️","迎面驶来的公交车","oncoming bus"],["🚎","无轨电车","trolleybus"],["🚐","小巴","minibus"],["🚑️","救护车","ambulance"],["🚒","消防车","fire engine"],["🚓","警车","police car"],["🚔️","迎面驶来的警车","oncoming police car"],["🚕","出租车","taxi"],["🚖","迎面驶来的出租车","oncoming taxi"],["🚗","汽车","automobile"],["🚘️","迎面驶来的汽车","oncoming automobile"],["🚙","运动型多用途车","sport utility vehicle"],["🛻","敞蓬小型载货卡车","pickup truck"],["🚚","货车","delivery truck"],["🚛","铰接式货车","articulated lorry"],["🚜","拖拉机","tractor"],["🏎️","赛车","racing car"],["🏍️","摩托车","motorcycle"],["🛵","小型摩托车","motor scooter"],["🦽","手动轮椅","manual wheelchair"],["🦼","电动轮椅","motorized wheelchair"],["🛺","三轮摩托车","auto rickshaw"],["🚲️","自行车","bicycle"],["🛴","滑板车","kick scooter"],["🛹","滑板","skateboard"],["🛼","四轮滑冰鞋","roller skate"],["🚏","公交车站","bus stop"],["🛣️","高速公路","motorway"],["🛤️","铁轨","railway track"],["🛢️","石油桶","oil drum"],["⛽️","油泵","fuel pump"],["🛞","车轮","wheel"],["🚨","警车灯","police car light"],["🚥","横向的红绿灯","horizontal traffic light"],["🚦","纵向的红绿灯","vertical traffic light"],["🛑","停止标志","stop sign"],["🚧","路障","construction"],["⚓️","锚","anchor"],["🛟","救生圈","ring buoy"],["⛵️","帆船","sailboat"],["🛶","独木舟","canoe"],["🚤","快艇","speedboat"],["🛳️","客轮","passenger ship"],["⛴️","渡轮","ferry"],["🛥️","摩托艇","motor boat"],["🚢","船","ship"],["✈️","飞机","airplane"],["🛩️","小型飞机","small airplane"],["🛫","航班起飞","airplane departure"],["🛬","航班降落","airplane arrival"],["🪂","降落伞","parachute"],["💺","座位","seat"],["🚁","直升机","helicopter"],["🚟","空轨","suspension railway"],["🚠","缆车","mountain cableway"],["🚡","索道","aerial tramway"],["🛰️","卫星","satellite"],["🚀","火箭","rocket"],["🛸","飞碟","flying saucer"],["🛎️","服务铃","bellhop bell"],["🧳","行李箱","luggage"],["⌛️","沙漏","hourglass done"],["⏳️","沙正往下流的沙漏","hourglass not done"],["⌚️","手表","watch"],["⏰️","闹钟","alarm clock"],["⏱️","秒表","stopwatch"],["⏲️","定时器","timer clock"],["🕰️","座钟","mantelpiece clock"],["🕛️","十二点","twelve o’clock"],["🕧️","十二点半","twelve-thirty"],["🕐️","一点","one o’clock"],["🕜️","一点半","one-thirty"],["🕑️","两点","two o’clock"],["🕝️","两点半","two-thirty"],["🕒️","三点","three o’clock"],["🕞️","三点半","three-thirty"],["🕓️","四点","four o’clock"],["🕟️","四点半","four-thirty"],["🕔️","五点","five o’clock"],["🕠️","五点半","five-thirty"],["🕕️","六点","six o’clock"],["🕡️","六点半","six-thirty"],["🕖️","七点","seven o’clock"],["🕢️","七点半","seven-thirty"],["🕗️","八点","eight o’clock"],["🕣️","八点半","eight-thirty"],["🕘️","九点","nine o’clock"],["🕤️","九点半","nine-thirty"],["🕙️","十点","ten o’clock"],["🕥️","十点半","ten-thirty"],["🕚️","十一点","eleven o’clock"],["🕦️","十一点半","eleven-thirty"],["🌑","朔月","new moon"],["🌒","蛾眉月","waxing crescent moon"],["🌓","上弦月","first quarter moon"],["🌔","盈凸月","waxing gibbous moon"],["🌕️","满月","full moon"],["🌖","亏凸月","waning gibbous moon"],["🌗","下弦月","last quarter moon"],["🌘","残月","waning crescent moon"],["🌙","弯月","crescent moon"],["🌚","微笑的朔月","new moon face"],["🌛","微笑的上弦月","first quarter moon face"],["🌜️","微笑的下弦月","last quarter moon face"],["🌡️","温度计","thermometer"],["☀️","太阳","sun"],["🌝","微笑的月亮","full moon face"],["🌞","微笑的太阳","sun with face"],["🪐","有环行星","ringed planet"],["⭐️","星星","star"],["🌟","闪亮的星星","glowing star"],["🌠","流星","shooting star"],["🌌","银河","milky way"],["☁️","云","cloud"],["⛅️","阴","sun behind cloud"],["⛈️","雷阵雨","cloud with lightning and rain"],["🌤️","晴偶有云","sun behind small cloud"],["🌥️","多云","sun behind large cloud"],["🌦️","晴转雨","sun behind rain cloud"],["🌧️","下雨","cloud with rain"],["🌨️","下雪","cloud with snow"],["🌩️","打雷","cloud with lightning"],["🌪️","龙卷风","tornado"],["🌫️","雾","fog"],["🌬️","大风","wind face"],["🌀","台风","cyclone"],["🌈","彩虹","rainbow"],["🌂","收起的伞","closed umbrella"],["☂️","伞","umbrella"],["☔️","雨伞","umbrella with rain drops"],["⛱️","阳伞","umbrella on ground"],["⚡️","高压","high voltage"],["❄️","雪花","snowflake"],["☃️","雪与雪人","snowman"],["⛄️","雪人","snowman without snow"],["☄️","彗星","comet"],["🔥","火焰","fire"],["💧","水滴","droplet"],["🌊","浪花","water wave"]]},{"id":"activities","label":"活动","enLabel":"Activities","items":[["🎃","南瓜灯","jack-o-lantern"],["🎄","圣诞树","Christmas tree"],["🎆","焰火","fireworks"],["🎇","烟花","sparkler"],["🧨","爆竹","firecracker"],["✨️","闪亮","sparkles"],["🎈","气球","balloon"],["🎉","拉炮彩带","party popper"],["🎊","五彩纸屑球","confetti ball"],["🎋","七夕树","tanabata tree"],["🎍","门松","pine decoration"],["🎎","日本人形","Japanese dolls"],["🎏","鲤鱼旗","carp streamer"],["🎐","风铃","wind chime"],["🎑","赏月","moon viewing ceremony"],["🧧","红包","red envelope"],["🎀","蝴蝶结","ribbon"],["🎁","礼物","wrapped gift"],["🎗️","提示丝带","reminder ribbon"],["🎟️","入场券","admission tickets"],["🎫","票","ticket"],["🎖️","军功章","military medal"],["🏆️","奖杯","trophy"],["🏅","奖牌","sports medal"],["🥇","金牌","1st place medal"],["🥈","银牌","2nd place medal"],["🥉","铜牌","3rd place medal"],["⚽️","足球","soccer ball"],["⚾️","棒球","baseball"],["🥎","垒球","softball"],["🏀","篮球","basketball"],["🏐","排球","volleyball"],["🏈","美式橄榄球","american football"],["🏉","英式橄榄球","rugby football"],["🎾","网球","tennis"],["🥏","飞盘","flying disc"],["🎳","保龄球","bowling"],["🏏","板球","cricket game"],["🏑","曲棍球","field hockey"],["🏒","冰球","ice hockey"],["🥍","袋棍球","lacrosse"],["🏓","乒乓球","ping pong"],["🏸","羽毛球","badminton"],["🥊","拳击手套","boxing glove"],["🥋","练武服","martial arts uniform"],["🥅","球门","goal net"],["⛳️","高尔夫球洞","flag in hole"],["⛸️","滑冰","ice skate"],["🎣","钓鱼竿","fishing pole"],["🤿","潜水面罩","diving mask"],["🎽","运动背心","running shirt"],["🎿","滑雪","skis"],["🛷","雪橇","sled"],["🥌","冰壶","curling stone"],["🎯","正中靶心的飞镖","bullseye"],["🪀","悠悠球","yo-yo"],["🪁","风筝","kite"],["🔫","水枪","water pistol"],["🎱","台球","pool 8 ball"],["🔮","水晶球","crystal ball"],["🪄","魔棒","magic wand"],["🎮️","游戏手柄","video game"],["🕹️","游戏操控杆","joystick"],["🎰","老虎机","slot machine"],["🎲","骰子","game die"],["🧩","拼图","puzzle piece"],["🧸","泰迪熊","teddy bear"],["🪅","彩罐","piñata"],["🪩","镜球","mirror ball"],["🪆","套娃","nesting dolls"],["♠️","黑桃","spade suit"],["♥️","红桃","heart suit"],["♦️","方片","diamond suit"],["♣️","梅花","club suit"],["♟️","兵","chess pawn"],["🃏","大小王","joker"],["🀄️","红中","mahjong red dragon"],["🎴","花札","flower playing cards"],["🎭️","表演艺术","performing arts"],["🖼️","带框的画","framed picture"],["🎨","调色盘","artist palette"],["🧵","线","thread"],["🪡","缝合针","sewing needle"],["🧶","毛线","yarn"],["🪢","结","knot"]]},{"id":"objects","label":"物品","enLabel":"Objects","items":[["👓️","眼镜","glasses"],["🕶️","墨镜","sunglasses"],["🥽","护目镜","goggles"],["🥼","白大褂","lab coat"],["🦺","救生衣","safety vest"],["👔","领带","necktie"],["👕","T恤","t-shirt"],["👖","牛仔裤","jeans"],["🧣","围巾","scarf"],["🧤","手套","gloves"],["🧥","外套","coat"],["🧦","袜子","socks"],["👗","连衣裙","dress"],["👘","和服","kimono"],["🥻","纱丽","sari"],["🩱","连体泳衣","one-piece swimsuit"],["🩲","三角裤","briefs"],["🩳","短裤","shorts"],["👙","比基尼","bikini"],["👚","女装","woman’s clothes"],["🪭","折扇","folding hand fan"],["👛","钱包","purse"],["👜","手提包","handbag"],["👝","手袋","clutch bag"],["🛍️","购物袋","shopping bags"],["🎒","书包","backpack"],["🩴","夹趾凉鞋","thong sandal"],["👞","男鞋","man’s shoe"],["👟","跑鞋","running shoe"],["🥾","登山鞋","hiking boot"],["🥿","平底鞋","flat shoe"],["👠","高跟鞋","high-heeled shoe"],["👡","女式凉鞋","woman’s sandal"],["🩰","芭蕾舞鞋","ballet shoes"],["👢","女靴","woman’s boot"],["🪮","发夹","hair pick"],["👑","皇冠","crown"],["👒","女帽","woman’s hat"],["🎩","礼帽","top hat"],["🎓️","毕业帽","graduation cap"],["🧢","鸭舌帽","billed cap"],["🪖","军用头盔","military helmet"],["⛑️","白十字头盔","rescue worker’s helmet"],["📿","念珠","prayer beads"],["💄","唇膏","lipstick"],["💍","戒指","ring"],["💎","宝石","gem stone"],["🔇","已静音的扬声器","muted speaker"],["🔈️","低音量的扬声器","speaker low volume"],["🔉","中等音量的扬声器","speaker medium volume"],["🔊","高音量的扬声器","speaker high volume"],["📢","喇叭","loudspeaker"],["📣","扩音器","megaphone"],["📯","邮号","postal horn"],["🔔","铃铛","bell"],["🔕","禁止响铃","bell with slash"],["🎼","乐谱","musical score"],["🎵","音符","musical note"],["🎶","多个音符","musical notes"],["🎙️","录音室麦克风","studio microphone"],["🎚️","电平滑块","level slider"],["🎛️","控制旋钮","control knobs"],["🎤","麦克风","microphone"],["🎧️","耳机","headphone"],["📻️","收音机","radio"],["🎷","萨克斯管","saxophone"],["🎺","小号","trumpet"],["🪊","长号","trombone"],["🪗","手风琴","accordion"],["🎸","吉他","guitar"],["🎹","音乐键盘","musical keyboard"],["🎻","小提琴","violin"],["🪕","班卓琴","banjo"],["🥁","鼓","drum"],["🪘","长鼓","long drum"],["🪇","沙球","maracas"],["🪈","长笛","flute"],["🪉","竖琴","harp"],["📱","手机","mobile phone"],["📲","带有箭头的手机","mobile phone with arrow"],["☎️","电话","telephone"],["📞","电话听筒","telephone receiver"],["📟️","寻呼机","pager"],["📠","传真机","fax machine"],["🔋","电池","battery"],["🪫","电池电量不足","low battery"],["🔌","电源插头","electric plug"],["💻️","笔记本电脑","laptop"],["🖥️","台式电脑","desktop computer"],["🖨️","打印机","printer"],["⌨️","键盘","keyboard"],["🖱️","电脑鼠标","computer mouse"],["🖲️","轨迹球","trackball"],["💽","电脑光盘","computer disk"],["💾","软盘","floppy disk"],["💿️","光盘","optical disk"],["📀","DVD","dvd"],["🧮","算盘","abacus"],["🎥","电影摄影机","movie camera"],["🎞️","影片帧","film frames"],["📽️","电影放映机","film projector"],["🎬️","场记板","clapper board"],["📺️","电视机","television"],["📷️","相机","camera"],["📸","开闪光灯的相机","camera with flash"],["📹️","摄像机","video camera"],["📼","录像带","videocassette"],["🔍️","左斜的放大镜","magnifying glass tilted left"],["🔎","右斜的放大镜","magnifying glass tilted right"],["🕯️","蜡烛","candle"],["💡","灯泡","light bulb"],["🔦","手电筒","flashlight"],["🏮","红灯笼","red paper lantern"],["🪔","印度油灯","diya lamp"],["📔","精装笔记本","notebook with decorative cover"],["📕","合上的书本","closed book"],["📖","打开的书本","open book"],["📗","绿色书本","green book"],["📘","蓝色书本","blue book"],["📙","橙色书本","orange book"],["📚️","书","books"],["📓","笔记本","notebook"],["📒","账本","ledger"],["📃","带卷边的页面","page with curl"],["📜","卷轴","scroll"],["📄","文件","page facing up"],["📰","报纸","newspaper"],["🗞️","报纸卷","rolled-up newspaper"],["📑","标签页","bookmark tabs"],["🔖","书签","bookmark"],["🏷️","标签","label"],["🪙","硬币","coin"],["💰️","钱袋","money bag"],["🪎","宝箱","treasure chest"],["💴","日元","yen banknote"],["💵","美元","dollar banknote"],["💶","欧元","euro banknote"],["💷","英镑","pound banknote"],["💸","长翅膀的钱","money with wings"],["💳️","信用卡","credit card"],["🧾","收据","receipt"],["💹","趋势向上且带有日元符号的图表","chart increasing with yen"],["✉️","信封","envelope"],["📧","电子邮件","e-mail"],["📨","来信","incoming envelope"],["📩","收邮件","envelope with arrow"],["📤️","发件箱","outbox tray"],["📥️","收件箱","inbox tray"],["📦️","包裹","package"],["📫️","有待收信件","closed mailbox with raised flag"],["📪️","无待收信件","closed mailbox with lowered flag"],["📬️","有新信件","open mailbox with raised flag"],["📭️","无新信件","open mailbox with lowered flag"],["📮","邮筒","postbox"],["🗳️","投票箱","ballot box with ballot"],["✏️","铅笔","pencil"],["✒️","钢笔尖","black nib"],["🖋️","钢笔","fountain pen"],["🖊️","笔","pen"],["🖌️","画笔","paintbrush"],["🖍️","蜡笔","crayon"],["📝","备忘录","memo"],["💼","公文包","briefcase"],["📁","文件夹","file folder"],["📂","打开的文件夹","open file folder"],["🗂️","索引分隔文件夹","card index dividers"],["📅","日历","calendar"],["📆","手撕日历","tear-off calendar"],["🗒️","线圈本","spiral notepad"],["🗓️","线圈日历","spiral calendar"],["📇","卡片索引","card index"],["📈","趋势向上的图表","chart increasing"],["📉","趋势向下的图表","chart decreasing"],["📊","条形图","bar chart"],["📋️","剪贴板","clipboard"],["📌","图钉","pushpin"],["📍","圆图钉","round pushpin"],["📎","回形针","paperclip"],["🖇️","连起来的两个回形针","linked paperclips"],["📏","直尺","straight ruler"],["📐","三角尺","triangular ruler"],["✂️","剪刀","scissors"],["🗃️","卡片盒","card file box"],["🗄️","文件柜","file cabinet"],["🗑️","垃圾桶","wastebasket"],["🔒️","合上的锁","locked"],["🔓️","打开的锁","unlocked"],["🔏","墨水笔和锁","locked with pen"],["🔐","钥匙和锁","locked with key"],["🔑","钥匙","key"],["🗝️","老式钥匙","old key"],["🔨","锤子","hammer"],["🪓","斧头","axe"],["⛏️","铁镐","pick"],["⚒️","锤子与镐","hammer and pick"],["🛠️","锤子与扳手","hammer and wrench"],["🗡️","匕首","dagger"],["⚔️","交叉放置的剑","crossed swords"],["💣️","炸弹","bomb"],["🪃","回旋镖","boomerang"],["🏹","弓和箭","bow and arrow"],["🛡️","盾牌","shield"],["🪚","木工锯","carpentry saw"],["🔧","扳手","wrench"],["🪛","螺丝刀","screwdriver"],["🔩","螺母与螺栓","nut and bolt"],["⚙️","齿轮","gear"],["🗜️","夹钳","clamp"],["⚖️","天平","balance scale"],["🦯","盲杖","white cane"],["🔗","链接","link"],["⛓️‍💥","断链","broken chain"],["⛓️","链条","chains"],["🪝","挂钩","hook"],["🧰","工具箱","toolbox"],["🧲","磁铁","magnet"],["🪜","梯子","ladder"],["🪏","铲","shovel"],["⚗️","蒸馏器","alembic"],["🧪","试管","test tube"],["🧫","培养皿","petri dish"],["🧬","DNA","dna"],["🔬","显微镜","microscope"],["🔭","望远镜","telescope"],["📡","卫星天线","satellite antenna"],["💉","注射器","syringe"],["🩸","血滴","drop of blood"],["💊","药丸","pill"],["🩹","创可贴","adhesive bandage"],["🩼","拐杖","crutch"],["🩺","听诊器","stethoscope"],["🩻","X射线","x-ray"],["🚪","门","door"],["🛗","电梯","elevator"],["🪞","镜子","mirror"],["🪟","窗户","window"],["🛏️","床","bed"],["🛋️","沙发和灯","couch and lamp"],["🪑","椅子","chair"],["🚽","马桶","toilet"],["🪠","活塞","plunger"],["🚿","淋浴","shower"],["🛁","浴缸","bathtub"],["🪤","捕鼠器","mouse trap"],["🪒","剃须刀","razor"],["🧴","乳液瓶","lotion bottle"],["🧷","安全别针","safety pin"],["🧹","扫帚","broom"],["🧺","筐","basket"],["🧻","卷纸","roll of paper"],["🪣","桶","bucket"],["🧼","皂","soap"],["🫧","气泡","bubbles"],["🪥","牙刷","toothbrush"],["🧽","海绵","sponge"],["🧯","灭火器","fire extinguisher"],["🛒","购物车","shopping cart"],["🚬","香烟","cigarette"],["⚰️","棺材","coffin"],["🪦","墓碑","headstone"],["⚱️","骨灰缸","funeral urn"],["🧿","纳扎尔护身符","nazar amulet"],["🪬","法蒂玛之手","hamsa"],["🗿","摩埃","moai"],["🪧","标语牌","placard"],["🪪","身份证","identification card"]]},{"id":"symbols","label":"符号","enLabel":"Symbols","items":[["🏧","取款机","ATM sign"],["🚮","倒垃圾","litter in bin sign"],["🚰","饮用水","potable water"],["♿️","轮椅标识","wheelchair symbol"],["🚹️","男厕","men’s room"],["🚺️","女厕","women’s room"],["🚻","卫生间","restroom"],["🚼️","宝宝","baby symbol"],["🚾","厕所","water closet"],["🛂","护照检查","passport control"],["🛃","海关","customs"],["🛄","提取行李","baggage claim"],["🛅","寄存行李","left luggage"],["⚠️","警告","warning"],["🚸","儿童过街","children crossing"],["⛔️","禁止通行","no entry"],["🚫","禁止","prohibited"],["🚳","禁止自行车","no bicycles"],["🚭️","禁止吸烟","no smoking"],["🚯","禁止乱扔垃圾","no littering"],["🚱","非饮用水","non-potable water"],["🚷","禁止行人通行","no pedestrians"],["📵","禁止使用手机","no mobile phones"],["🔞","18禁","no one under eighteen"],["☢️","辐射","radioactive"],["☣️","生物危害","biohazard"],["⬆️","向上箭头","up arrow"],["↗️","右上箭头","up-right arrow"],["➡️","向右箭头","right arrow"],["↘️","右下箭头","down-right arrow"],["⬇️","向下箭头","down arrow"],["↙️","左下箭头","down-left arrow"],["⬅️","向左箭头","left arrow"],["↖️","左上箭头","up-left arrow"],["↕️","上下箭头","up-down arrow"],["↔️","左右箭头","left-right arrow"],["↩️","右转弯箭头","right arrow curving left"],["↪️","左转弯箭头","left arrow curving right"],["⤴️","右上弯箭头","right arrow curving up"],["⤵️","右下弯箭头","right arrow curving down"],["🔃","顺时针垂直箭头","clockwise vertical arrows"],["🔄","逆时针箭头按钮","counterclockwise arrows button"],["🔙","返回箭头","BACK arrow"],["🔚","结束箭头","END arrow"],["🔛","ON! 箭头","ON! arrow"],["🔜","SOON 箭头","SOON arrow"],["🔝","置顶","TOP arrow"],["🛐","宗教场所","place of worship"],["⚛️","原子符号","atom symbol"],["🕉️","奥姆","om"],["✡️","六芒星","star of David"],["☸️","法轮","wheel of dharma"],["☯️","阴阳","yin yang"],["✝️","十字架","latin cross"],["☦️","东正教十字架","orthodox cross"],["☪️","星月","star and crescent"],["☮️","和平符号","peace symbol"],["🕎","烛台","menorah"],["🔯","带中间点的六芒星","dotted six-pointed star"],["🪯","坎达","khanda"],["♈️","白羊座","Aries"],["♉️","金牛座","Taurus"],["♊️","双子座","Gemini"],["♋️","巨蟹座","Cancer"],["♌️","狮子座","Leo"],["♍️","处女座","Virgo"],["♎️","天秤座","Libra"],["♏️","天蝎座","Scorpio"],["♐️","射手座","Sagittarius"],["♑️","摩羯座","Capricorn"],["♒️","水瓶座","Aquarius"],["♓️","双鱼座","Pisces"],["⛎️","蛇夫座","Ophiuchus"],["🔀","随机播放音轨按钮","shuffle tracks button"],["🔁","重复按钮","repeat button"],["🔂","重复一次按钮","repeat single button"],["▶️","播放按钮","play button"],["⏩️","快进按钮","fast-forward button"],["⏭️","下一个音轨按钮","next track button"],["⏯️","播放或暂停按钮","play or pause button"],["◀️","倒退按钮","reverse button"],["⏪️","快退按钮","fast reverse button"],["⏮️","上一个音轨按钮","last track button"],["🔼","向上三角形按钮","upwards button"],["⏫️","快速上升按钮","fast up button"],["🔽","向下三角形按钮","downwards button"],["⏬️","快速下降按钮","fast down button"],["⏸️","暂停按钮","pause button"],["⏹️","停止按钮","stop button"],["⏺️","录制按钮","record button"],["⏏️","推出按钮","eject button"],["🎦","电影院","cinema"],["🔅","低亮度按钮","dim button"],["🔆","高亮度按钮","bright button"],["📶","信号强度条","antenna bars"],["🛜","无线","wireless"],["📳","振动模式","vibration mode"],["📴","手机关机","mobile phone off"],["♀️","女性符号","female sign"],["♂️","男性符号","male sign"],["⚧️","跨性别符号","transgender symbol"],["✖️","乘","multiply"],["➕️","加","plus"],["➖️","减","minus"],["➗️","除","divide"],["🟰","粗等号","heavy equals sign"],["♾️","无穷大","infinity"],["‼️","双感叹号","double exclamation mark"],["⁉️","感叹疑问号","exclamation question mark"],["❓️","红色问号","red question mark"],["❔️","白色问号","white question mark"],["❕️","白色感叹号","white exclamation mark"],["❗️","红色感叹号","red exclamation mark"],["〰️","波浪型破折号","wavy dash"],["💱","货币兑换","currency exchange"],["💲","粗美元符号","heavy dollar sign"],["⚕️","医疗标志","medical symbol"],["♻️","回收标志","recycling symbol"],["⚜️","百合花饰","fleur-de-lis"],["🔱","三叉戟徽章","trident emblem"],["📛","姓名牌","name badge"],["🔰","日本新手驾驶标志","Japanese symbol for beginner"],["⭕️","红色空心圆圈","hollow red circle"],["✅️","勾号按钮","check mark button"],["☑️","勾选框","check box with check"],["✔️","勾号","check mark"],["❌️","叉号","cross mark"],["❎️","叉号按钮","cross mark button"],["➰️","卷曲环","curly loop"],["➿️","双卷曲环","double curly loop"],["〽️","庵点","part alternation mark"],["✳️","八轮辐星号","eight-spoked asterisk"],["✴️","八角星","eight-pointed star"],["❇️","火花","sparkle"],["©️","版权","copyright"],["®️","注册","registered"],["™️","商标","trade mark"],["🫟","泼溅","splatter"],["#️⃣","按键: #","keycap: #"],["*️⃣","按键: *","keycap: *"],["0️⃣","按键: 0","keycap: 0"],["1️⃣","按键: 1","keycap: 1"],["2️⃣","按键: 2","keycap: 2"],["3️⃣","按键: 3","keycap: 3"],["4️⃣","按键: 4","keycap: 4"],["5️⃣","按键: 5","keycap: 5"],["6️⃣","按键: 6","keycap: 6"],["7️⃣","按键: 7","keycap: 7"],["8️⃣","按键: 8","keycap: 8"],["9️⃣","按键: 9","keycap: 9"],["🔟","按键: 10","keycap: 10"],["🔠","输入大写拉丁字母","input latin uppercase"],["🔡","输入小写拉丁字母","input latin lowercase"],["🔢","输入数字","input numbers"],["🔣","输入符号","input symbols"],["🔤","输入拉丁字母","input latin letters"],["🅰️","A型血","A button (blood type)"],["🆎","AB型血","AB button (blood type)"],["🅱️","B型血","B button (blood type)"],["🆑","CL按钮","CL button"],["🆒","cool按钮","COOL button"],["🆓","免费按钮","FREE button"],["ℹ️","信息","information"],["🆔","ID按钮","ID button"],["Ⓜ️","圆圈包围的M","circled M"],["🆕","new按钮","NEW button"],["🆖","NG按钮","NG button"],["🅾️","O 型血","O button (blood type)"],["🆗","OK按钮","OK button"],["🅿️","停车按钮","P button"],["🆘","SOS按钮","SOS button"],["🆙","up按钮","UP! button"],["🆚","VS按钮","VS button"],["🈁","日文的“这里”按钮","Japanese “here” button"],["🈂️","日文的“服务费”按钮","Japanese “service charge” button"],["🈷️","日文的“月总量”按钮","Japanese “monthly amount” button"],["🈶","日文的“收费”按钮","Japanese “not free of charge” button"],["🈯️","日文的“预留”按钮","Japanese “reserved” button"],["🉐","日文的“议价”按钮","Japanese “bargain” button"],["🈹","日文的“打折”按钮","Japanese “discount” button"],["🈚️","日文的“免费”按钮","Japanese “free of charge” button"],["🈲","日文的“禁止”按钮","Japanese “prohibited” button"],["🉑","日文的“可接受”按钮","Japanese “acceptable” button"],["🈸","日文的“申请”按钮","Japanese “application” button"],["🈴","日文的“合格”按钮","Japanese “passing grade” button"],["🈳","日文的“有空位”按钮","Japanese “vacancy” button"],["㊗️","日文的“祝贺”按钮","Japanese “congratulations” button"],["㊙️","日文的“秘密”按钮","Japanese “secret” button"],["🈺","日文的“开始营业”按钮","Japanese “open for business” button"],["🈵","日文的“没有空位”按钮","Japanese “no vacancy” button"],["🔴","红色圆","red circle"],["🟠","橙色圆","orange circle"],["🟡","黄色圆","yellow circle"],["🟢","绿色圆","green circle"],["🔵","蓝色圆","blue circle"],["🟣","紫色圆","purple circle"],["🟤","棕色圆","brown circle"],["⚫️","黑色圆","black circle"],["⚪️","白色圆","white circle"],["🟥","红色方块","red square"],["🟧","橙色方块","orange square"],["🟨","黄色方块","yellow square"],["🟩","绿色方块","green square"],["🟦","蓝色方块","blue square"],["🟪","紫色方块","purple square"],["🟫","棕色方块","brown square"],["⬛️","黑线大方框","black large square"],["⬜️","白线大方框","white large square"],["◼️","黑色中方块","black medium square"],["◻️","白色中方块","white medium square"],["◾️","黑色中小方块","black medium-small square"],["◽️","白色中小方块","white medium-small square"],["▪️","黑色小方块","black small square"],["▫️","白色小方块","white small square"],["🔶","橙色大菱形","large orange diamond"],["🔷","蓝色大菱形","large blue diamond"],["🔸","橙色小菱形","small orange diamond"],["🔹","蓝色小菱形","small blue diamond"],["🔺","红色正三角","red triangle pointed up"],["🔻","红色倒三角","red triangle pointed down"],["💠","带圆点的菱形","diamond with a dot"],["🔘","单选按钮","radio button"],["🔳","白色方形按钮","white square button"],["🔲","黑色方形按钮","black square button"]]},{"id":"flags","label":"旗帜","enLabel":"Flags","items":[["🏁","黑白方格旗","chequered flag"],["🚩","三角旗","triangular flag"],["🎌","交叉旗","crossed flags"],["🏴","黑旗","black flag"],["🏳️","白旗","white flag"],["🏳️‍🌈","彩虹旗","rainbow flag"],["🏳️‍⚧️","跨性别旗","transgender flag"],["🏴‍☠️","海盗旗","pirate flag"],["🇦🇨","旗: 阿森松岛","flag: Ascension Island"],["🇦🇩","旗: 安道尔","flag: Andorra"],["🇦🇪","旗: 阿拉伯联合酋长国","flag: United Arab Emirates"],["🇦🇫","旗: 阿富汗","flag: Afghanistan"],["🇦🇬","旗: 安提瓜和巴布达","flag: Antigua & Barbuda"],["🇦🇮","旗: 安圭拉","flag: Anguilla"],["🇦🇱","旗: 阿尔巴尼亚","flag: Albania"],["🇦🇲","旗: 亚美尼亚","flag: Armenia"],["🇦🇴","旗: 安哥拉","flag: Angola"],["🇦🇶","旗: 南极洲","flag: Antarctica"],["🇦🇷","旗: 阿根廷","flag: Argentina"],["🇦🇸","旗: 美属萨摩亚","flag: American Samoa"],["🇦🇹","旗: 奥地利","flag: Austria"],["🇦🇺","旗: 澳大利亚","flag: Australia"],["🇦🇼","旗: 阿鲁巴","flag: Aruba"],["🇦🇽","旗: 奥兰群岛","flag: Åland Islands"],["🇦🇿","旗: 阿塞拜疆","flag: Azerbaijan"],["🇧🇦","旗: 波斯尼亚和黑塞哥维那","flag: Bosnia & Herzegovina"],["🇧🇧","旗: 巴巴多斯","flag: Barbados"],["🇧🇩","旗: 孟加拉国","flag: Bangladesh"],["🇧🇪","旗: 比利时","flag: Belgium"],["🇧🇫","旗: 布基纳法索","flag: Burkina Faso"],["🇧🇬","旗: 保加利亚","flag: Bulgaria"],["🇧🇭","旗: 巴林","flag: Bahrain"],["🇧🇮","旗: 布隆迪","flag: Burundi"],["🇧🇯","旗: 贝宁","flag: Benin"],["🇧🇱","旗: 圣巴泰勒米","flag: St. Barthélemy"],["🇧🇲","旗: 百慕大","flag: Bermuda"],["🇧🇳","旗: 文莱","flag: Brunei"],["🇧🇴","旗: 玻利维亚","flag: Bolivia"],["🇧🇶","旗: 荷属加勒比区","flag: Caribbean Netherlands"],["🇧🇷","旗: 巴西","flag: Brazil"],["🇧🇸","旗: 巴哈马","flag: Bahamas"],["🇧🇹","旗: 不丹","flag: Bhutan"],["🇧🇻","旗: 布韦岛","flag: Bouvet Island"],["🇧🇼","旗: 博茨瓦纳","flag: Botswana"],["🇧🇾","旗: 白俄罗斯","flag: Belarus"],["🇧🇿","旗: 伯利兹","flag: Belize"],["🇨🇦","旗: 加拿大","flag: Canada"],["🇨🇨","旗: 科科斯（基林）群岛","flag: Cocos (Keeling) Islands"],["🇨🇩","旗: 刚果（金）","flag: Congo - Kinshasa"],["🇨🇫","旗: 中非共和国","flag: Central African Republic"],["🇨🇬","旗: 刚果（布）","flag: Congo - Brazzaville"],["🇨🇭","旗: 瑞士","flag: Switzerland"],["🇨🇮","旗: 科特迪瓦","flag: Côte d’Ivoire"],["🇨🇰","旗: 库克群岛","flag: Cook Islands"],["🇨🇱","旗: 智利","flag: Chile"],["🇨🇲","旗: 喀麦隆","flag: Cameroon"],["🇨🇳","旗: 中国","flag: China"],["🇨🇴","旗: 哥伦比亚","flag: Colombia"],["🇨🇵","旗: 克利珀顿岛","flag: Clipperton Island"],["🇨🇶","旗: 萨克岛","flag: Sark"],["🇨🇷","旗: 哥斯达黎加","flag: Costa Rica"],["🇨🇺","旗: 古巴","flag: Cuba"],["🇨🇻","旗: 佛得角","flag: Cape Verde"],["🇨🇼","旗: 库拉索","flag: Curaçao"],["🇨🇽","旗: 圣诞岛","flag: Christmas Island"],["🇨🇾","旗: 塞浦路斯","flag: Cyprus"],["🇨🇿","旗: 捷克","flag: Czechia"],["🇩🇪","旗: 德国","flag: Germany"],["🇩🇬","旗: 迪戈加西亚岛","flag: Diego Garcia"],["🇩🇯","旗: 吉布提","flag: Djibouti"],["🇩🇰","旗: 丹麦","flag: Denmark"],["🇩🇲","旗: 多米尼克","flag: Dominica"],["🇩🇴","旗: 多米尼加共和国","flag: Dominican Republic"],["🇩🇿","旗: 阿尔及利亚","flag: Algeria"],["🇪🇦","旗: 休达及梅利利亚","flag: Ceuta & Melilla"],["🇪🇨","旗: 厄瓜多尔","flag: Ecuador"],["🇪🇪","旗: 爱沙尼亚","flag: Estonia"],["🇪🇬","旗: 埃及","flag: Egypt"],["🇪🇭","旗: 西撒哈拉","flag: Western Sahara"],["🇪🇷","旗: 厄立特里亚","flag: Eritrea"],["🇪🇸","旗: 西班牙","flag: Spain"],["🇪🇹","旗: 埃塞俄比亚","flag: Ethiopia"],["🇪🇺","旗: 欧盟","flag: European Union"],["🇫🇮","旗: 芬兰","flag: Finland"],["🇫🇯","旗: 斐济","flag: Fiji"],["🇫🇰","旗: 福克兰群岛","flag: Falkland Islands"],["🇫🇲","旗: 密克罗尼西亚","flag: Micronesia"],["🇫🇴","旗: 法罗群岛","flag: Faroe Islands"],["🇫🇷","旗: 法国","flag: France"],["🇬🇦","旗: 加蓬","flag: Gabon"],["🇬🇧","旗: 英国","flag: United Kingdom"],["🇬🇩","旗: 格林纳达","flag: Grenada"],["🇬🇪","旗: 格鲁吉亚","flag: Georgia"],["🇬🇫","旗: 法属圭亚那","flag: French Guiana"],["🇬🇬","旗: 根西岛","flag: Guernsey"],["🇬🇭","旗: 加纳","flag: Ghana"],["🇬🇮","旗: 直布罗陀","flag: Gibraltar"],["🇬🇱","旗: 格陵兰","flag: Greenland"],["🇬🇲","旗: 冈比亚","flag: Gambia"],["🇬🇳","旗: 几内亚","flag: Guinea"],["🇬🇵","旗: 瓜德罗普","flag: Guadeloupe"],["🇬🇶","旗: 赤道几内亚","flag: Equatorial Guinea"],["🇬🇷","旗: 希腊","flag: Greece"],["🇬🇸","旗: 南乔治亚和南桑威奇群岛","flag: South Georgia & South Sandwich Islands"],["🇬🇹","旗: 危地马拉","flag: Guatemala"],["🇬🇺","旗: 关岛","flag: Guam"],["🇬🇼","旗: 几内亚比绍","flag: Guinea-Bissau"],["🇬🇾","旗: 圭亚那","flag: Guyana"],["🇭🇰","旗: 中国香港特别行政区","flag: Hong Kong SAR China"],["🇭🇲","旗: 赫德岛和麦克唐纳群岛","flag: Heard & McDonald Islands"],["🇭🇳","旗: 洪都拉斯","flag: Honduras"],["🇭🇷","旗: 克罗地亚","flag: Croatia"],["🇭🇹","旗: 海地","flag: Haiti"],["🇭🇺","旗: 匈牙利","flag: Hungary"],["🇮🇨","旗: 加纳利群岛","flag: Canary Islands"],["🇮🇩","旗: 印度尼西亚","flag: Indonesia"],["🇮🇪","旗: 爱尔兰","flag: Ireland"],["🇮🇱","旗: 以色列","flag: Israel"],["🇮🇲","旗: 马恩岛","flag: Isle of Man"],["🇮🇳","旗: 印度","flag: India"],["🇮🇴","旗: 英属印度洋领地","flag: British Indian Ocean Territory"],["🇮🇶","旗: 伊拉克","flag: Iraq"],["🇮🇷","旗: 伊朗","flag: Iran"],["🇮🇸","旗: 冰岛","flag: Iceland"],["🇮🇹","旗: 意大利","flag: Italy"],["🇯🇪","旗: 泽西岛","flag: Jersey"],["🇯🇲","旗: 牙买加","flag: Jamaica"],["🇯🇴","旗: 约旦","flag: Jordan"],["🇯🇵","旗: 日本","flag: Japan"],["🇰🇪","旗: 肯尼亚","flag: Kenya"],["🇰🇬","旗: 吉尔吉斯斯坦","flag: Kyrgyzstan"],["🇰🇭","旗: 柬埔寨","flag: Cambodia"],["🇰🇮","旗: 基里巴斯","flag: Kiribati"],["🇰🇲","旗: 科摩罗","flag: Comoros"],["🇰🇳","旗: 圣基茨和尼维斯","flag: St. Kitts & Nevis"],["🇰🇵","旗: 朝鲜","flag: North Korea"],["🇰🇷","旗: 韩国","flag: South Korea"],["🇰🇼","旗: 科威特","flag: Kuwait"],["🇰🇾","旗: 开曼群岛","flag: Cayman Islands"],["🇰🇿","旗: 哈萨克斯坦","flag: Kazakhstan"],["🇱🇦","旗: 老挝","flag: Laos"],["🇱🇧","旗: 黎巴嫩","flag: Lebanon"],["🇱🇨","旗: 圣卢西亚","flag: St. Lucia"],["🇱🇮","旗: 列支敦士登","flag: Liechtenstein"],["🇱🇰","旗: 斯里兰卡","flag: Sri Lanka"],["🇱🇷","旗: 利比里亚","flag: Liberia"],["🇱🇸","旗: 莱索托","flag: Lesotho"],["🇱🇹","旗: 立陶宛","flag: Lithuania"],["🇱🇺","旗: 卢森堡","flag: Luxembourg"],["🇱🇻","旗: 拉脱维亚","flag: Latvia"],["🇱🇾","旗: 利比亚","flag: Libya"],["🇲🇦","旗: 摩洛哥","flag: Morocco"],["🇲🇨","旗: 摩纳哥","flag: Monaco"],["🇲🇩","旗: 摩尔多瓦","flag: Moldova"],["🇲🇪","旗: 黑山","flag: Montenegro"],["🇲🇫","旗: 法属圣马丁","flag: St. Martin"],["🇲🇬","旗: 马达加斯加","flag: Madagascar"],["🇲🇭","旗: 马绍尔群岛","flag: Marshall Islands"],["🇲🇰","旗: 北马其顿","flag: North Macedonia"],["🇲🇱","旗: 马里","flag: Mali"],["🇲🇲","旗: 缅甸","flag: Myanmar (Burma)"],["🇲🇳","旗: 蒙古","flag: Mongolia"],["🇲🇴","旗: 中国澳门特别行政区","flag: Macao SAR China"],["🇲🇵","旗: 北马里亚纳群岛","flag: Northern Mariana Islands"],["🇲🇶","旗: 马提尼克","flag: Martinique"],["🇲🇷","旗: 毛里塔尼亚","flag: Mauritania"],["🇲🇸","旗: 蒙特塞拉特","flag: Montserrat"],["🇲🇹","旗: 马耳他","flag: Malta"],["🇲🇺","旗: 毛里求斯","flag: Mauritius"],["🇲🇻","旗: 马尔代夫","flag: Maldives"],["🇲🇼","旗: 马拉维","flag: Malawi"],["🇲🇽","旗: 墨西哥","flag: Mexico"],["🇲🇾","旗: 马来西亚","flag: Malaysia"],["🇲🇿","旗: 莫桑比克","flag: Mozambique"],["🇳🇦","旗: 纳米比亚","flag: Namibia"],["🇳🇨","旗: 新喀里多尼亚","flag: New Caledonia"],["🇳🇪","旗: 尼日尔","flag: Niger"],["🇳🇫","旗: 诺福克岛","flag: Norfolk Island"],["🇳🇬","旗: 尼日利亚","flag: Nigeria"],["🇳🇮","旗: 尼加拉瓜","flag: Nicaragua"],["🇳🇱","旗: 荷兰","flag: Netherlands"],["🇳🇴","旗: 挪威","flag: Norway"],["🇳🇵","旗: 尼泊尔","flag: Nepal"],["🇳🇷","旗: 瑙鲁","flag: Nauru"],["🇳🇺","旗: 纽埃","flag: Niue"],["🇳🇿","旗: 新西兰","flag: New Zealand"],["🇴🇲","旗: 阿曼","flag: Oman"],["🇵🇦","旗: 巴拿马","flag: Panama"],["🇵🇪","旗: 秘鲁","flag: Peru"],["🇵🇫","旗: 法属波利尼西亚","flag: French Polynesia"],["🇵🇬","旗: 巴布亚新几内亚","flag: Papua New Guinea"],["🇵🇭","旗: 菲律宾","flag: Philippines"],["🇵🇰","旗: 巴基斯坦","flag: Pakistan"],["🇵🇱","旗: 波兰","flag: Poland"],["🇵🇲","旗: 圣皮埃尔和密克隆群岛","flag: St. Pierre & Miquelon"],["🇵🇳","旗: 皮特凯恩群岛","flag: Pitcairn Islands"],["🇵🇷","旗: 波多黎各","flag: Puerto Rico"],["🇵🇸","旗: 巴勒斯坦领土","flag: Palestinian Territories"],["🇵🇹","旗: 葡萄牙","flag: Portugal"],["🇵🇼","旗: 帕劳","flag: Palau"],["🇵🇾","旗: 巴拉圭","flag: Paraguay"],["🇶🇦","旗: 卡塔尔","flag: Qatar"],["🇷🇪","旗: 留尼汪","flag: Réunion"],["🇷🇴","旗: 罗马尼亚","flag: Romania"],["🇷🇸","旗: 塞尔维亚","flag: Serbia"],["🇷🇺","旗: 俄罗斯","flag: Russia"],["🇷🇼","旗: 卢旺达","flag: Rwanda"],["🇸🇦","旗: 沙特阿拉伯","flag: Saudi Arabia"],["🇸🇧","旗: 所罗门群岛","flag: Solomon Islands"],["🇸🇨","旗: 塞舌尔","flag: Seychelles"],["🇸🇩","旗: 苏丹","flag: Sudan"],["🇸🇪","旗: 瑞典","flag: Sweden"],["🇸🇬","旗: 新加坡","flag: Singapore"],["🇸🇭","旗: 圣赫勒拿","flag: St. Helena"],["🇸🇮","旗: 斯洛文尼亚","flag: Slovenia"],["🇸🇯","旗: 斯瓦尔巴和扬马延","flag: Svalbard & Jan Mayen"],["🇸🇰","旗: 斯洛伐克","flag: Slovakia"],["🇸🇱","旗: 塞拉利昂","flag: Sierra Leone"],["🇸🇲","旗: 圣马力诺","flag: San Marino"],["🇸🇳","旗: 塞内加尔","flag: Senegal"],["🇸🇴","旗: 索马里","flag: Somalia"],["🇸🇷","旗: 苏里南","flag: Suriname"],["🇸🇸","旗: 南苏丹","flag: South Sudan"],["🇸🇹","旗: 圣多美和普林西比","flag: São Tomé & Príncipe"],["🇸🇻","旗: 萨尔瓦多","flag: El Salvador"],["🇸🇽","旗: 荷属圣马丁","flag: Sint Maarten"],["🇸🇾","旗: 叙利亚","flag: Syria"],["🇸🇿","旗: 斯威士兰","flag: Eswatini"],["🇹🇦","旗: 特里斯坦-达库尼亚群岛","flag: Tristan da Cunha"],["🇹🇨","旗: 特克斯和凯科斯群岛","flag: Turks & Caicos Islands"],["🇹🇩","旗: 乍得","flag: Chad"],["🇹🇫","旗: 法属南部领地","flag: French Southern Territories"],["🇹🇬","旗: 多哥","flag: Togo"],["🇹🇭","旗: 泰国","flag: Thailand"],["🇹🇯","旗: 塔吉克斯坦","flag: Tajikistan"],["🇹🇰","旗: 托克劳","flag: Tokelau"],["🇹🇱","旗: 东帝汶","flag: Timor-Leste"],["🇹🇲","旗: 土库曼斯坦","flag: Turkmenistan"],["🇹🇳","旗: 突尼斯","flag: Tunisia"],["🇹🇴","旗: 汤加","flag: Tonga"],["🇹🇷","旗: 土耳其","flag: Türkiye"],["🇹🇹","旗: 特立尼达和多巴哥","flag: Trinidad & Tobago"],["🇹🇻","旗: 图瓦卢","flag: Tuvalu"],["🇹🇼","旗: 台湾","flag: Taiwan"],["🇹🇿","旗: 坦桑尼亚","flag: Tanzania"],["🇺🇦","旗: 乌克兰","flag: Ukraine"],["🇺🇬","旗: 乌干达","flag: Uganda"],["🇺🇲","旗: 美国本土外小岛屿","flag: U.S. Outlying Islands"],["🇺🇳","旗: 联合国","flag: United Nations"],["🇺🇸","旗: 美国","flag: United States"],["🇺🇾","旗: 乌拉圭","flag: Uruguay"],["🇺🇿","旗: 乌兹别克斯坦","flag: Uzbekistan"],["🇻🇦","旗: 梵蒂冈","flag: Vatican City"],["🇻🇨","旗: 圣文森特和格林纳丁斯","flag: St. Vincent & Grenadines"],["🇻🇪","旗: 委内瑞拉","flag: Venezuela"],["🇻🇬","旗: 英属维尔京群岛","flag: British Virgin Islands"],["🇻🇮","旗: 美属维尔京群岛","flag: U.S. Virgin Islands"],["🇻🇳","旗: 越南","flag: Vietnam"],["🇻🇺","旗: 瓦努阿图","flag: Vanuatu"],["🇼🇫","旗: 瓦利斯和富图纳","flag: Wallis & Futuna"],["🇼🇸","旗: 萨摩亚","flag: Samoa"],["🇽🇰","旗: 科索沃","flag: Kosovo"],["🇾🇪","旗: 也门","flag: Yemen"],["🇾🇹","旗: 马约特","flag: Mayotte"],["🇿🇦","旗: 南非","flag: South Africa"],["🇿🇲","旗: 赞比亚","flag: Zambia"],["🇿🇼","旗: 津巴布韦","flag: Zimbabwe"],["🏴󠁧󠁢󠁥󠁮󠁧󠁿","旗: 英格兰","flag: England"],["🏴󠁧󠁢󠁳󠁣󠁴󠁿","旗: 苏格兰","flag: Scotland"],["🏴󠁧󠁢󠁷󠁬󠁳󠁿","旗: 威尔士","flag: Wales"]]}]
    const WORKSPACE_EMOJI_COMMON = ["😀","😄","😂","🥹","😍","😎","🤔","🤯","🥳","😭","😴","😇","🤝","👍️","👏","🙏","💪","👀","🧠","🫶","❤️","🔥","⭐️","✨️","💡","✅️","❌️","🚀","🎯","📌","📁","💻️","🛠️","📚️","☕️","🌱","🌙","🌍️"]

    const WORKSPACE_EMOJI_BY_KEY = new Map()
    for (const group of WORKSPACE_EMOJI_LIBRARY) {
      for (const item of group.items) {
        const entry = { emoji: item[0], zh: item[1], en: item[2], group: group.id }
        WORKSPACE_EMOJI_BY_KEY.set(item[0], entry)
        const bare = item[0].replace(/\uFE0F/g, '')
        if (!WORKSPACE_EMOJI_BY_KEY.has(bare)) WORKSPACE_EMOJI_BY_KEY.set(bare, entry)
      }
    }
    const workspaceEmojiLookup = (emoji) => WORKSPACE_EMOJI_BY_KEY.get(emoji)
      || WORKSPACE_EMOJI_BY_KEY.get(String(emoji).replace(/\uFE0F/g, '')) || null
    const workspaceEmojiKey = (emoji) => String(emoji).replace(/\uFE0F/g, '')
    const workspaceEmojiLabel = (entry) => (isChinese() ? entry.zh : entry.en)
    function workspaceEmojiGroupItems(groupId) {
      if (groupId === 'common') {
        return WORKSPACE_EMOJI_COMMON.map((emoji) => workspaceEmojiLookup(emoji)
          || { emoji, zh: emoji, en: emoji, group: 'common' })
      }
      const group = WORKSPACE_EMOJI_LIBRARY.find((item) => item.id === groupId) || WORKSPACE_EMOJI_LIBRARY[0]
      return group.items.map((item) => ({ emoji: item[0], zh: item[1], en: item[2], group: group.id }))
    }
    function searchWorkspaceEmoji(query, limit = 240) {
      const q = String(query || '').trim().toLowerCase()
      if (!q) return []
      const hits = []
      for (const group of WORKSPACE_EMOJI_LIBRARY) {
        for (const item of group.items) {
          if (item[0].includes(q) || item[1].toLowerCase().includes(q) || item[2].toLowerCase().includes(q)) {
            hits.push({ emoji: item[0], zh: item[1], en: item[2], group: group.id })
            if (hits.length >= limit) return hits
          }
        }
      }
      return hits
    }

    /** Same validation as the Host: exactly one emoji grapheme cluster. */
    function isValidWorkspaceEmoji(value) {
      if (typeof value !== 'string' || value === '' || value.length > 32) return false
      if (/[\u0000-\u001f\u007f\s]/u.test(value)) return false
      try {
        if (typeof Intl !== 'undefined' && Intl.Segmenter) {
          if (Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(value)).length !== 1) return false
        }
      } catch {}
      if (/^[0-9#*]\uFE0F?\u20E3$/u.test(value)) return true
      return /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Regional_Indicator}]/u.test(value)
    }

    function parseWorkspaceIcon(value) {
      if (typeof value !== 'string' || value === '') return null
      if (Object.prototype.hasOwnProperty.call(LEGACY_WORKSPACE_ICON_EMOJI, value)) {
        return { kind: 'emoji', emoji: LEGACY_WORKSPACE_ICON_EMOJI[value] }
      }
      if (value.startsWith('emoji:')) {
        const emoji = value.slice(6)
        return isValidWorkspaceEmoji(emoji) ? { kind: 'emoji', emoji } : null
      }
      if (value.startsWith('glyph:')) {
        const glyph = WORKSPACE_GLYPH_BY_ID.get(value.slice(6))
        return glyph ? { kind: 'glyph', glyph } : null
      }
      return null
    }
    const workspaceGlyphCode = (id) => 'glyph:' + id
    const workspaceEmojiCode = (emoji) => 'emoji:' + emoji
    const workspaceToneFor = (glyph, colorId) => WORKSPACE_TONE_BY_ID.get(colorId)
      || WORKSPACE_TONE_BY_ID.get(glyph && glyph.tone) || WORKSPACE_TONES[0]

    function WorkspaceGlyph({ glyph, size = 22 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, glyph.parts.map((part, index) => h(part[0], { key: index, ...part[1] })))
    }

    function WorkspaceIcon({ icon, colorId = null, size = 16 }) {
      const parsed = parseWorkspaceIcon(icon)
      if (parsed && parsed.kind === 'emoji') {
        return h('span', { className: 'omd-wsicon is-emoji', 'aria-hidden': true },
          h('span', { className: 'omd-emoji' }, parsed.emoji))
      }
      if (parsed && parsed.kind === 'glyph') {
        const tone = workspaceToneFor(parsed.glyph, colorId)
        return h('span', { className: 'omd-wsicon is-glyph omd-tone-' + tone.id, 'aria-hidden': true },
          h(WorkspaceGlyph, { glyph: parsed.glyph, size: 14 }))
      }
      return h('span', { className: 'omd-wsicon is-default', 'aria-hidden': true }, h(DeskIcon, { size }))
    }

    /**
     * The dock keeps Desvis's friendly multi-colour line icons while every
     * other glyph in the desk stays a single-currentColor UI icon.
     */
    function DockGlyph({ kind, size = 25 }) {
      const common = {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }
      if (kind === 'note') {
        return h('svg', common,
          h('g', { transform: 'rotate(-7 12 12)' },
            h('path', { d: 'M3 2h18v14l-6 6H3z', fill: '#ffe49a' }),
            h('path', { d: 'M15 22v-6h6', fill: '#fff5ba' }),
            h('path', { d: 'M7 8h10m-10 4h6' }),
          ),
        )
      }
      if (kind === 'image') {
        return h('svg', common,
          h('g', { transform: 'rotate(6 12 12)' },
            h('rect', { x: '2', y: '3', width: '20', height: '18', rx: '2', fill: '#d3e8ff' }),
            h('circle', { cx: '8', cy: '8', r: '2', fill: '#fff4c4' }),
            h('path', { d: 'M2 18l5-5 4 3 5-7 6 6v6H2z', fill: '#8cd3a4' }),
          ),
        )
      }
      if (kind === 'link') {
        const d = 'M9 15l6-6M11 6l2-2a5 5 0 1 1 7 7l-3 3M13 18l-2 2a5 5 0 1 1-7-7l3-3'
        return h('svg', common,
          h('path', { d, stroke: '#1872b3', strokeWidth: 3.9 }),
          h('path', { d, stroke: '#99bfff', strokeWidth: 1.6 }),
        )
      }
      return h('svg', common,
        h('path', { d: 'M2 4h20v17H2z', fill: '#e6ddff' }),
        h('path', { d: 'M2 8h20m-16-2h.1M10 17l6-6m-5 0h5v5' }),
      )
    }

    function FitIcon({ size = 15 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5' }),
        h('rect', { x: 9, y: 9, width: 6, height: 6, rx: 1.2 }),
      )
    }


    // ------------------------------------------------------------- 样式

    const CSS = String.raw`
.omd-root {
  --omd-ink: #222b37;
  --omd-ink-2: #40556b;
  --omd-faint: #586b80;
  --omd-blue: #2176b7;
  --omd-blue-hover: #185d96;
  --omd-blue-press: #145486;
  --omd-paper: #ffffff;
  --omd-wash: #edf6fe;
  --omd-border: rgba(53, 85, 121, .125);
  --omd-hairline: #e6eef6;
  --omd-chat-edge: rgba(52, 85, 116, .14);
  --omd-chat-clearance: 60px;
  --omd-assist-w: 360px;
  --omd-lift: 0 1px 3px rgba(36, 77, 117, .063), 0 8px 24px -6px rgba(49, 88, 129, .11), 0 18px 40px -20px rgba(54, 84, 118, .14);
  position: relative; display: flex; flex-direction: column;
  width: 100%; height: 100%; min-height: 0; min-width: 0; overflow: hidden;
  color: var(--omd-ink); line-height: 1.55;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  -webkit-font-smoothing: antialiased;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(220, 239, 255, .533) 0%, rgba(220, 239, 255, 0) 75%),
    linear-gradient(#edf6fe 0%, #f7f9fd 80%);
}
.omd-ui, .omd-ui *, .omd-note, .omd-note *, .omd-taskpaper, .omd-taskpaper *, .omd-sessioncard, .omd-sessioncard *, .omd-dialog, .omd-dialog *, .omd-chathead, .omd-chathead *, .omd-chatwin { box-sizing: border-box; }
.omd-ui {
  position: relative; z-index: 2;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  font-size: 14px; line-height: 1.55; color: var(--omd-ink);
  -webkit-font-smoothing: antialiased;
}
.omd-ui :where(button) { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; padding: 0; margin: 0; -webkit-tap-highlight-color: transparent; }
.omd-ui :where(button):focus-visible, .omd-chathead :where(button):focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }
.omd-chathead :where(button) { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; padding: 0; margin: 0; }
.omd-note :where(button) { appearance: none; -webkit-appearance: none; font: inherit; color: inherit; border: 0; background: none; cursor: pointer; padding: 0; margin: 0; -webkit-tap-highlight-color: transparent; }
.omd-note :where(button):focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }

/* ---------------------------------------------------------------- top bar */

.omd-top { display: flex; align-items: center; gap: 8px; flex: none; min-height: 72px; padding: 18px 24px; }
.omd-brand { display: flex; align-items: center; flex: none; margin-right: 10px; }
.omd-mark { display: block; flex: none; border-radius: 23%; filter: drop-shadow(0 2px 4px rgba(35, 93, 130, .22)); }
.omd-tabs { display: flex; align-items: center; gap: 4px; min-width: 0; padding: 5px; overflow-x: auto; scrollbar-width: none; }
.omd-tabs::-webkit-scrollbar { display: none; }
.omd-tabslot { display: flex; align-items: center; flex: none; max-width: 230px; height: 37px; padding-left: 5px; border-radius: 11px; transition: background .16s ease, box-shadow .16s ease; }
.omd-tab { position: relative; display: flex; align-items: center; flex: 0 1 auto; max-width: 100%; min-width: 0; height: 100%; padding: 0 10px 0 2px; overflow: hidden; border-radius: 11px; color: #60636b; font-size: 15px; font-weight: 400; letter-spacing: 0; white-space: nowrap; transition: color .16s ease; }
.omd-tabslot:hover { background: #e2f1fd; }
.omd-tabslot:hover > .omd-tab { color: var(--omd-ink); }
.omd-tabslot:active { background: #d6eafb; }
.omd-tabslot:not(.is-current):active { transform: translateY(1px); }
.omd-tabslot.is-current { max-width: 258px; background: #fff; box-shadow: 0 1px 3px rgba(41, 80, 121, .13), 0 3px 10px rgba(41, 80, 121, .03); }
.omd-tabslot.is-current:hover, .omd-tabslot.is-current:active { background: #fff; }
.omd-tabslot.is-current > .omd-tab { padding-right: 2px; color: var(--omd-ink); font-weight: 550; }
.omd-tabname { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.omd-wsicon { display: grid; place-items: center; flex: none; width: 22px; height: 22px; color: #667c91; line-height: 1; }
.omd-wsicon > svg, .omd-wsicon > .omd-emoji { display: block; }
.omd-emoji { display: inline-block; flex: none; font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Android Emoji", sans-serif; font-size: 18px; font-style: normal; font-weight: 400; line-height: 1; letter-spacing: 0; white-space: nowrap; }
.omd-wsicon .omd-emoji { font-size: 17px; }
.omd-wsicon.is-glyph { border-radius: 7px; background: var(--omd-glyph-tone); color: #fff; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .15), 0 1px 2px rgba(24, 54, 82, .12); }
.omd-wsicon.is-glyph > svg { display: block; }
.omd-tone-blue { --omd-glyph-tone: #2f6fb5; }
.omd-tone-teal { --omd-glyph-tone: #247b82; }
.omd-tone-green { --omd-glyph-tone: #2e7a57; }
.omd-tone-amber { --omd-glyph-tone: #a06617; }
.omd-tone-coral { --omd-glyph-tone: #b5543f; }
.omd-tone-rose { --omd-glyph-tone: #ac4e70; }
.omd-tone-violet { --omd-glyph-tone: #6957ad; }
.omd-tone-slate { --omd-glyph-tone: #4d6177; }
.omd-tabslot.is-current .omd-wsicon.is-default { color: var(--omd-blue); }
.omd-tabicon { display: grid; place-items: center; flex: none; width: 28px; height: 28px; margin-right: 2px; border-radius: 9px; transition: background .14s ease; }
.omd-tabicon:hover, .omd-tabicon[aria-expanded="true"] { background: rgba(33, 118, 183, .10); }
.omd-tabslot.is-current .omd-tabicon:hover, .omd-tabslot.is-current .omd-tabicon[aria-expanded="true"] { background: #e4f3ff; }
.omd-tabmore { display: grid; place-items: center; flex: none; width: 24px; height: 24px; margin-right: 6px; border-radius: 8px; color: #5d7287; transition: background .14s ease, color .14s ease; }
.omd-tabmore:hover, .omd-tabmore[aria-expanded="true"] { background: #e4f3ff; color: #185d96; }
.omd-ipop-shade { position: absolute; inset: 0; z-index: 74; background: rgba(33, 56, 84, .04); animation: omd-fade .16s ease both; }
.omd-iconpop { position: absolute; z-index: 75; display: flex; flex-direction: column; width: min(408px, calc(100% - 24px)); max-height: calc(100% - 12px); overflow: hidden; border: 1px solid var(--omd-border); border-radius: 20px; background: var(--omd-paper); box-shadow: 0 4px 12px rgba(33, 56, 84, .05), 0 24px 58px rgba(33, 56, 84, .18); animation: omd-pop .17s cubic-bezier(.2, .75, .25, 1) both; }
.omd-iconpop-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex: none; padding: 16px 18px 0; }
.omd-iconpop-heading { min-width: 0; }
.omd-iconpop-title { margin: 0; font-size: 16px; font-weight: 650; line-height: 1.4; letter-spacing: .01em; color: var(--omd-ink); }
.omd-iconpop-name { overflow: hidden; margin: 3px 0 0; color: var(--omd-faint); font-size: 12px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.omd-ipop-close { display: grid; place-items: center; flex: none; width: 30px; height: 30px; margin: -2px -4px 0 0; border-radius: 9px; color: #5c7187; transition: background .14s ease, color .14s ease; }
.omd-ipop-close:hover { background: #edf6fe; color: var(--omd-ink); }
.omd-icon-tabs { display: flex; gap: 3px; flex: none; margin: 12px 16px 0; padding: 3px; border-radius: 11px; background: #eff5fa; }
.omd-icon-tab { flex: 1; height: 31px; border-radius: 8px; color: #52677d; font-size: 12.5px; font-weight: 550; letter-spacing: .01em; transition: background .14s ease, color .14s ease, box-shadow .14s ease; }
.omd-icon-tab:hover { color: var(--omd-ink); }
.omd-icon-tab[aria-selected="true"] { background: #fff; color: var(--omd-ink); box-shadow: 0 1px 3px rgba(41, 80, 121, .14), 0 0 0 .5px rgba(41, 80, 121, .05); }
.omd-iconpop-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 12px 14px 4px; scrollbar-width: thin; scrollbar-color: #c6d8e8 transparent; }
.omd-icongrid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2px; }
.omd-iconopt { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; padding: 6px 2px 5px; border-radius: 12px; color: #4b6278; font-size: 12px; line-height: 1.25; transition: background .14s ease, color .14s ease; -webkit-tap-highlight-color: transparent; }
.omd-iconopt:hover { background: #f0f7fe; color: #274b68; }
.omd-iconopt[aria-pressed="true"] { color: #185d96; font-weight: 600; }
.omd-iconopt:focus-visible { outline-offset: -2px; }
.omd-iconopt-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-iconopt-mark { position: relative; display: grid; place-items: center; flex: none; width: 46px; height: 46px; border-radius: 13px; transition: box-shadow .14s ease, transform .14s ease; }
.omd-iconopt-mark.is-default { background: #edf3f8; color: #4f6a83; }
.omd-iconopt-mark.is-glyph { background: var(--omd-glyph-tone); color: #fff; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .16), 0 1px 2px rgba(27, 55, 83, .12); }
.omd-iconopt:hover .omd-iconopt-mark { transform: translateY(-1px); }
.omd-iconopt[aria-pressed="true"] .omd-iconopt-mark { box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--omd-blue), inset 0 1px 0 rgba(255, 255, 255, .16); }
.omd-iconcheck { position: absolute; top: -6px; right: -6px; display: grid; place-items: center; width: 17px; height: 17px; border-radius: 50%; background: var(--omd-blue); color: #fff; box-shadow: 0 0 0 2px #fff; }
.omd-icon-tonebar { display: flex; align-items: center; gap: 10px; flex: none; margin: 10px 4px 2px; padding: 8px 10px 7px; border-radius: 11px; background: #f5f9fd; }
.omd-icon-tonelabel { flex: none; font-size: 11.5px; font-weight: 550; letter-spacing: .01em; color: #5a7086; }
.omd-tone-list { display: flex; flex-wrap: wrap; gap: 7px; }
.omd-tone-dot { width: 22px; height: 22px; border-radius: 50%; background: var(--omd-glyph-tone); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .18), 0 1px 2px rgba(30, 58, 86, .13); transition: transform .12s ease, box-shadow .12s ease; }
.omd-tone-dot:hover { transform: scale(1.08); }
.omd-tone-dot[aria-pressed="true"] { box-shadow: 0 0 0 2px #f5f9fd, 0 0 0 4px var(--omd-blue); }
.omd-iconpop-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex: none; margin: 0 16px; padding: 8px 2px 9px; border-top: 1px solid var(--omd-hairline); }
.omd-icon-reset { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 8px; margin-left: -6px; border-radius: 8px; color: #315d82; font-size: 12px; font-weight: 550; transition: background .14s ease, color .14s ease; }
.omd-icon-reset:hover { background: #edf6fe; color: #184f79; }
.omd-icon-footnote { color: #60758a; font-size: 11px; line-height: 1.45; }
.omd-ipop-hint { flex: none; margin: 0 18px; padding: 0 0 14px; color: #60758a; font-size: 11px; line-height: 1.55; }
.omd-emoji-search { position: relative; display: flex; align-items: center; margin: 0 2px 10px; }
.omd-emoji-search > svg { position: absolute; left: 11px; color: #6b8196; pointer-events: none; }
.omd-emoji-search input { width: 100%; height: 36px; padding: 0 34px 0 32px; border: 1px solid #d5e1ec; border-radius: 10px; outline: none; background: #fff; color: var(--omd-ink); font: inherit; font-size: 13px; transition: border-color .14s ease, box-shadow .14s ease; }
.omd-emoji-search input::placeholder { color: #6e8297; opacity: 1; }
.omd-emoji-search input:focus { border-color: var(--omd-blue); box-shadow: 0 0 0 3px rgba(33, 118, 183, .11); }
.omd-emoji-clear { position: absolute; right: 6px; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 7px; color: #5c7187; }
.omd-emoji-clear:hover { background: #edf6fe; color: var(--omd-ink); }
.omd-emoji-cats { display: flex; gap: 4px; overflow-x: auto; padding: 1px 2px 9px; scrollbar-width: none; }
.omd-emoji-cats::-webkit-scrollbar { display: none; }
.omd-emoji-cat { flex: none; height: 27px; padding: 0 9px; border-radius: 999px; color: #5a7086; font-size: 11.5px; font-weight: 550; white-space: nowrap; transition: background .13s ease, color .13s ease; }
.omd-emoji-cat:hover { background: #edf6fe; color: #234d6d; }
.omd-emoji-cat[aria-pressed="true"] { background: #e4f2ff; color: #185d96; }
.omd-emoji-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(36px, 1fr)); gap: 1px; }
.omd-emoji-opt { display: grid; place-items: center; aspect-ratio: 1; min-width: 0; border-radius: 9px; transition: background .12s ease; -webkit-tap-highlight-color: transparent; }
.omd-emoji-opt:hover { background: #edf6fe; }
.omd-emoji-opt[aria-pressed="true"] { background: #e4f2ff; box-shadow: inset 0 0 0 2px var(--omd-blue); }
.omd-emoji-opt .omd-emoji { font-size: 22px; }
.omd-emoji-quick { display: flex; align-items: center; gap: 9px; width: 100%; margin: 0 0 10px; padding: 7px 9px; border-radius: 10px; background: #f2f8fe; color: #274d6b; font-size: 12.5px; text-align: left; transition: background .13s ease; }
.omd-emoji-quick:hover { background: #e8f4ff; }
.omd-emoji-quick .omd-emoji { font-size: 24px; }
.omd-emoji-quick strong { font-weight: 600; color: #174f78; }
.omd-emoji-empty { padding: 22px 8px 18px; text-align: center; color: var(--omd-faint); font-size: 12.5px; line-height: 1.6; }
.omd-emoji-pastehint { margin: 8px 2px 0; color: #60758a; font-size: 11px; line-height: 1.55; }
.omd-wsmenu-shade { position: absolute; inset: 0; z-index: 76; background: rgba(33, 56, 84, .04); animation: omd-fade .16s ease both; }
.omd-wsmenu { position: absolute; z-index: 77; width: min(244px, calc(100% - 24px)); overflow: hidden; padding: 6px; border: 1px solid var(--omd-border); border-radius: 16px; background: var(--omd-paper); box-shadow: 0 4px 12px rgba(33, 56, 84, .05), 0 20px 48px rgba(33, 56, 84, .17); animation: omd-pop .16s cubic-bezier(.2, .75, .25, 1) both; }
.omd-wsmenu-head { display: flex; align-items: center; gap: 9px; padding: 7px 8px 8px; }
.omd-wsmenu-head .omd-wsicon { flex: none; }
.omd-wsmenu-meta { min-width: 0; }
.omd-wsmenu-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; font-weight: 600; line-height: 1.4; color: var(--omd-ink); }
.omd-wsmenu-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; line-height: 1.4; color: var(--omd-faint); }
.omd-wsmenu-sep { height: 1px; margin: 5px 8px; background: var(--omd-hairline); }
.omd-wsmenuitem { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 34px; padding: 0 9px; border-radius: 9px; color: #2f465d; font-size: 13px; text-align: left; transition: background .12s ease, color .12s ease; }
.omd-wsmenuitem > svg { flex: none; color: #5d7388; }
.omd-wsmenuitem:hover, .omd-wsmenuitem:focus-visible { background: #eef6fd; color: #1d4b70; outline: none; box-shadow: inset 0 0 0 1.5px rgba(33, 118, 183, .28); }
.omd-wsmenuitem:hover > svg, .omd-wsmenuitem:focus-visible > svg { color: #1f5d8c; }
.omd-wsmenuitem:disabled { opacity: .45; cursor: default; }
.omd-wsmenuitem:disabled:hover, .omd-wsmenuitem:disabled:focus-visible { background: transparent; color: #2f465d; outline: none; box-shadow: none; }
.omd-wsmenuitem:disabled:hover > svg, .omd-wsmenuitem:disabled:focus-visible > svg { color: #5d7388; }
.omd-wsmenuitem.is-danger { color: #a63b28; }
.omd-wsmenuitem.is-danger > svg { color: #b04a34; }
.omd-wsmenuitem.is-danger:hover, .omd-wsmenuitem.is-danger:focus-visible { background: #fdf1ee; color: #8d2f1e; box-shadow: inset 0 0 0 1.5px rgba(180, 70, 48, .28); }
.omd-wsmenuitem.is-danger:hover > svg, .omd-wsmenuitem.is-danger:focus-visible > svg { color: #9b3522; }
.omd-workspace-dialog { width: min(420px, 92%); }
.omd-workspace-desc { margin: 0 0 14px; font-size: 13.5px; line-height: 1.7; color: #40566c; }
.omd-workspace-dialog input { height: 42px; }
.omd-workspace-dialog .omd-dialog-actions { margin-top: 20px; }
.omd-workspace-busy { margin: 10px 0 0; font-size: 12.5px; color: var(--omd-faint); }
.omd-btn-danger { background: #fff; color: #ad3f2b; box-shadow: inset 0 0 0 1px rgba(173, 63, 43, .30); }
.omd-btn-danger:hover { background: #fdf0ec; color: #91321f; }
.omd-topright { display: flex; align-items: center; gap: 8px; flex: none; margin-left: auto; padding-left: 16px; color: #53677c; }
.omd-tasktoggle { display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 9px; border-radius: 11px; color: #3a5268; font-size: 14px; font-weight: 500; white-space: nowrap; transition: background .16s ease, color .16s ease; }
.omd-tasktoggle:hover { background: #e2f1fd; color: #1f5f90; }
.omd-tasktoggle:active { transform: translateY(1px); }
.omd-tasktoggle[aria-expanded="true"] { background: #e0f2ff; color: var(--omd-blue); }
.omd-tasktoggle > svg { width: 16px; height: 16px; }
.omd-taskcount { display: grid; place-items: center; min-width: 19px; height: 19px; padding: 0 4px; border-radius: 999px; background: var(--omd-blue); color: #fff; font-family: system-ui, -apple-system, sans-serif; font-size: 12px; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums; }
.omd-topinfo { flex: none; margin-left: 6px; padding-left: 14px; border-left: 1px solid var(--omd-border); font-size: 12.5px; color: var(--omd-faint); line-height: 1; letter-spacing: .02em; white-space: nowrap; font-variant-numeric: tabular-nums; }

/* ------------------------------------------ session-context right tab bar */

.omd-ctxbar { display: flex; align-items: center; gap: 8px; flex: none; min-height: 46px; padding: 9px 12px 7px 14px; border-bottom: 1px solid rgba(53, 85, 121, .075); }
.omd-ctxheading { display: flex; align-items: center; gap: 7px; min-width: 0; }
.omd-ctxglyph { display: grid; place-items: center; flex: none; width: 25px; height: 25px; border-radius: 8px; background: #e4f3ff; color: #1e6da6; }
.omd-ctxtitle { font-size: 13.5px; font-weight: 600; line-height: 1.3; white-space: nowrap; }
.omd-ctxcount { overflow: hidden; color: var(--omd-faint); font-size: 11px; line-height: 1.3; white-space: nowrap; text-overflow: ellipsis; }
.omd-ctxactions { display: flex; align-items: center; gap: 3px; flex: none; margin-left: auto; }
.omd-ctxbar .omd-handoff-btn { margin-left: 0; }
.omd-ctxexpand { display: inline-flex; align-items: center; gap: 3px; height: 27px; padding: 0 6px; border-radius: 8px; color: #45617c; font-size: 11.5px; font-weight: 550; white-space: nowrap; transition: background .14s ease, color .14s ease; }
.omd-ctxexpand:hover, .omd-ctxexpand:focus-visible { background: #eaf5ff; color: #174c75; }
.omd-empty.is-context .omd-empty-title { font-size: 23px; }

/* ------------------------------------------------------------------ stage */

.omd-stage { position: relative; z-index: 1; flex: 1; min-height: 0; overflow: hidden; }
.omd-scene { position: absolute; left: 0; top: 0; width: 1120px; height: 760px; transform-origin: 0 0; transition: transform .26s cubic-bezier(.22, .8, .3, 1); }
.omd-stage.is-panning { cursor: grabbing; user-select: none; }
.omd-stage.is-panning .omd-scene, .omd-stage.is-panning .omd-scene * { cursor: grabbing !important; }

/* ------------------------------------------------------------------ notes */

.omd-note {
  position: absolute; display: flex; flex-direction: column; overflow: hidden;
  border: 1px solid rgba(52, 85, 116, .08);
  border-radius: 15px;
  background: linear-gradient(162deg, rgba(255, 255, 255, .08), rgba(255, 255, 255, 0) 70%), var(--omd-tint, #fff0b8);
  box-shadow: var(--omd-lift);
  animation: omd-drop .28s cubic-bezier(.2, .75, .25, 1) backwards;
  transition: translate .18s cubic-bezier(.2, .75, .25, 1), box-shadow .18s ease;
}
.omd-note:hover { translate: 0 -2px; box-shadow: 0 1px 3px rgba(36, 77, 117, .08), 0 10px 22px -8px rgba(49, 88, 129, .16), 0 24px 46px -22px rgba(54, 84, 118, .2); }
.omd-note.is-focused { box-shadow: 0 0 0 2px rgba(33, 118, 183, .24), var(--omd-lift); }
.omd-note.is-live { translate: 0 -2px; box-shadow: 0 0 0 1px rgba(33, 118, 183, .22), 0 8px 14px rgba(36, 76, 106, .13), 0 22px 55px rgba(36, 76, 106, .1); }
.omd-notebar { display: flex; align-items: center; gap: 2px; flex: none; height: 34px; padding: 3px 6px 0 10px; color: #5c7187; cursor: grab; touch-action: none; user-select: none; }
.omd-notebar:active { cursor: grabbing; }
.omd-note > .omd-notebar:not(.omd-objectbar):not(.omd-taskpaper-bar) { background: rgba(53, 85, 121, .035); }
.omd-dot { position: relative; width: 14px; height: 14px; flex: none; margin: 0 5px 0 0; border-radius: 50%; border: 1px solid rgba(53, 85, 121, .26); background: var(--omd-next, #fff); box-shadow: inset 0 1px 1px rgba(255, 255, 255, .38), 0 1px 1px rgba(36, 77, 117, .06); transition: transform .14s ease, box-shadow .14s ease; }
.omd-dot::after { content: ""; position: absolute; inset: -7px; border-radius: 50%; }
.omd-dot:hover { transform: scale(1.1); box-shadow: inset 0 1px 1px rgba(255, 255, 255, .42), 0 0 0 3px rgba(33, 118, 183, .12); }
.omd-dot:active { transform: scale(1.02); }
.omd-grip { flex: 1; display: grid; place-items: center; height: 100%; }
.omd-grip::before { content: ""; display: block; width: 28px; height: 4px; border-radius: 4px; background: currentColor; opacity: .14; }
.omd-by { flex: none; margin-right: 4px; padding: 2px 7px; border-radius: 999px; font-size: 10px; line-height: 1.35; font-weight: 600; letter-spacing: .02em; color: #185d96; background: rgba(255, 255, 255, .64); box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .12); }
.omd-note.is-handoff { background: linear-gradient(162deg, rgba(255,255,255,.62), rgba(255,255,255,0) 72%), #f7fbff; box-shadow: 0 0 0 1px rgba(33,118,183,.2), var(--omd-lift); }
.omd-note.is-handoff::before { content: ""; position: absolute; top: 0; left: 22px; right: 22px; height: 3px; border-radius: 0 0 3px 3px; background: var(--omd-blue); opacity: .72; pointer-events: none; z-index: 2; }
.omd-handoff-tag { flex: none; margin-right: 4px; padding: 3px 8px; border-radius: 4px; background: var(--omd-blue); color: #fff; font-size: 10px; line-height: 1.25; font-weight: 650; letter-spacing: .08em; box-shadow: 0 1px 2px rgba(31,60,190,.2); }
.omd-handoff-foot { flex: none; display: flex; justify-content: flex-end; padding: 0 14px 11px; }
.omd-handoff-resume { height: 30px; padding: 0 11px; border-radius: 8px; background: var(--omd-wash); color: var(--omd-blue-hover); font-size: 12px; font-weight: 600; white-space: nowrap; transition: background .14s ease, color .14s ease; }
.omd-handoff-resume:hover, .omd-handoff-resume:focus-visible { background: #dfeffc; color: var(--omd-blue-press); }
.omd-handoff-resume:disabled { opacity: .55; }
.omd-note.is-handoff .omd-note-text { padding-bottom: 7px; }
.omd-note.is-progress { background: linear-gradient(162deg, rgba(255,255,255,.34), rgba(255,255,255,0) 72%), #fbfdff; box-shadow: 0 0 0 1px rgba(33,118,183,.12), var(--omd-lift); }
.omd-note.is-progress::before { content: ""; position: absolute; top: 0; left: 28px; right: 28px; height: 2px; border-radius: 0 0 2px 2px; background: var(--omd-blue); opacity: .32; pointer-events: none; z-index: 2; }
.omd-progress-tag { flex: none; margin-right: 4px; padding: 2px 7px; border-radius: 999px; background: #eaf5ff; color: #185d96; font-size: 10px; line-height: 1.4; font-weight: 600; letter-spacing: .02em; box-shadow: inset 0 0 0 1px rgba(33,118,183,.12); }
.omd-x { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 8px; opacity: 0; color: #4f657b; transition: opacity .14s ease, background .14s ease, color .14s ease; }
.omd-note:hover .omd-x, .omd-note:focus-within .omd-x { opacity: .62; }
.omd-x:focus-visible { opacity: 1; }
.omd-x:hover { background: rgba(53, 85, 121, .08); opacity: 1; color: #243445; }
.omd-x:active { background: rgba(53, 85, 121, .13); opacity: 1; }
.omd-note-text { flex: 1; width: 100%; min-height: 0; margin: 0; padding: 12px 20px 17px; border: 0; outline: 0; resize: none; appearance: none; -webkit-appearance: none; background: transparent; color: var(--omd-ink); font-family: inherit; font-size: 17px; line-height: 1.8; letter-spacing: .002em; white-space: pre-wrap; overflow-y: auto; scrollbar-width: thin; touch-action: pan-y; user-select: text; }
.omd-note-text::placeholder { color: var(--omd-faint); opacity: 1; }
.omd-root ::selection { background: rgba(33, 118, 183, .18); }
.omd-note-text { caret-color: var(--omd-blue); }
.omd-note-text:focus { background: rgba(255, 255, 255, .14); }
.omd-resize { position: absolute; right: 0; bottom: 0; width: 20px; height: 20px; cursor: nwse-resize; touch-action: none; opacity: .78; color: rgba(41, 44, 56, .32); transition: opacity .14s ease, color .14s ease; }
.omd-resize::after { content: ""; position: absolute; bottom: 3px; right: 3px; width: 9px; height: 9px; background: repeating-linear-gradient(135deg, transparent 0 2px, currentColor 2px 3px); clip-path: polygon(0 100%, 100% 0, 100% 100%); }
.omd-resize:hover { opacity: 1; color: rgba(33, 118, 183, .62); }

/* ------------------------------------------- 工作台：分工的纸（用户 / Agent） */

.omd-user-tag { flex: none; margin-right: 4px; padding: 2px 7px; border-radius: 999px; font-size: 10px; line-height: 1.35; font-weight: 600; letter-spacing: .02em; color: #6f5516; background: rgba(255, 255, 255, .56); box-shadow: inset 0 0 0 1px rgba(120, 90, 30, .14); }

.omd-note.omd-paper {
  border-radius: 18px;
  border-color: rgba(43, 83, 120, .13);
  background: linear-gradient(172deg, #ffffff 0%, #fbfdff 68%, #f6fafe 100%);
  box-shadow: 0 1px 2px rgba(36, 77, 117, .05), 0 6px 16px -8px rgba(49, 88, 129, .12), 0 18px 36px -22px rgba(54, 84, 118, .18);
}
.omd-paper.is-outcome::before { content: ""; position: absolute; top: 0; left: 22px; right: 22px; height: 3px; border-radius: 0 0 3px 3px; background: linear-gradient(90deg, rgba(33, 118, 183, .74), rgba(33, 118, 183, .28)); pointer-events: none; z-index: 2; }
.omd-paper.is-doc::before { content: ""; position: absolute; top: 0; left: 28px; right: 28px; height: 2px; border-radius: 0 0 2px 2px; background: var(--omd-blue); opacity: .32; pointer-events: none; z-index: 2; }
.omd-paper.is-agentnote::before { content: ""; position: absolute; top: 0; left: 30px; right: 30px; height: 1px; border-radius: 1px; background: #9fc6e4; opacity: .5; pointer-events: none; z-index: 2; }
.omd-note.omd-paper > .omd-paperbar { background: rgba(236, 245, 253, .58) !important; }
.omd-paperbar .omd-grip::before { opacity: .16; }
.omd-paper-tag { flex: none; margin-left: 2px; display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border-radius: 6px; background: #eaf5ff; color: #185d96; font-size: 10px; line-height: 1; font-weight: 650; letter-spacing: .06em; white-space: nowrap; }
.omd-paper.is-doc .omd-paper-tag { background: #eef4fa; color: #42607c; }
.omd-paper.is-checklist .omd-paper-tag { background: #edf6f2; color: #2e6a55; }
.omd-paper.is-agentnote .omd-paper-tag { background: #f0f5fa; color: #526b82; }
.omd-paper-tag.is-standalone { margin-left: 0; height: 22px; padding: 0 9px; background: var(--omd-blue); color: #fff; letter-spacing: .08em; }

.omd-paper-body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 13px 20px 0; overflow-y: auto; scrollbar-width: thin; }
.omd-paper-title { flex: none; margin: 0; font-size: 18.5px; line-height: 1.38; font-weight: 650; letter-spacing: .003em; color: var(--omd-ink); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-wrap: pretty; overflow-wrap: anywhere; }
.omd-paper.is-doc .omd-paper-title { font-size: 20px; line-height: 1.34; }
.omd-paper.is-agentnote .omd-paper-title { font-size: 16.5px; }
.omd-paper.is-checklist .omd-paper-title { font-size: 17.5px; }
.omd-paper.is-expanded .omd-paper-title { display: block; -webkit-line-clamp: unset; overflow: visible; }
.omd-paper-result { flex: none; margin: 7px 0 0; font-size: 14.5px; line-height: 1.68; color: #3f566d; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
.omd-paper.is-expanded .omd-paper-result { -webkit-line-clamp: 4; }
.omd-paper-excerpt { flex: none; margin: 7px 0 0; font-size: 13.5px; line-height: 1.72; color: #4a6077; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; white-space: pre-wrap; }
.omd-paper-detail { flex: none; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--omd-hairline); }
.omd-outcome-points { margin: 0 0 9px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; font-size: 13px; line-height: 1.62; color: #31485e; }
.omd-outcome-points li { position: relative; padding-left: 13px; overflow-wrap: anywhere; }
.omd-outcome-points li::before { content: ""; position: absolute; left: 2px; top: .68em; width: 4px; height: 4px; border-radius: 50%; background: #6ea6cf; }
.omd-outcome-detailtext { margin: 0; font-size: 13px; line-height: 1.74; color: #3d5369; white-space: pre-wrap; overflow-wrap: anywhere; }
.omd-paper-foot { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 20px 13px; }
.omd-paper-body > .omd-paper-foot { padding: 10px 0 13px; margin-top: auto; }
.omd-paper-meta { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; line-height: 1.45; color: var(--omd-faint); letter-spacing: .01em; }
.omd-paper-toggle { flex: none; height: 28px; padding: 0 11px; border-radius: 8px; background: #eaf5ff; color: #185d96; font-size: 12px; line-height: 1; font-weight: 600; white-space: nowrap; transition: background .14s ease, color .14s ease; }
.omd-paper-toggle:hover { background: #dcefff; color: #124f83; }
.omd-paper-toggle:active { background: #cde8fb; }
.omd-checklist { list-style: none; flex: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 1px; }
.omd-checkitem { display: flex; align-items: flex-start; gap: 9px; width: calc(100% + 8px); margin-left: -4px; padding: 5px 4px; border-radius: 8px; text-align: left; font-size: 13.5px; line-height: 1.55; color: #2e4358; transition: background .12s ease; }
.omd-checkitem:hover { background: #f0f7fe; }
.omd-checkbox { display: grid; place-items: center; flex: none; width: 16px; height: 16px; margin-top: 1px; border: 1.5px solid #a7bccd; border-radius: 5px; background: #fff; color: #fff; }
.omd-checkitem.is-done .omd-checkbox { border-color: var(--omd-blue); background: var(--omd-blue); }
.omd-checkitem.is-done .omd-checktext { color: #7b8ea0; text-decoration: line-through; }
.omd-checktext { min-width: 0; overflow-wrap: anywhere; }
.omd-paper-more { flex: none; margin: 5px 0 0; font-size: 11.5px; line-height: 1.4; color: var(--omd-faint); }
.omd-paper-textarea { flex: 1; width: 100%; min-height: 0; margin: 4px 0 0; padding: 0; border: 0; outline: 0; resize: none; appearance: none; -webkit-appearance: none; background: transparent; color: #2d4358; font: inherit; font-size: 13.8px; line-height: 1.74; letter-spacing: .002em; white-space: pre-wrap; overflow-y: auto; scrollbar-width: thin; touch-action: pan-y; }
.omd-paper.is-agentnote .omd-paper-textarea { margin-top: 5px; }
.omd-paper-textarea:focus { outline: 0; }
.omd-paper-textarea::placeholder { color: var(--omd-faint); }

/* 交接卡 / 动态 */

.omd-activitytoggle .omd-taskcount { background: #eaf5ff; color: #185d96; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .12); }
.omd-ctxbadge { display: inline-grid; place-items: center; min-width: 16px; height: 16px; padding: 0 4px; margin-left: 2px; border-radius: 999px; background: rgba(33, 118, 183, .1); color: #185d96; font-size: 10px; line-height: 1; font-weight: 600; font-variant-numeric: tabular-nums; }
.omd-activity-sub { margin: 6px 0 0; font-size: 12px; line-height: 1.55; color: var(--omd-faint); }
.omd-tray-heading { display: flex; align-items: center; gap: 6px; }
.omd-tray-count { margin-left: auto; padding: 1px 6px; border-radius: 999px; background: #eef6fd; color: #4f6c84; font-size: 10.5px; font-weight: 600; line-height: 1.5; font-variant-numeric: tabular-nums; }
.omd-timeline { list-style: none; margin: 0; padding: 0 5px; }
.omd-timeline-row { display: grid; grid-template-columns: 48px 8px 1fr; column-gap: 8px; align-items: start; padding: 7px 0; }
.omd-timeline-row + .omd-timeline-row { border-top: 1px solid #f0f5fa; }
.omd-timeline-date { font-size: 11.5px; line-height: 1.65; color: var(--omd-faint); font-variant-numeric: tabular-nums; white-space: nowrap; }
.omd-timeline-dot { width: 7px; height: 7px; margin-top: 6px; border-radius: 50%; background: var(--omd-blue); box-shadow: 0 0 0 3px rgba(33, 118, 183, .1); }
.omd-timeline-text { margin: 0; font-size: 13.5px; line-height: 1.62; color: #2f465d; overflow-wrap: anywhere; }
.omd-handoff-row { display: flex; flex-direction: column; gap: 4px; width: 100%; margin: 4px 0 6px; padding: 10px 11px; border: 1px solid #dde9f2; border-radius: 13px; background: #f9fcff; text-align: left; transition: border-color .14s ease, background .14s ease; }
.omd-handoff-row:hover, .omd-handoff-row:focus-visible { border-color: #c9e1f4; background: #f2f9ff; }
.omd-handoff-row-title { font-size: 13.5px; font-weight: 600; line-height: 1.48; color: var(--omd-ink); overflow-wrap: anywhere; }
.omd-handoff-row-next { display: flex; gap: 6px; font-size: 12px; line-height: 1.55; color: #41586e; overflow-wrap: anywhere; }
.omd-handoff-row-label { flex: none; color: #185d96; font-weight: 600; }
.omd-handoff-row-meta { font-size: 11px; line-height: 1.45; color: var(--omd-faint); }
.omd-handoff-dialog { width: min(420px, 92%); }
.omd-handoff-dialogtop { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.omd-dialogclose { display: grid; place-items: center; width: 30px; height: 30px; margin: -4px -4px 0 0; border-radius: 9px; color: #5c7187; }
.omd-dialogclose:hover, .omd-dialogclose:focus-visible { background: #edf6fe; color: var(--omd-ink); }
.omd-dialog .omd-handoff-dialog { padding: 22px 24px 20px; }
.omd-handoff-dialog h3 { margin: 0 0 7px; font-size: 21px; line-height: 1.35; font-weight: 650; letter-spacing: .005em; overflow-wrap: anywhere; }
.omd-handoff-sub { margin: 0; font-size: 12px; line-height: 1.55; color: var(--omd-faint); }
.omd-handoff-sections { max-height: min(46vh, 380px); overflow-y: auto; margin-top: 12px; padding-right: 4px; scrollbar-width: thin; }
.omd-handoff-section { padding: 11px 0 3px; border-top: 1px solid var(--omd-hairline); }
.omd-handoff-section h4 { margin: 0 0 6px; font-size: 11px; font-weight: 650; letter-spacing: .08em; color: #60778c; }
.omd-handoff-section ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; }
.omd-handoff-section li { position: relative; padding-left: 13px; font-size: 13.5px; line-height: 1.62; color: #2f465d; overflow-wrap: anywhere; }
.omd-handoff-section li::before { content: ""; position: absolute; left: 2px; top: .7em; width: 4px; height: 4px; border-radius: 50%; background: #7daed3; }
.omd-handoff-next { margin: 0; padding: 10px 12px; border-radius: 11px; background: #eef7ff; color: #1d4f75; font-size: 13.5px; line-height: 1.62; overflow-wrap: anywhere; }
.omd-handoff-dialog .omd-dialog-actions { margin-top: 18px; }
.omd-root ::selection { background: rgba(33, 118, 183, .18); }
.omd-archivebtn { display: grid; place-items: center; flex: none; width: 24px; height: 24px; margin-right: 1px; border-radius: 8px; color: #4f657b; opacity: .48; transition: opacity .14s ease, background .14s ease, color .14s ease; }
.omd-archivebtn:hover, .omd-archivebtn:focus-visible { opacity: 1; background: rgba(53, 85, 121, .08); color: #243445; }
.omd-activity-headactions { display: flex; align-items: center; gap: 4px; }
.omd-activity-tidy { height: 28px; padding: 0 10px; border-radius: 8px; background: #eef6fd; color: #1b5b87; font-size: 12px; font-weight: 600; white-space: nowrap; transition: background .14s ease; }
.omd-activity-tidy:hover, .omd-activity-tidy:focus-visible { background: #e1f0fc; }
.omd-archived-row { display: flex; align-items: center; gap: 7px; padding: 7px 5px; }
.omd-archived-row + .omd-archived-row { border-top: 1px solid #f0f5fa; }
.omd-archived-role { flex: none; padding: 2px 6px; border-radius: 5px; background: #eef5fb; color: #5b738a; font-size: 10px; line-height: 1.4; font-weight: 650; letter-spacing: .05em; }
.omd-archived-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; line-height: 1.5; color: #2f465d; }
.omd-archived-actions { flex: none; display: flex; gap: 3px; }
.omd-archived-btn { height: 26px; padding: 0 7px; border-radius: 7px; color: #1b5b87; font-size: 11.5px; font-weight: 550; white-space: nowrap; }
.omd-archived-btn:hover, .omd-archived-btn:focus-visible { background: #eaf5ff; }
.omd-archived-btn.is-remove { color: #8a5a5a; }
.omd-archived-btn.is-remove:hover, .omd-archived-btn.is-remove:focus-visible { background: #fdf0ee; color: #9a3d2c; }

/* ------------------------------------------------------------------- dock */

.omd-dock { position: absolute; bottom: 24px; transform: translateX(-50%); z-index: 30; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 3px; width: max-content; max-width: calc(100% - 24px); padding: 7px; border: 1px solid rgba(49, 92, 129, .10); border-radius: 22px; background: rgba(255, 255, 255, .86); backdrop-filter: blur(18px); box-shadow: var(--omd-lift); }
.omd-dockbtn { display: flex; align-items: center; gap: 9px; height: 46px; padding: 0 15px; border-radius: 15px; font-size: 14px; font-weight: 500; color: #2d4257; white-space: nowrap; transition: background .14s ease, color .14s ease, transform .14s ease; }
.omd-dockbtn:hover { background: #e2f1fd; color: #213b54; transform: translateY(-2px); }
.omd-dockbtn:active { background: #d6eafb; transform: translateY(1px); }
.omd-dockbtn svg { flex: none; width: 25px; height: 25px; overflow: visible; }
.omd-dockbtn.omd-primary { color: #185d96; background: #e4f3ff; font-weight: 550; }
.omd-dockbtn.omd-primary:hover { background: #d9efff; color: #124f83; }
.omd-dockbtn.omd-primary:active { background: #cde8fb; }
.omd-dock.is-context { bottom: 16px; padding: 5px; gap: 1px; border-radius: 18px; }
.omd-dock.is-context .omd-dockbtn { height: 40px; padding: 0 10px; gap: 6px; border-radius: 13px; font-size: 12.5px; }
.omd-dock.is-context .omd-dockbtn svg { width: 21px; height: 21px; }

/* -------------------------------------------------------------- viewport */

.omd-zoomctl { position: absolute; left: 22px; top: 14px; z-index: 31; display: flex; align-items: center; gap: 1px; padding: 4px; border: 1px solid rgba(49, 92, 129, .10); border-radius: 14px; background: rgba(255, 255, 255, .86); backdrop-filter: blur(18px); box-shadow: 0 1px 3px rgba(36, 77, 117, .063), 0 8px 24px -10px rgba(49, 88, 129, .16); }
.omd-zoomb { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; color: #3a5268; transition: background .14s ease, color .14s ease; }
.omd-zoomb:hover { background: #e2f1fd; color: #1f5f90; }
.omd-zoomb:active { background: #d6eafb; }
.omd-zoomb:disabled { opacity: .32; cursor: default; }
.omd-zoomb:disabled:hover { background: transparent; color: #3a5268; }
.omd-zoomb.is-active { background: #e4f3ff; color: #185d96; }
.omd-zoomb.is-active:hover { background: #d9efff; color: #124f83; }
.omd-zoompct { min-width: 52px; height: 30px; padding: 0 7px; border-radius: 9px; font-size: 12.5px; font-weight: 550; font-variant-numeric: tabular-nums; color: #33485e; transition: background .14s ease; }
.omd-zoompct:hover { background: #e2f1fd; }
.omd-zoompct:active { background: #d6eafb; }
.omd-zoomsep { width: 1px; height: 18px; margin: 0 2px; background: var(--omd-border); }
.omd-sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

/* ------------------------------------------------------------------ empty */

.omd-empty { position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0 24px 70px; text-align: center; }
.omd-empty-title { margin: 0; font-family: inherit; font-size: 28px; font-weight: 650; line-height: 1.35; letter-spacing: .01em; color: var(--omd-ink); text-wrap: balance; }
.omd-empty-lede { margin: 10px 0 0; max-width: 34ch; font-size: 14px; line-height: 1.8; color: var(--omd-faint); text-wrap: pretty; }
.omd-empty-actions { display: flex; gap: 10px; margin-top: 24px; }

/* ---------------------------------------------------------------- buttons */

.omd-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 36px; padding: 0 15px; border-radius: 10px; font-size: 14px; font-weight: 550; color: #33485e; transition: background .15s ease, color .15s ease, box-shadow .15s ease, transform .12s ease; }
.omd-btn:hover { background: rgba(56, 109, 158, .063); }
.omd-btn:active { transform: translateY(1px); }
.omd-btn:disabled { opacity: .35; cursor: default; }
.omd-btn-primary { background: var(--omd-blue); color: #fff; box-shadow: inset 0 1px 2px rgba(255, 255, 255, .26), 0 2px 5px rgba(24, 72, 105, .11); }
.omd-btn-primary:hover { background: var(--omd-blue-hover); color: #fff; }
.omd-btn-primary:active { background: var(--omd-blue-press); color: #fff; }
.omd-btn-ghost { background: #fff; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .16); color: #33485e; }
.omd-btn-ghost:hover { background: #eff6fc; }
.omd-empty-action { height: 42px; padding: 0 18px; border-radius: 12px; }

/* ------------------------------------------------------------------- chat */

.omd-chatwin { position: absolute; z-index: 40; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--omd-chat-edge); border-radius: 21px; background: #fff; box-shadow: var(--omd-lift); animation: omd-chat-in .26s cubic-bezier(.2, .75, .25, 1) both; }
.omd-chatwin.is-docked { top: 0; right: 0; bottom: var(--omd-chat-clearance); border-right: 0; border-radius: 21px 0 0 21px; box-shadow: -18px 0 30px -22px rgba(36, 77, 117, .25); }
.omd-chatwin.is-compact { inset: 12px 12px var(--omd-chat-clearance) 12px; }
.omd-chathead { display: flex; align-items: center; flex: none; gap: 0; height: 45px; padding: 0 11px 0 16px; border-bottom: 1px solid var(--omd-hairline); }
.omd-chatname { display: flex; align-items: center; gap: 8px; flex: none; font-size: 14px; font-weight: 600; letter-spacing: .01em; color: var(--omd-ink); }
.omd-chatname svg { color: var(--omd-blue); }
.omd-chatstate { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; margin-left: 12px; font-size: 12.5px; color: var(--omd-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.omd-chatdot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: #c3d2df; }
.omd-chatdot.is-live { background: var(--omd-blue); animation: omd-pulse 1.05s ease-in-out infinite; }
.omd-iconbtn { display: grid; place-items: center; flex: none; width: 30px; height: 30px; margin-left: 2px; border-radius: 9px; color: #5c7187; transition: background .13s ease, color .13s ease; }
.omd-iconbtn:hover { background: #edf6fe; color: var(--omd-ink); }
.omd-iconbtn:active { background: #dfeefb; }
.omd-handoff-btn { flex: none; height: 27px; margin-left: 3px; padding: 0 9px; border-radius: 8px; background: var(--omd-wash); color: var(--omd-blue-hover); font-size: 11.5px; font-weight: 600; white-space: nowrap; transition: background .13s ease, color .13s ease; }
.omd-handoff-btn:hover, .omd-handoff-btn:focus-visible { background: #dfeffc; color: var(--omd-blue-press); }
.omd-handoff-btn:disabled { opacity: .55; }
.omd-chatslot { position: relative; display: flex; flex-direction: column; flex: 1; min-height: 0; }
.omd-chatslot > * { flex: 1; min-height: 0; }
.omd-chathint { position: absolute; left: 24px; right: 24px; top: 27%; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 7px; text-align: center; pointer-events: none; }
.omd-chathint svg { color: var(--omd-blue); opacity: .94; margin-bottom: 4px; }
.omd-chathint-title { font-size: 19px; font-weight: 600; letter-spacing: .01em; color: var(--omd-ink); }
.omd-chathint-body { max-width: 350px; font-size: 13px; line-height: 1.75; color: var(--omd-faint); text-wrap: pretty; }
.omd-chathint-ref { margin-top: 5px; font-size: 12px; line-height: 1.7; color: #627589; }

/* ------------------------------------------------------------ toast / load */

.omd-toast { position: absolute; bottom: 98px; transform: translateX(-50%); z-index: 88; max-width: min(78%, 620px); display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-radius: 14px; background: #232732; color: #fff; font-size: 13px; box-shadow: var(--omd-lift); animation: omd-toast-in .18s ease both; }
.omd-toasttext { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-toastaction { flex: none; padding: 2px 8px; border-radius: 7px; background: rgba(255, 255, 255, .16); color: #fff; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.omd-toastaction:hover, .omd-toastaction:focus-visible { background: rgba(255, 255, 255, .27); }
.omd-toastclose { flex: none; display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 7px; color: rgba(255, 255, 255, .8); }
.omd-toastclose:hover, .omd-toastclose:focus-visible { background: rgba(255, 255, 255, .16); color: #fff; }
.omd-loading { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; color: var(--omd-faint); font-size: 13px; letter-spacing: .01em; }
.omd-skeleton { display: flex; gap: 22px; align-items: center; }
.omd-skeleton-note { width: 150px; height: 104px; border: 1px solid rgba(52, 85, 116, .08); border-radius: 15px; background-color: #fff0b8; background-image: linear-gradient(100deg, rgba(255, 255, 255, .12) 20%, rgba(255, 255, 255, .5) 50%, rgba(255, 255, 255, .12) 80%); background-size: 220% 100%; animation: omd-skeleton 1.5s ease-in-out infinite; box-shadow: var(--omd-lift); }
.omd-skeleton-note.b { background-color: #def3e7; animation-delay: .15s; }
.omd-skeleton-note.c { background-color: #d7ecff; animation-delay: .3s; }

/* ----------------------------------------------------------------- dialog */

.omd-shade { position: absolute; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; background: rgba(33, 56, 84, .17); backdrop-filter: blur(4px); animation: omd-fade .16s ease both; }
.omd-dialog { width: min(400px, 90%); padding: 24px; border: 1px solid var(--omd-border); border-radius: 23px; background: var(--omd-paper); color: var(--omd-ink); box-shadow: 0 15px 55px rgba(33, 56, 84, .18); }
.omd-dialog h3 { margin: 0 0 16px; font-size: 18px; font-weight: 600; letter-spacing: .02em; color: var(--omd-ink); }
.omd-dialog input { width: 100%; height: 44px; margin: 0; padding: 0 12px; border: 1px solid #c7d5e2; border-radius: 10px; outline: none; background: #fff; color: var(--omd-ink); font: inherit; font-size: 16px; transition: border-color .14s ease, box-shadow .14s ease; }
.omd-dialog input:hover { border-color: #aabfd2; }
.omd-dialog input:focus { border-color: var(--omd-blue); box-shadow: 0 0 0 3px rgba(33, 118, 183, .12); }
.omd-dialog input::placeholder { color: var(--omd-faint); opacity: 1; }
.omd-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 24px; }

/* ---------------------------------------------- windows · refs · tasks */

.omd-tray-shade { position: absolute; inset: 0; z-index: 69; background: rgba(33, 56, 84, .07); animation: omd-fade .16s ease both; }
.omd-tray { position: absolute; top: 70px; right: 22px; z-index: 70; display: flex; flex-direction: column; width: min(363px, calc(100% - 36px)); max-height: calc(100% - 92px); overflow: hidden; border: 1px solid var(--omd-border); border-radius: 21px; background: var(--omd-paper); box-shadow: 0 6px 14px rgba(33, 56, 84, .04), 0 23px 64px rgba(33, 56, 84, .16); animation: omd-fade .16s ease both; }
.omd-tray-head { flex: none; padding: 15px 8px 8px 15px; }
.omd-tray-headtop { display: flex; align-items: center; justify-content: space-between; }
.omd-tray-title { font-size: 17px; font-weight: 600; letter-spacing: 0; color: var(--omd-ink); }
.omd-tray-close { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; color: #5c7187; }
.omd-tray-close:hover { background: #edf6fe; color: var(--omd-ink); }
.omd-tray-tabs { display: flex; align-items: center; gap: 2px; width: 100%; margin-top: 10px; padding: 3px; border-radius: 11px; background: #edf5fc; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .05); }
.omd-tray-tab { display: flex; align-items: center; justify-content: center; gap: 6px; flex: 1; min-width: 0; height: 30px; padding: 0 11px; border-radius: 8px; color: #526b82; font-size: 12.5px; font-weight: 500; white-space: nowrap; transition: background .14s ease, color .14s ease, box-shadow .14s ease; }
.omd-tray-tab:hover { color: #274b68; background: rgba(255, 255, 255, .55); }
.omd-tray-tab[aria-selected="true"] { background: #fff; color: #1f5f90; font-weight: 600; box-shadow: 0 1px 2px rgba(41, 80, 121, .12), 0 1px 4px rgba(41, 80, 121, .05); }
.omd-tray-tab[aria-selected="true"]:hover { background: #fff; color: #1f5f90; }
.omd-tray-tab:focus-visible { outline-offset: -2px; }
.omd-tray-tabcount { display: inline-grid; place-items: center; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 999px; background: rgba(33, 118, 183, .11); color: #185d96; font-size: 10.5px; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums; }
.omd-tray-tab[aria-selected="true"] .omd-tray-tabcount { background: var(--omd-blue); color: #fff; }
.omd-tray-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 0 8px 4px; scrollbar-width: thin; }
.omd-tray-scroll:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: -2px; }
.omd-tray-section { padding: 8px 0; }
.omd-tray-section + .omd-tray-section { border-top: 1px solid var(--omd-hairline); }
.omd-tray-heading { padding: 0 5px 5px; font-size: 12px; font-weight: 550; letter-spacing: .01em; color: var(--omd-faint); }
.omd-taskrow { display: flex; align-items: flex-start; gap: 9px; width: 100%; padding: 9px 6px; border-radius: 10px; text-align: left; transition: background .13s ease; }
.omd-taskrow:hover { background: #edf6fe; }
.omd-taskdot { flex: none; width: 8px; height: 8px; margin-top: 5px; border-radius: 50%; background: #c3d2df; }
.omd-taskdot.is-running { background: var(--omd-blue); animation: omd-pulse 1.05s ease-in-out infinite; }
.omd-taskdot.is-blank { background: transparent; box-shadow: inset 0 0 0 1.5px #b6c8d8; }
.omd-tasktext { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.omd-tasktitle { font-size: 13.5px; line-height: 1.45; color: var(--omd-ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-tasksub { font-size: 12px; color: var(--omd-faint); font-variant-numeric: tabular-nums; }
.omd-tray-empty { margin: 4px 5px 6px; font-size: 12.5px; line-height: 1.75; color: var(--omd-faint); }

/* 本桌 · 记忆本 */

.omd-tray.omd-memorysheet { width: min(392px, calc(100% - 36px)); border-radius: 22px; animation: omd-sheet-in .2s cubic-bezier(.2, .75, .25, 1) both; }
.omd-memorysheet .omd-tray-head { padding: 16px 14px 11px 18px; }
.omd-memorysheet .omd-tray-title { font-size: 18px; font-weight: 650; letter-spacing: .01em; }
.omd-tray-sub { margin: 3px 0 0; font-size: 12px; line-height: 1.55; color: #586f85; }
.omd-tray-search { position: relative; margin-top: 12px; }
.omd-tray-search > svg { position: absolute; top: 50%; left: 11px; translate: 0 -50%; color: #5c748b; pointer-events: none; }
.omd-tray-search input { display: block; width: 100%; height: 34px; padding: 0 34px 0 33px; border: 1px solid #d7e5f1; border-radius: 10px; outline: none; background: #f6fafd; color: var(--omd-ink); font: inherit; font-size: 12.5px; line-height: 1.4; -webkit-appearance: none; appearance: none; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }
.omd-tray-search input::placeholder { color: #586f85; opacity: 1; }
.omd-tray-search input:hover { border-color: #c0d6e8; background: #f9fcff; }
.omd-tray-search input:focus { border-color: var(--omd-blue); background: #fff; box-shadow: 0 0 0 3px rgba(33, 118, 183, .11); }
.omd-tray-search-clear { position: absolute; top: 50%; right: 5px; translate: 0 -50%; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; color: #4e667d; transition: background .13s ease, color .13s ease; }
.omd-tray-search-clear:hover, .omd-tray-search-clear:focus-visible { background: #e6f1fb; color: var(--omd-ink); }
.omd-tray-scroll.is-memories { padding: 2px 10px 10px; }
.omd-memsection { padding: 10px 4px 8px; }
.omd-memsection + .omd-memsection { margin-top: 2px; border-top: 1px solid var(--omd-hairline); }
.omd-memsection-head { display: flex; align-items: center; gap: 7px; min-height: 22px; padding: 0 4px; }
.omd-memsection-title { font-size: 12px; font-weight: 650; letter-spacing: .035em; color: #3b546b; }
.omd-memsection-tag { flex: none; padding: 1px 6px; border-radius: 5px; background: #fbf1dc; color: #77561f; font-size: 10px; font-weight: 600; line-height: 1.55; letter-spacing: .02em; }
.omd-memsection-count { margin-left: auto; font-size: 11px; line-height: 1.4; color: #5c7388; font-variant-numeric: tabular-nums; white-space: nowrap; }
.omd-memsection-hint { margin: 2px 4px 3px; font-size: 11.5px; line-height: 1.6; color: #5c7388; }
.omd-memlist { display: flex; flex-direction: column; margin-top: 4px; }
.omd-mem { padding: 11px 4px 10px; }
.omd-mem + .omd-mem { border-top: 1px solid #edf3f8; }
.omd-mem-head { display: flex; align-items: flex-start; gap: 7px; min-width: 0; }
.omd-mem-kind { flex: none; display: inline-flex; align-items: center; height: 18px; margin-top: 1px; padding: 0 6px; border-radius: 5px; font-size: 10.5px; line-height: 1; font-weight: 650; letter-spacing: .045em; }
.omd-mem-kind.is-done { background: #e8f4fe; color: #16609a; }
.omd-mem-kind.is-seen { background: #e8f5ef; color: #2b6a54; }
.omd-mem-kind.is-note { background: #eef4f9; color: #49627a; }
.omd-mem-title { flex: 1; min-width: 0; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 13.5px; font-weight: 650; line-height: 1.45; letter-spacing: .002em; color: var(--omd-ink); overflow-wrap: anywhere; text-wrap: balance; }
.omd-mem-body { margin: 6px 0 0; font-size: 13px; line-height: 1.68; color: #354c62; white-space: pre-line; overflow-wrap: anywhere; text-wrap: pretty; }
.omd-mem-body.is-clamped { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.omd-mem-foot { display: flex; align-items: center; gap: 2px; min-height: 22px; margin-top: 4px; }
.omd-mem-date { flex: none; font-size: 11px; line-height: 1.5; color: #5f768b; font-variant-numeric: tabular-nums; white-space: nowrap; }
.omd-mem-toggle { display: inline-flex; align-items: center; gap: 1px; height: 22px; margin-left: 4px; padding: 0 5px; border-radius: 6px; color: #185f96; font-size: 11.5px; font-weight: 550; white-space: nowrap; transition: background .13s ease; }
.omd-mem-toggle:hover, .omd-mem-toggle:focus-visible { background: #eaf5ff; color: #114c7a; }
.omd-mem-toggle > svg { transition: rotate .16s ease; }
.omd-mem-toggle[aria-expanded="true"] > svg { rotate: 180deg; }
.omd-mem-forget { flex: none; margin-left: auto; height: 24px; padding: 0 6px; border-radius: 6px; color: var(--omd-faint); font-size: 11px; line-height: 1; transition: background .13s ease, color .13s ease; }
.omd-mem:hover .omd-mem-forget, .omd-mem-forget:focus-visible { color: #334c63; }
.omd-mem-forget:hover, .omd-mem-forget:focus-visible { background: #eef5fb; color: #263f56; }
@media (hover: hover) and (pointer: fine) {
  .omd-mem .omd-mem-forget, .omd-keep-item .omd-mem-forget { opacity: 0; }
  .omd-mem:hover .omd-mem-forget, .omd-mem:focus-within .omd-mem-forget, .omd-keep-item:hover .omd-mem-forget, .omd-keep-item:focus-within .omd-mem-forget { opacity: 1; }
}
.omd-mem-more { display: flex; align-items: center; justify-content: center; gap: 5px; width: calc(100% - 8px); height: 32px; margin: 2px 4px; border-radius: 9px; background: #f2f8fe; color: #185f96; font-size: 12px; font-weight: 550; transition: background .13s ease; }
.omd-mem-more:hover, .omd-mem-more:focus-visible { background: #e5f2fd; }
.omd-mem-empty { margin: 6px 4px 2px; padding: 12px 13px 11px; border-radius: 12px; background: #f6fafe; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .07); }
.omd-mem-empty-title { margin: 0; font-size: 12.5px; font-weight: 600; line-height: 1.5; color: #30485f; }
.omd-mem-empty-body { margin: 3px 0 0; font-size: 12px; line-height: 1.65; color: #50687f; }
.omd-mem-empty.is-search { background: #f8fbfe; }
.omd-keep-empty { margin: 6px 0 2px; padding: 12px 13px 11px; border-radius: 12px; background: #fffbf2; box-shadow: inset 0 0 0 1px #f0e3c7; }
.omd-keep-empty .omd-mem-empty-title { color: #473c2b; }
.omd-keep-empty .omd-mem-empty-body { color: #6b5735; }
.omd-keep-item { margin: 6px 0 0; padding: 10px 12px 8px; border-radius: 12px; background: #fffbf2; box-shadow: inset 0 0 0 1px #f0e3c7; }
.omd-keep-item + .omd-keep-item { margin-top: 7px; }
.omd-keep-text { margin: 0; font-size: 13px; line-height: 1.65; color: #443a29; overflow-wrap: anywhere; text-wrap: pretty; }
.omd-keep-pin { display: inline-block; margin-right: 5px; color: #936d2c; vertical-align: -1px; }
.omd-keep-pin > svg { display: inline-block; }
.omd-keep-foot { display: flex; align-items: center; min-height: 22px; margin-top: 4px; }
.omd-keep-date { font-size: 11px; line-height: 1.5; color: #7b663f; font-variant-numeric: tabular-nums; }
.omd-keep-foot .omd-mem-forget { color: #735f3b; }
.omd-keep-foot .omd-mem-forget:hover, .omd-keep-foot .omd-mem-forget:focus-visible { background: rgba(194, 148, 64, .15); color: #4e3d1f; }

.omd-archive-item { margin: 7px 4px 2px; padding: 11px 12px 10px; border: 1px solid #dae6ef; border-radius: 13px; background: #f8fbfe; }
.omd-archive-title { font-size: 13px; font-weight: 600; line-height: 1.5; color: var(--omd-ink); overflow-wrap: anywhere; }
.omd-archive-meta, .omd-archive-path { margin-top: 2px; font-size: 12px; line-height: 1.5; color: var(--omd-faint); overflow-wrap: anywhere; }
.omd-archive-path { color: #5d7286; }
.omd-archive-restore { height: 30px; margin-top: 8px; padding: 0 10px; border-radius: 8px; background: #eaf5ff; color: #17639d; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.omd-archive-restore:hover, .omd-archive-restore:focus-visible { background: #d9eeff; color: #124f83; }
.omd-archive-restore:disabled { opacity: .55; }
.omd-tray-foot { flex: none; padding: 10px 8px 8px; border-top: 1px solid var(--omd-hairline); }
.omd-tray-new { display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%; height: 38px; border-radius: 10px; background: #eaf5ff; color: #17639d; font-size: 14px; font-weight: 550; }
.omd-tray-new:hover { background: #d9eeff; }
.omd-tray-new:active { background: #cde8fb; }


/* ------------------------------------------------------- 本桌 · 助手首页 */

.omd-root.is-assist-pinned .omd-stage { margin-right: var(--omd-assist-w); }
.omd-assist { position: absolute; top: 72px; right: 0; bottom: 0; z-index: 65; display: flex; flex-direction: column; width: var(--omd-assist-w); overflow: hidden; border-left: 1px solid var(--omd-border); background: #fff; box-shadow: -18px 0 34px -32px rgba(33, 56, 84, .32); }
.omd-assist.is-pinned { animation: omd-assist-in .22s ease both; }
.omd-assist.is-drawer { z-index: 70; width: min(392px, calc(100% - 20px)); border: 1px solid var(--omd-border); border-right: 0; border-radius: 22px 0 0 0; background: var(--omd-paper); box-shadow: 0 6px 14px rgba(33, 56, 84, .04), 0 23px 64px rgba(33, 56, 84, .16); animation: omd-assist-drawer-in .23s cubic-bezier(.2, .75, .25, 1) both; }
.omd-root.is-context .omd-assist { top: 46px; }
.omd-assist-shade { position: absolute; inset: 0; z-index: 69; background: rgba(33, 56, 84, .1); animation: omd-fade .16s ease both; }
@keyframes omd-assist-in { from { opacity: 0; translate: 10px 0; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-assist-drawer-in { from { opacity: 0; translate: 20px 0; } to { opacity: 1; translate: 0 0; } }

.omd-assist-head { flex: none; padding: 18px 14px 11px 20px; }
.omd-assist-headtop { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.omd-assist-kicker { margin: 1px 0 3px; font-size: 11.5px; font-weight: 600; line-height: 1.4; letter-spacing: .045em; color: #5d748a; }
.omd-assist-title { margin: 0; font-size: 20px; font-weight: 650; line-height: 1.3; letter-spacing: .01em; color: var(--omd-ink); }
.omd-assist-close { display: grid; place-items: center; flex: none; width: 30px; height: 30px; border-radius: 9px; color: #5c7187; transition: background .13s ease, color .13s ease; }
.omd-assist-close:hover, .omd-assist-close:focus-visible { background: #edf6fe; color: var(--omd-ink); }
.omd-assist-sub { margin: 5px 10px 0 0; font-size: 12px; line-height: 1.6; color: #586f85; }

.omd-assist-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 0 14px 10px; scrollbar-width: thin; overscroll-behavior: contain; }
.omd-assist-scroll:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: -2px; }

.omd-asection { padding: 11px 2px 13px; }
.omd-asection + .omd-asection { border-top: 1px solid var(--omd-hairline); }
.omd-asection-head { display: flex; align-items: center; gap: 8px; min-height: 28px; margin-bottom: 3px; }
.omd-asection-title { margin: 0; font-size: 12.5px; font-weight: 650; line-height: 1.5; letter-spacing: .035em; color: #3b546b; }
.omd-asection-count { margin-left: auto; font-size: 11px; line-height: 1.4; color: #5c7388; font-variant-numeric: tabular-nums; white-space: nowrap; }
.omd-asection-head .omd-activity-tidy { height: 26px; padding: 0 9px; border-radius: 8px; font-size: 11.5px; }
.omd-asection-empty { margin: 3px 0 0; padding: 10px 12px; border-radius: 11px; background: #f6fafe; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .06); font-size: 12.5px; line-height: 1.65; color: #50687f; }

.omd-needlist { display: flex; flex-direction: column; gap: 8px; }
.omd-need { padding: 10px 12px 10px; border-radius: 13px; background: #fff8ed; box-shadow: inset 0 0 0 1px #f0dfc3; }
.omd-need.is-failed { background: #fef3ef; box-shadow: inset 0 0 0 1px #f0d4cb; }
.omd-need-top { display: flex; align-items: flex-start; gap: 7px; }
.omd-need-badge { flex: none; margin-top: 1px; padding: 1px 6px; border-radius: 5px; background: #f6e7c8; color: #725018; font-size: 10.5px; font-weight: 650; line-height: 1.55; white-space: nowrap; letter-spacing: .02em; }
.omd-need.is-failed .omd-need-badge { background: #f8ddd4; color: #894a36; }
.omd-need-title { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; line-height: 1.5; color: #2c3f51; overflow-wrap: anywhere; }
.omd-need-text { margin: 5px 0 0; font-size: 12.5px; line-height: 1.65; color: #475b6e; white-space: pre-line; overflow-wrap: anywhere; }
.omd-need-actions { display: flex; justify-content: flex-end; margin-top: 7px; }
.omd-need-action { height: 29px; padding: 0 12px; border-radius: 8px; background: #fff; box-shadow: inset 0 0 0 1px rgba(134, 91, 24, .22); color: #6e4d16; font-size: 12px; font-weight: 600; white-space: nowrap; transition: background .13s ease; }
.omd-need-action:hover, .omd-need-action:focus-visible { background: #fff2da; }
.omd-need.is-failed .omd-need-action { box-shadow: inset 0 0 0 1px rgba(140, 72, 52, .22); color: #7b402c; }
.omd-need.is-failed .omd-need-action:hover, .omd-need.is-failed .omd-need-action:focus-visible { background: #fbe7e0; }
.omd-need-action:disabled { opacity: .55; }
.omd-need-running { display: flex; align-items: flex-start; gap: 6px; margin: 8px 2px 0; font-size: 11.5px; line-height: 1.55; color: #536d84; }
.omd-need-runningdot { flex: none; width: 6px; height: 6px; margin-top: 5px; border-radius: 50%; background: var(--omd-blue); animation: omd-pulse 1.05s ease-in-out infinite; }

.omd-progresslist { list-style: none; margin: 2px 0 0; padding: 0; }
.omd-progressitem { border-top: 1px solid #f0f5fa; }
.omd-progressitem:first-child { border-top: 0; }
.omd-progressbtn { display: grid; grid-template-columns: 52px 8px 1fr 14px; column-gap: 6px; align-items: start; width: 100%; padding: 8px 3px; border-radius: 9px; text-align: left; transition: background .13s ease; }
.omd-progressbtn:hover { background: #f3f9fe; }
.omd-progressdate { padding-top: 2px; font-size: 10.5px; line-height: 1.6; color: #637a8f; white-space: nowrap; font-variant-numeric: tabular-nums; }
.omd-progressdot { width: 6px; height: 6px; margin-top: 6px; border-radius: 50%; background: var(--omd-blue); box-shadow: 0 0 0 3px rgba(33, 118, 183, .1); }
.omd-progresstext { font-size: 13px; line-height: 1.6; color: #2f465d; overflow-wrap: anywhere; text-wrap: pretty; }
.omd-progresscaret { display: grid; place-items: center; width: 14px; height: 20px; margin-top: 1px; color: #698197; transition: rotate .16s ease; }
.omd-progressbtn[aria-expanded="true"] .omd-progresscaret { rotate: 180deg; }
.omd-progressdetail { margin: 0 3px 9px 68px; padding: 8px 11px 9px; border-radius: 10px; background: #f6faff; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .07); }
.omd-progresssummary { margin: 0; font-size: 12.5px; line-height: 1.68; color: #40586e; white-space: pre-line; overflow-wrap: anywhere; }
.omd-progresssummary.is-empty { color: #5f768b; }
.omd-progresstask { margin: 5px 0 0; font-size: 11px; line-height: 1.5; color: #60788f; overflow-wrap: anywhere; }
.omd-progressdeliverable { display: inline-flex; align-items: center; gap: 2px; max-width: 100%; margin-top: 5px; color: #17639d; font-size: 11.5px; font-weight: 600; line-height: 1.5; text-align: left; overflow-wrap: anywhere; }
.omd-progressdeliverable:hover, .omd-progressdeliverable:focus-visible { text-decoration: underline; }
.omd-railmore { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; min-height: 30px; margin-top: 3px; padding: 4px 8px; border-radius: 9px; background: #f5f9fd; color: #235f8e; font-size: 12px; font-weight: 550; white-space: nowrap; transition: background .13s ease; }
.omd-railmore:hover, .omd-railmore:focus-visible { background: #eaf4fd; }
.omd-railmore > svg { flex: none; }

.omd-assub { margin-top: 10px; padding-top: 9px; border-top: 1px dashed #e5eef6; }
.omd-assubhead { display: flex; align-items: center; gap: 6px; padding: 0 3px; margin-bottom: 2px; }
.omd-assubtitle { font-size: 11.5px; font-weight: 600; line-height: 1.5; letter-spacing: .03em; color: #5c7388; }
.omd-asubcount { font-size: 10.5px; line-height: 1.5; color: #657c91; font-variant-numeric: tabular-nums; }

.omd-assist .omd-tray-search { margin-top: 6px; }
.omd-memgroup { padding: 12px 0 4px; }
.omd-memgroup + .omd-memgroup { margin-top: 4px; border-top: 1px solid #edf3f8; }
.omd-memgroup .omd-memsection-head { padding: 0 3px; }
.omd-memgroup .omd-memlist { margin-top: 4px; }
.omd-assist .omd-mem-empty { margin: 2px 0; }
.omd-assist .omd-keep-empty { margin: 6px 0 2px; }
.omd-assist .omd-archived-row { padding: 7px 3px; }
.omd-assist .omd-handoff-row { margin: 5px 0 5px; padding: 9px 10px; }
.omd-assist .omd-archive-item { margin: 7px 0 4px; }

.omd-assist-foot { flex: none; padding: 8px 14px 11px; border-top: 1px solid var(--omd-hairline); background: rgba(251, 253, 255, .96); }
.omd-assist-settings { margin: 2px 2px 9px; padding: 10px 11px 9px; border-radius: 12px; background: #f5faff; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .07); }
.omd-assist-settingshead { margin-bottom: 5px; font-size: 11.5px; font-weight: 650; line-height: 1.5; letter-spacing: .03em; color: #445e75; }
.omd-assist-pref { display: flex; align-items: flex-start; gap: 8px; cursor: pointer; }
.omd-assist-pref input { flex: none; width: 15px; height: 15px; margin: 2px 0 0; accent-color: var(--omd-blue); }
.omd-assist-pref > span { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.omd-assist-preftitle { font-size: 12.5px; line-height: 1.5; color: #2f465d; }
.omd-assist-prefhint { font-size: 11px; line-height: 1.55; color: #5d7489; }
.omd-assist-footrow { display: flex; align-items: center; }
.omd-assist-settingbtn { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 8px; border-radius: 8px; color: #45617c; font-size: 12px; font-weight: 550; white-space: nowrap; transition: background .13s ease, color .13s ease; }
.omd-assist-settingbtn:hover, .omd-assist-settingbtn:focus-visible, .omd-assist-settingbtn[aria-expanded="true"] { background: #edf6fe; color: #1c5d90; }

.omd-assistattention { display: inline-grid; place-items: center; flex: none; min-width: 18px; height: 18px; padding: 0 4px; margin-left: 1px; border-radius: 999px; background: #fbf0d8; color: #6f5117; font-size: 10.5px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; box-shadow: inset 0 0 0 1px rgba(155, 108, 28, .16); }

@media (prefers-reduced-motion: reduce) {
  .omd-assist, .omd-assist-shade, .omd-progresscaret, .omd-need-runningdot { animation: none; transition: none; }
}
.omd-chatwin.is-active { box-shadow: 0 0 0 1.5px rgba(33, 118, 183, .24), 0 1px 3px rgba(36, 77, 117, .07), 0 10px 26px -8px rgba(49, 88, 129, .14), 0 26px 54px -22px rgba(54, 84, 118, .2); }
.omd-chatwin.is-docked.is-active { border-color: rgba(33, 118, 183, .34); box-shadow: -18px 0 30px -22px rgba(36, 77, 117, .25); }
.omd-chatresize { position: absolute; z-index: 5; top: 50%; left: 0; width: 12px; height: 56px; margin-top: -28px; border-radius: 0 6px 6px 0; background: rgba(33, 118, 183, .12); cursor: ew-resize; touch-action: none; opacity: .55; transition: opacity .14s ease, background .14s ease; }
.omd-chatresize:hover, .omd-chatresize:focus-visible { opacity: 1; background: rgba(33, 118, 183, .24); }
.omd-chatresize:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }
.omd-chatresize::after { content: ""; position: absolute; top: 15px; left: 4px; width: 2px; height: 16px; border-radius: 2px; background: rgba(24, 93, 150, .4); }
.omd-chatname { flex: 0 1 auto; min-width: 0; max-width: 62%; }
.omd-chatname svg { flex: none; }
.omd-chat-title { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-chat-state-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-root:has(.omd-note.is-live) .omd-chatwin { outline: 2px dashed rgba(33, 118, 183, .42); outline-offset: 4px; }
.omd-chatrefs { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; flex: none; padding: 8px 14px 8px 16px; border-bottom: 1px solid var(--omd-hairline); background: #f5faff; }
.omd-refs-label { flex: none; font-size: 12px; letter-spacing: .01em; color: var(--omd-faint); }
.omd-refchip { display: inline-flex; align-items: center; gap: 6px; max-width: 210px; height: 26px; padding: 0 4px 0 8px; border-radius: 9px; background: #e6f4ff; font-size: 12px; line-height: 1; color: #175987; }
.omd-refchip svg { flex: none; color: var(--omd-blue); }
.omd-refchip-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-chatrefs :where(button) { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; padding: 0; margin: 0; }
.omd-refchip button { display: grid; place-items: center; flex: none; width: 18px; height: 18px; border-radius: 6px; color: #3b6f97; }
.omd-refchip button:hover { background: rgba(255, 255, 255, .72); color: #124f83; }
.omd-chatwin :where(button):focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }
.omd-chatloading { flex: 1; display: grid; place-items: center; color: var(--omd-faint); font-size: 13px; }
.omd-chaterror { padding: 22px; color: #ad4028; font-size: 13px; line-height: 1.7; }

/* ------------------------------------------- objects · writing · add actions */

.omd-by.is-writing { display: inline-flex; align-items: center; gap: 5px; background: #e4f3ff; color: #185d96; box-shadow: none; }
.omd-by.is-writing::before { content: ""; flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--omd-blue); animation: omd-pulse 1.05s ease-in-out infinite; }
.omd-note.is-writing .omd-note-text { cursor: default; }

.omd-kindtag { flex: none; padding: 2px 7px; border-radius: 7px; background: #edf6fe; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .08); font-size: 10px; line-height: 1.35; font-weight: 550; letter-spacing: .02em; color: #4e6278; white-space: nowrap; }
.omd-objectbar { height: 36px; padding: 5px 6px 0 12px; color: #60788f; }
.omd-objectbar .omd-grip::before { opacity: .14; }
.omd-note.omd-linkcard { background: #fff; }
.omd-note.omd-linkcard.is-app { background: #fff; }
.omd-note.omd-linkcard, .omd-note.omd-linkcard.is-app { border-radius: 18px; }
.omd-note.omd-picturecard { background: #fff; }
.omd-linkrow { display: flex; align-items: flex-start; gap: 13px; flex: 1; min-height: 0; margin: 0 12px 13px; padding: 6px; border-radius: 11px; color: inherit; text-decoration: none; transition: background .14s ease; }
.omd-linkrow:hover { background: #eff6fc; }
.omd-linkrow:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 1px; }
.omd-linkglyph { display: grid; place-items: center; align-self: center; flex: none; width: 46px; height: 46px; border-radius: 13px; background: #e7f0fe; color: #3c63c6; transition: background .14s ease; }
.omd-linkglyph svg { width: 23px; height: 23px; }
.omd-linkrow:hover .omd-linkglyph { background: #dcebff; }
.omd-linkcard.is-app .omd-linkglyph { background: #e2f2df; color: #386e48; }
.omd-linkcard.is-app .omd-linkrow:hover .omd-linkglyph { background: #d6ecd2; }
.omd-linktext { display: flex; flex-direction: column; align-self: flex-start; gap: 2px; flex: 1; min-width: 0; }
.omd-linktitle { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 16px; font-weight: 550; line-height: 1.4; letter-spacing: .002em; color: var(--omd-ink); }
.omd-linkdomain { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; line-height: 1.45; color: var(--omd-faint); }
.omd-linkgo { flex: none; display: grid; place-items: center; align-self: center; width: 20px; height: 20px; color: #4e6d87; opacity: .58; transition: opacity .14s ease, transform .16s ease; }
.omd-linkrow:hover .omd-linkgo { opacity: 1; transform: translate(1px, -1px); }
.omd-picture { position: relative; display: grid; place-items: center; flex: 1; min-height: 0; margin: 0 10px; overflow: hidden; border-radius: 8px; background: #edf2f8; }
.omd-picture img { display: block; width: 100%; height: 100%; border-radius: 8px; object-fit: contain; user-select: none; -webkit-user-drag: none; }
.omd-picture-wait { font-size: 12.5px; color: var(--omd-faint); letter-spacing: .01em; }
.omd-picture-wait.is-failed { color: #ad4028; }
.omd-picturecap { display: flex; flex-direction: column; justify-content: center; gap: 2px; flex: none; min-height: 36px; padding: 8px 12px 10px; min-width: 0; font-size: 13px; color: var(--omd-faint); }
.omd-picturecaprow { display: flex; align-items: center; gap: 6px; min-width: 0; }
.omd-picturecaprow svg { flex: none; color: #5d7891; opacity: .8; }
.omd-picturecapname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-pictureinsight { display: flex; align-items: center; gap: 5px; padding-left: 18px; min-width: 0; font-size: 11.5px; line-height: 1.5; color: var(--omd-faint); }
.omd-pictureinsight-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.omd-linkexcerpt { display: flex; align-items: center; gap: 5px; min-width: 0; margin-top: 1px; overflow: hidden; font-size: 12px; line-height: 1.45; color: var(--omd-faint); white-space: nowrap; }
.omd-linkexcerpt-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.omd-linkexcerpt.is-state { font-size: 11.5px; color: #60758a; }
.omd-linkexcerpt.is-state.is-failed { color: #ad4028; }
.omd-excerpt-tag { flex: none; display: inline-flex; align-items: center; padding: 1px 5px; border-radius: 4px; background: #e6f4ff; color: #17639d; font-size: 9.5px; font-weight: 600; line-height: 1.35; letter-spacing: .02em; }
.omd-linkcard.is-app .omd-excerpt-tag { background: #e6f4ff; color: #17639d; }

/* ---------------------------------------------------------- task paper · tray tasks */
.omd-taskpaper { position: absolute; border: 1px solid rgba(52, 85, 116, .08); border-radius: 18px; background: #fff; box-shadow: var(--omd-lift); transition: translate .18s cubic-bezier(.2, .75, .25, 1), box-shadow .18s ease; animation: omd-drop .28s cubic-bezier(.2, .75, .25, 1) backwards; }
.omd-taskpaper.is-waiting { background: #fffdf9; }
.omd-taskpaper.is-failed, .omd-taskpaper.is-interrupted { background: #fffbfa; }
.omd-taskpaper:hover { translate: 0 -2px; box-shadow: 0 1px 3px rgba(36, 77, 117, .08), 0 10px 22px -8px rgba(49, 88, 129, .16), 0 24px 46px -22px rgba(54, 84, 118, .2); }
.omd-taskpaper.is-live { translate: 0 -2px; box-shadow: 0 0 0 1px rgba(33, 118, 183, .22), 0 8px 14px rgba(36, 76, 106, .13), 0 22px 55px rgba(36, 76, 106, .1); }
.omd-taskpaper :where(button) { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; padding: 0; margin: 0; -webkit-tap-highlight-color: transparent; }
.omd-taskpaper :where(button):focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }
.omd-taskpaper-bar { height: 36px; padding: 4px 6px 0 12px; gap: 4px; color: #60788f; }
.omd-taskpaper-bar .omd-grip::before { opacity: .14; }
.omd-taskflag { display: inline-flex; align-items: center; gap: 5px; flex: none; padding: 2px 7px 2px 6px; border-radius: 8px; background: #eaf5ff; color: #185d96; font-size: 10px; font-weight: 600; line-height: 1.35; letter-spacing: .02em; white-space: nowrap; }
.omd-taskpaper .omd-x { opacity: 0; }
.omd-taskpaper:hover .omd-x, .omd-taskpaper:focus-within .omd-x { opacity: .62; }
.omd-taskpaper .omd-x:hover, .omd-taskpaper .omd-x:focus-visible { opacity: 1; background: rgba(53, 85, 121, .08); color: #243445; }
.omd-taskpaper-body { padding: 1px 15px 13px 16px; }
.omd-taskpaper-title { margin: 0 0 5px; font-size: 16px; font-weight: 600; line-height: 1.45; letter-spacing: .002em; color: var(--omd-ink); overflow-wrap: anywhere; }
.omd-taskpaper-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 9px; margin-bottom: 8px; font-size: 11.5px; color: var(--omd-faint); font-variant-numeric: tabular-nums; }
.omd-taskstatus { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 600; letter-spacing: .01em; }
.omd-taskstatus.is-running { color: #185d96; }
.omd-taskstatus.is-waiting { color: #8a5a12; }
.omd-taskstatus.is-done { color: #206c49; }
.omd-taskstatus.is-failed { color: #ad4028; }
.omd-taskstatus.is-interrupted { color: #8a5a12; }
.omd-taskstatus-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.omd-taskstatus.is-running .omd-taskstatus-dot { background: var(--omd-blue); animation: omd-pulse 1.05s ease-in-out infinite; }
.omd-taskstatus.is-waiting .omd-taskstatus-dot { background: #c68a2e; }
.omd-taskstatus.is-done .omd-taskstatus-dot { background: #2e8b65; }
.omd-taskstatus.is-failed .omd-taskstatus-dot { background: #ad4028; }
.omd-taskstatus.is-interrupted .omd-taskstatus-dot { background: transparent; box-shadow: inset 0 0 0 1.6px #c68a2e; }
.omd-taskprogress, .omd-taskattempt { color: var(--omd-faint); }
.omd-tasksteps { list-style: none; margin: 0 0 2px; padding: 0; display: flex; flex-direction: column; gap: 1px; }
.omd-taskstep { display: flex; align-items: flex-start; gap: 8px; min-height: 24px; padding: 2px 0; font-size: 12.5px; line-height: 1.55; color: #4c6075; }
.omd-taskstep-mark { flex: none; display: grid; place-items: center; width: 14px; height: 14px; margin-top: 3.5px; border-radius: 50%; color: #fff; background: transparent; box-shadow: inset 0 0 0 1.3px #c3d2df; }
.omd-taskstep-text { min-width: 0; overflow-wrap: anywhere; }
.omd-taskstep.is-active { color: var(--omd-ink); font-weight: 500; }
.omd-taskstep.is-active .omd-taskstep-mark { background: #e4f3ff; box-shadow: inset 0 0 0 1.4px var(--omd-blue); }
.omd-taskstep.is-active .omd-taskstep-mark::after { content: ""; display: block; width: 5px; height: 5px; border-radius: 50%; background: var(--omd-blue); animation: omd-pulse 1.05s ease-in-out infinite; }
.omd-taskstep.is-done { color: #5f7388; }
.omd-taskstep.is-done .omd-taskstep-mark { background: var(--omd-blue); box-shadow: none; }
.omd-taskstep.is-failed { color: #963521; }
.omd-taskstep.is-failed .omd-taskstep-mark { background: #ad4028; box-shadow: none; }
.omd-taskstep.is-skipped { color: #687c90; }
.omd-taskstep.is-skipped .omd-taskstep-mark { box-shadow: inset 0 0 0 1.3px #cbd8e4; }
.omd-taskstep.is-skipped .omd-taskstep-mark::after { content: ""; display: block; width: 6px; height: 1.3px; border-radius: 1px; background: #9db0c2; }
.omd-taskquestion { margin: 8px 0 0; padding: 8px 10px 9px; border-radius: 10px; background: rgba(197, 137, 42, .1); box-shadow: inset 0 0 0 1px rgba(164, 110, 25, .15); }
.omd-taskquestion-tag { display: block; margin-bottom: 2px; font-size: 10px; font-weight: 600; letter-spacing: .02em; color: #8a5a12; }
.omd-taskquestion-text { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; font-size: 12.5px; line-height: 1.55; color: #604715; overflow-wrap: anywhere; }
.omd-taskoutcome { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin: 8px 0 0; font-size: 12.5px; line-height: 1.6; color: #40556b; overflow-wrap: anywhere; }
.omd-taskoutcome.is-error { color: #ad4028; background: rgba(180, 57, 41, .06); padding: 7px 9px; border-radius: 9px; }
.omd-taskdeliverable { display: flex; align-items: center; gap: 6px; width: 100%; margin-top: 8px; padding: 7px 9px; border-radius: 10px; background: #f7fbff; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .1); text-align: left; font-size: 12px; line-height: 1.5; color: #33485e; transition: background .14s ease; }
.omd-taskdeliverable:hover { background: #edf6fe; }
.omd-taskdeliverable:active { background: #e4f1fc; }
.omd-taskdeliverable > svg { flex: none; color: var(--omd-blue); }
.omd-taskdeliverable > svg:last-child { margin-left: auto; color: #58748d; opacity: .8; }
.omd-taskdeliverable-label { flex: none; font-size: 10.5px; color: var(--omd-faint); }
.omd-taskdeliverable-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 550; }
.omd-taskactions { display: flex; align-items: center; gap: 7px; margin-top: 11px; }
.omd-taskbtn { display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 11px; border-radius: 9px; background: rgba(56, 109, 158, .08); color: #17639d; font-size: 12.5px; font-weight: 550; white-space: nowrap; transition: background .14s ease, color .14s ease; }
.omd-taskbtn:hover { background: rgba(33, 118, 183, .13); color: #124f83; }
.omd-taskbtn:active { background: rgba(33, 118, 183, .18); }
.omd-taskbtn.omd-taskbtn-primary { background: var(--omd-blue); color: #fff; box-shadow: inset 0 1px 2px rgba(255, 255, 255, .24), 0 2px 5px rgba(24, 72, 105, .14); }
.omd-taskbtn.omd-taskbtn-primary:hover { background: var(--omd-blue-hover); color: #fff; }
.omd-taskbtn.omd-taskbtn-primary:active { background: var(--omd-blue-press); }
.omd-taskbtn:disabled { opacity: .5; cursor: default; }
.omd-tray-subheading { margin: 8px 5px 3px; padding-top: 8px; border-top: 1px solid #eef4f9; font-size: 11px; font-weight: 600; letter-spacing: .02em; color: #60758a; }
.omd-taskitem { display: flex; align-items: center; gap: 2px; padding-right: 4px; border-radius: 10px; transition: background .13s ease; }
.omd-taskitem:hover { background: #edf6fe; }
.omd-taskitem .omd-taskrow { flex: 1; min-width: 0; width: auto; background: transparent; }
.omd-taskitem .omd-taskrow:hover { background: transparent; }
.omd-taskitem .omd-tasksub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-taskdot.is-waiting { background: #c68a2e; box-shadow: 0 0 0 2.5px rgba(198, 138, 46, .16); }
.omd-taskdot.is-failed { background: #ad4028; }
.omd-taskdot.is-interrupted { background: transparent; box-shadow: inset 0 0 0 1.6px #c68a2e; }
.omd-taskdot.is-done { background: #7da3c4; }
.omd-taskaction { flex: none; height: 26px; padding: 0 9px; border-radius: 8px; background: #eaf5ff; color: #17639d; font-size: 12px; font-weight: 550; white-space: nowrap; transition: background .13s ease; }
.omd-taskaction:hover { background: #d9eeff; }
.omd-taskaction.is-retry { background: rgba(180, 57, 41, .08); color: #ad4028; }
.omd-taskaction.is-retry:hover { background: rgba(180, 57, 41, .14); }
.omd-taskaction:disabled { opacity: .55; cursor: default; }
.omd-taskremove { flex: none; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; color: var(--omd-faint); opacity: .62; transition: opacity .13s ease, background .13s ease; }
.omd-taskremove:hover, .omd-taskremove:focus-visible { background: #e4f1fc; opacity: 1; color: var(--omd-ink); }
.omd-tray-more { margin: 2px 5px 5px; font-size: 12px; line-height: 1.55; color: #60758a; }

/* ---------------------------------------------------------- session cards */

.omd-sessioncard { position: absolute; z-index: 3; display: flex; flex-direction: column; border: 1px solid rgba(52, 85, 116, .08); border-radius: 18px; background: #fff; box-shadow: var(--omd-lift); transition: translate .18s cubic-bezier(.2, .75, .25, 1), box-shadow .18s ease; animation: omd-drop .28s cubic-bezier(.2, .75, .25, 1) backwards; }
.omd-sessioncard:hover { translate: 0 -2px; box-shadow: 0 1px 3px rgba(36, 77, 117, .08), 0 10px 22px -8px rgba(49, 88, 129, .16), 0 24px 46px -22px rgba(54, 84, 118, .2); }
.omd-sessioncard.is-active { outline: 2px solid rgba(33, 118, 183, .22); outline-offset: -1px; }
.omd-sessioncard :where(button) { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; padding: 0; margin: 0; -webkit-tap-highlight-color: transparent; }
.omd-sessioncard :where(button):focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }
.omd-sessionmain { display: flex; flex-direction: column; align-items: stretch; gap: 3px; width: 100%; min-width: 0; padding: 12px 14px 11px 16px; border: 0; border-radius: 15px; background: none; color: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.omd-sessionmain:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: -2px; }
.omd-sessiontitle { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0; padding-right: 24px; font-size: 15px; font-weight: 600; line-height: 1.42; letter-spacing: .002em; color: var(--omd-ink); overflow-wrap: anywhere; }
.omd-sessionarch { position: absolute; top: 9px; right: 9px; z-index: 2; display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; color: #61768b; transition: background .13s ease, color .13s ease; }
.omd-sessionarch:hover, .omd-sessionarch:focus-visible { background: rgba(56, 109, 158, .1); color: #2c4a63; }
.omd-sessionarch:disabled { opacity: .35; cursor: default; }
.omd-sessionsub { display: flex; align-items: center; gap: 6px; min-width: 0; min-height: 18px; }
.omd-sessionstate { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 16px; height: 18px; color: var(--dsw-alias-state-idle-primary, #a9bdce); }
.omd-sessionstate[data-state="done"] { color: var(--dsw-alias-state-success-primary, #2e8b65); }
.omd-sessionstate[data-state="warning"] { color: var(--dsw-alias-state-warn-primary, #c68a2e); }
.omd-sessionstate[data-state="error"] { color: var(--dsw-alias-state-error-primary, #c05a37); }
.omd-sessionstate[data-state="done-read"] { color: #637b90; }
.omd-sessionstate-dot { position: relative; display: block; width: 10px; height: 10px; }
.omd-sessionstate-dot::after { content: ""; position: absolute; inset: 20%; border-radius: 50%; background: currentColor; }
.omd-sessionstate-spinner { position: relative; display: inline-block; flex: none; width: 14px; height: 14px; color: var(--dsw-alias-label-tertiary, #75879a); }
.omd-sessionstate-track, .omd-sessionstate-arc { position: absolute; box-sizing: border-box; border: 1.1667px solid currentColor; border-radius: 50%; }
.omd-sessionstate-track { inset: .875px; opacity: .25; }
.omd-sessionstate-rotor { position: absolute; inset: 0; animation: omd-sessionstate-rotate 1.5s linear infinite; will-change: transform; }
.omd-sessionstate-clip { position: absolute; top: 0; width: 50%; height: 100%; overflow: hidden; }
.omd-sessionstate-clip[data-side="left"] { left: 0; }
.omd-sessionstate-clip[data-side="right"] { right: 0; }
.omd-sessionstate-arc { top: .875px; width: calc(200% - 1.75px); height: calc(100% - 1.75px); forced-color-adjust: none; will-change: transform; }
.omd-sessionstate-clip[data-side="left"] .omd-sessionstate-arc { left: .875px; border-color: currentColor transparent transparent currentColor; transform: rotate(81deg); animation: omd-sessionstate-breathe-left 1.5s ease-in-out infinite; }
.omd-sessionstate-clip[data-side="right"] .omd-sessionstate-arc { right: .875px; border-color: currentColor currentColor transparent transparent; transform: rotate(-81deg); animation: omd-sessionstate-breathe-right 1.5s ease-in-out infinite; }
@keyframes omd-sessionstate-rotate { to { transform: rotate(360deg); } }
@keyframes omd-sessionstate-breathe-left { 0%, 100% { transform: rotate(99deg); } 50% { transform: rotate(62.5deg); } }
@keyframes omd-sessionstate-breathe-right { 0%, 100% { transform: rotate(-99deg); } 50% { transform: rotate(-62.5deg); } }
.omd-sessionstatus { flex: none; font-size: 12px; line-height: 1.45; font-weight: 550; letter-spacing: .004em; color: #40566b; white-space: nowrap; }
.omd-sessionstatus[data-tone="running"] { color: #185d96; }
.omd-sessionstatus[data-tone="waiting"] { color: #7a4f0d; }
.omd-sessionstatus[data-tone="stalled"] { color: #9e3a24; }
.omd-sessionstatus[data-tone="unread"] { color: #1c6142; }
.omd-sessionstatus[data-tone="done"] { color: #52697d; }
.omd-sessiondetail { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0 0 0 22px; font-size: 12.5px; line-height: 1.55; color: #40566b; overflow-wrap: anywhere; }
.omd-sessiondetail.is-live { color: #1c5685; }
.omd-sessiontime { flex: none; margin-left: auto; font-size: 10.5px; line-height: 1.45; color: var(--omd-faint); font-variant-numeric: tabular-nums; }
.omd-sessionactions { display: flex; align-items: center; gap: 6px; margin-top: 1px; padding: 0 14px 11px 22px; }
.omd-sessionhandoff { display: flex; align-items: flex-start; gap: 6px; margin: 1px 10px 10px; padding: 9px 8px 9px 11px; border-radius: 11px; background: #f2f8ff; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .1); text-align: left; transition: background .14s ease, box-shadow .14s ease; }
.omd-sessionhandoff:hover, .omd-sessionhandoff:focus-visible { background: #e8f3ff; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .18); }
.omd-sessionhandoff-text { display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; }
.omd-sessionhandoff-head { display: flex; align-items: center; gap: 6px; min-width: 0; }
.omd-sessionhandoff-tag { flex: none; padding: 1px 5px; border-radius: 4px; background: rgba(33, 118, 183, .1); color: #185d96; font-size: 10.5px; font-weight: 650; line-height: 1.45; }
.omd-sessionhandoff-kicker { flex: none; color: #5d7388; font-size: 10.5px; font-weight: 500; line-height: 1.45; }
.omd-sessionhandoff-next { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; color: #2f4c65; font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.omd-sessionhandoff-nextlabel { margin-right: 6px; color: #185d96; font-weight: 600; }
.omd-sessionhandoff-go { flex: none; align-self: center; color: #567b98; }
.omd-sessionopen { display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 12px; border-radius: 9px; background: var(--omd-blue); color: #fff; font-size: 12.5px; font-weight: 600; white-space: nowrap; box-shadow: inset 0 1px 2px rgba(255, 255, 255, .24), 0 2px 5px rgba(24, 72, 105, .14); transition: background .14s ease; }
.omd-sessionopen:hover { background: var(--omd-blue-hover); }
.omd-sessionopen:active { background: var(--omd-blue-press); }
.omd-sessionopen:disabled { opacity: .62; cursor: default; box-shadow: none; }
.omd-sessionnew { display: flex; flex: none; align-items: center; gap: 10px; width: 100%; min-height: 50px; margin: 0; padding: 8px 11px; border: 1px dashed rgba(33, 118, 183, .34); border-radius: 14px; background: rgba(255, 255, 255, .52); color: #1f5f90; font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background .16s ease, border-color .16s ease; }
.omd-sessionnew:hover { background: #eaf6ff; border-color: rgba(33, 118, 183, .58); }
.omd-sessionnew:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }
.omd-sessionnewicon { display: grid; place-items: center; flex: none; width: 27px; height: 27px; border-radius: 8px; background: #e1f2ff; color: #1d70a9; }
.omd-sessionnewtext { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.omd-sessionnewtitle { font-size: 13px; font-weight: 650; line-height: 1.4; }
.omd-sessionnewhint { color: #60788e; font-size: 10.5px; line-height: 1.4; }
.omd-sessionrail { position: absolute; left: 0; top: 72px; bottom: 0; z-index: 24; display: flex; flex-direction: column; width: 264px; padding: 10px 12px 16px 16px; border-right: 1px solid rgba(53, 85, 121, .085); background: linear-gradient(180deg, rgba(238, 247, 255, .92), rgba(247, 251, 255, .82)); }
.omd-sessionrail-head { display: flex; align-items: center; justify-content: space-between; flex: none; padding: 2px 4px 8px; color: var(--omd-faint); font-size: 12px; font-weight: 600; letter-spacing: .02em; }
.omd-sessionrail-count { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: rgba(33, 118, 183, .1); color: #185d96; font-size: 10.5px; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums; }
.omd-sessionrail-track { display: flex; flex: 1; flex-direction: column; align-items: stretch; gap: 8px; min-height: 0; overflow-x: hidden; overflow-y: auto; padding: 2px 3px 4px 1px; scrollbar-width: thin; }
.omd-sessioncard.is-rail { position: relative; flex: none; width: 100%; min-width: 0; max-width: none; z-index: 1; }
.omd-tray-steps { padding-top: 4px; }
.omd-tray-steps > summary { display: flex; align-items: center; gap: 5px; cursor: pointer; padding: 6px 5px; list-style: none; border-radius: 8px; font-size: 12px; font-weight: 550; color: var(--omd-faint); }
.omd-tray-steps > summary:hover { background: #edf6fe; color: var(--omd-ink); }
.omd-tray-steps > summary::-webkit-details-marker { display: none; }
.omd-tray-steps > summary::before { content: "▸"; width: 9px; font-size: 10px; }
.omd-tray-steps[open] > summary::before { content: "▾"; }
.omd-taskdot.is-stalled { background: #c05a37; }
.omd-taskdot.is-idle { background: #c3d2df; }
.omd-taskdot.is-new { background: transparent; box-shadow: inset 0 0 0 1.5px #b6c8d8; }
.omd-taskdot.is-done { background: #7da3c4; }

.omd-linkdialog { width: min(400px, 90%); }
.omd-dialog .omd-field { display: flex; flex-direction: column; gap: 6px; margin: 0 0 14px; font-size: 13px; font-weight: 500; letter-spacing: .01em; color: #4e6278; }
.omd-dialog .omd-field input { font-weight: 400; letter-spacing: 0; }
.omd-field-error { margin: -4px 0 11px; font-size: 12.5px; line-height: 1.55; color: #ad4028; }
.omd-linktip { margin: 1px 0 0; font-size: 12.5px; line-height: 1.7; color: var(--omd-faint); }
.omd-linkdialog .omd-dialog-actions { margin-top: 20px; }
.omd-archivebody { margin: 0 0 12px; font-size: 13.5px; line-height: 1.7; color: #42586e; }
.omd-archivename { margin: 0; padding: 10px 12px; border-radius: 10px; background: #f3f8fd; font-size: 13px; font-weight: 600; line-height: 1.5; color: #263c50; overflow-wrap: anywhere; }
.omd-archiveconfirm .omd-dialog-actions { margin-top: 20px; }

/* ------------------------------------------------------- 新玩法 · 纸与菜单 */

.omd-morebtn { display: grid; place-items: center; flex: none; width: 24px; height: 24px; margin-right: 1px; border-radius: 8px; color: #4f657b; opacity: .5; transition: opacity .14s ease, background .14s ease, color .14s ease; }
.omd-note:hover .omd-morebtn, .omd-note:focus-within .omd-morebtn { opacity: .84; }
.omd-morebtn:hover, .omd-morebtn:focus-visible, .omd-morebtn.is-open { opacity: 1; background: rgba(53, 85, 121, .08); color: #174c75; }
.omd-morebtn:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 1px; }

.omd-badges { flex: none; display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 5px; padding: 6px 12px 0; }
.omd-marks { display: inline-flex; align-items: center; gap: 5px; }
.omd-markstamp { display: inline-flex; align-items: center; height: 21px; padding: 0 8px; border: 1.5px solid currentColor; border-radius: 6px; background: rgba(255, 255, 255, .72); font-size: 10.5px; font-weight: 700; letter-spacing: .12em; line-height: 1; transform: rotate(-4deg); }
.omd-markstamp.is-agreed { color: #1f6b9e; }
.omd-markstamp.is-accepted { color: #1f7a56; }
.omd-markstamp.is-void { color: #a63b28; }
.omd-markcorner { display: inline-flex; align-items: center; height: 21px; padding: 0 8px; border-radius: 6px; background: #eef6fd; color: #2c6288; font-size: 10.5px; font-weight: 600; line-height: 1; white-space: nowrap; }
.omd-markcorner.is-focus { background: #e8f3ff; color: #145a8c; }
.omd-markcorner.is-later { background: #fbf3e6; color: #7a5318; }
.omd-remindchip { display: inline-flex; align-items: center; gap: 5px; min-width: 0; max-width: 100%; height: 24px; padding: 0 7px; border-radius: 999px; background: #f2f8fe; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .12); color: #2f5f84; font-size: 10.5px; font-weight: 550; line-height: 1; }
.omd-remindchip > svg { flex: none; opacity: .82; }
.omd-remindtext { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-remindchip.is-due { height: auto; min-height: 24px; padding: 3px 5px 3px 8px; border-radius: 10px; background: #fff8ec; box-shadow: inset 0 0 0 1px rgba(180, 120, 28, .28); color: #7c4e0c; }
.omd-reminddot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: #c68a2e; box-shadow: 0 0 0 2.5px rgba(198, 138, 46, .18); }
.omd-remindack { flex: none; height: 20px; padding: 0 7px; border-radius: 6px; background: #fff; box-shadow: inset 0 0 0 1px rgba(164, 110, 25, .26); color: #7a4f0d; font-size: 10.5px; font-weight: 650; white-space: nowrap; }
.omd-remindack:hover, .omd-remindack:focus-visible { background: #fff3df; }
.omd-note.is-due { box-shadow: 0 0 0 1.5px rgba(198, 138, 46, .44), 0 10px 22px -10px rgba(160, 110, 30, .2), var(--omd-lift); }
.omd-note.is-pointed { animation: omd-point-note 2.4s ease-out both; }
.omd-zone.is-pointed { animation: omd-point-zone 2.4s ease-out both; }
@keyframes omd-point-note {
  0% { box-shadow: 0 0 0 0 rgba(33, 118, 183, 0), var(--omd-lift); }
  12% { box-shadow: 0 0 0 3px rgba(33, 118, 183, .46), 0 0 0 9px rgba(33, 118, 183, .14), 0 16px 34px -14px rgba(36, 77, 117, .3); }
  55% { box-shadow: 0 0 0 2.5px rgba(33, 118, 183, .38), 0 0 0 8px rgba(33, 118, 183, .1), 0 14px 30px -14px rgba(36, 77, 117, .24); }
  100% { box-shadow: 0 0 0 0 rgba(33, 118, 183, 0), var(--omd-lift); }
}
@keyframes omd-point-zone {
  0% { box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .45); }
  14% { box-shadow: 0 0 0 3px rgba(33, 118, 183, .46), 0 0 0 10px rgba(33, 118, 183, .14), inset 0 0 0 1px rgba(255, 255, 255, .5); }
  60% { box-shadow: 0 0 0 2.5px rgba(33, 118, 183, .36), 0 0 0 8px rgba(33, 118, 183, .08), inset 0 0 0 1px rgba(255, 255, 255, .5); }
  100% { box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .45); }
}

/* 草稿纸 */
.omd-note.is-scratch { border: 1.5px dashed rgba(98, 116, 133, .46); background: linear-gradient(162deg, rgba(255, 255, 255, .55), rgba(255, 255, 255, 0) 70%), #fffdf6; }
.omd-note.is-scratch .omd-note-text { padding-bottom: 8px; }
.omd-scratchtag { flex: none; margin-right: 4px; padding: 2px 7px; border-radius: 999px; background: #f3efe6; color: #7d6a45; font-size: 10px; font-weight: 600; line-height: 1.35; letter-spacing: .02em; }
.omd-scratchfoot { flex: none; display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding: 0 14px 11px; }
.omd-scratchkeep { height: 29px; padding: 0 11px; border-radius: 8px; background: #e8f3ff; color: #185d96; font-size: 12px; font-weight: 600; }
.omd-scratchkeep:hover, .omd-scratchkeep:focus-visible { background: #d9edff; }
.omd-scratchdiscard { height: 29px; padding: 0 11px; border-radius: 8px; background: rgba(56, 109, 158, .06); color: #5a6d80; font-size: 12px; font-weight: 550; }
.omd-scratchdiscard:hover, .omd-scratchdiscard:focus-visible { background: #fdf0ee; color: #9a3d2c; }

/* 桌区 */
.omd-zone { position: absolute; pointer-events: none; border: 1px dashed rgba(33, 118, 183, .34); border-radius: 22px; background: rgba(214, 236, 255, .3); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .45); }
.omd-zone.is-tone-1 { border-color: rgba(38, 130, 128, .32); background: rgba(210, 240, 235, .32); }
.omd-zone.is-tone-2 { border-color: rgba(176, 124, 38, .3); background: rgba(255, 240, 214, .36); }
.omd-zone.is-tone-3 { border-color: rgba(176, 86, 80, .28); background: rgba(255, 228, 226, .34); }
.omd-zone-head { pointer-events: auto; position: absolute; left: 10px; top: 8px; right: 10px; display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 4px 0 6px; border-radius: 11px; color: #2f5b7d; cursor: grab; touch-action: none; user-select: none; }
.omd-zone-head:active { cursor: grabbing; }
.omd-zone-title { flex: none; max-width: 68%; height: 28px; padding: 0 9px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 8px; background: rgba(255, 255, 255, .62); box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .13); color: #214b6b; font-size: 13.5px; font-weight: 650; letter-spacing: .01em; transition: background .13s ease; }
.omd-zone-title:hover, .omd-zone-title:focus-visible { background: #fff; }
.omd-zone-count { flex: none; font-size: 11.5px; font-weight: 550; color: #4c6c86; white-space: nowrap; font-variant-numeric: tabular-nums; }
.omd-zone-grip { flex: 1; height: 100%; }
.omd-zone-grip::before { content: ""; display: block; width: 26px; height: 3px; margin: 15px auto 0; border-radius: 3px; background: currentColor; opacity: .16; }
.omd-zone-x { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border-radius: 7px; color: #4c6a84; opacity: .62; }
.omd-zone-x:hover, .omd-zone-x:focus-visible { opacity: 1; background: rgba(255, 255, 255, .72); color: #9a3d2c; }
.omd-zone-input { flex: none; width: min(220px, 62%); height: 28px; padding: 0 8px; border: 1px solid var(--omd-blue); border-radius: 8px; outline: none; background: #fff; color: #214b6b; font: inherit; font-size: 13.5px; font-weight: 600; box-shadow: 0 0 0 3px rgba(33, 118, 183, .12); }
.omd-zone-hint { position: absolute; left: 18px; bottom: 14px; font-size: 12px; color: rgba(53, 96, 131, .52); pointer-events: none; }
.omd-zone-resize { pointer-events: auto; position: absolute; right: 0; bottom: 0; width: 26px; height: 26px; border-radius: 0 0 22px 0; cursor: nwse-resize; touch-action: none; }
.omd-zone-resize::after { content: ""; position: absolute; right: 7px; bottom: 7px; width: 9px; height: 9px; border-right: 1.5px solid rgba(33, 118, 183, .48); border-bottom: 1.5px solid rgba(33, 118, 183, .48); border-radius: 0 0 3px 0; }

/* 一叠 */
.omd-stackcard { border-radius: 17px; border-color: rgba(43, 83, 120, .14); background: linear-gradient(172deg, #ffffff 0%, #fbfdff 70%, #f3f9ff 100%); box-shadow: 0 3px 0 -1px #f6fbff, 0 3px 0 0 rgba(43, 83, 120, .12), 0 6px 0 -2px #eef7ff, 0 6px 0 0 rgba(43, 83, 120, .09), 0 12px 22px -12px rgba(49, 88, 129, .3); }
.omd-stackbar { background: rgba(232, 244, 254, .66) !important; }
.omd-stackclip { display: grid; place-items: center; flex: none; width: 24px; height: 24px; color: #3a6e96; }
.omd-stack-body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 6px 14px 9px; overflow: hidden; }
.omd-stack-titleline { flex: none; display: flex; align-items: baseline; gap: 7px; min-width: 0; }
.omd-stack-title { flex: 0 1 auto; min-width: 0; padding: 0 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 6px; font-size: 15px; font-weight: 650; line-height: 1.4; color: var(--omd-ink); text-align: left; }
.omd-stack-title:hover, .omd-stack-title:focus-visible { color: #185d96; background: #f0f7fe; }
.omd-stack-count { flex: none; font-size: 11.5px; color: #60788f; font-variant-numeric: tabular-nums; }
.omd-stack-input { flex: 1; min-width: 0; height: 28px; padding: 0 8px; border: 1px solid var(--omd-blue); border-radius: 8px; outline: none; background: #fff; color: var(--omd-ink); font: inherit; font-size: 15px; font-weight: 600; box-shadow: 0 0 0 3px rgba(33, 118, 183, .12); }
.omd-stack-members { list-style: none; flex: 0 1 auto; min-height: 0; margin: 6px 0 0; padding: 0 2px 0 0; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; scrollbar-width: thin; }
.omd-stack-member { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 12px; line-height: 1.42; color: #3d566d; }
.omd-stack-memberrole { flex: none; padding: 1px 6px; border-radius: 5px; background: #eef5fb; color: #5b738a; font-size: 10px; font-weight: 600; line-height: 1.5; }
.omd-stack-membertitle { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-stack-more { flex: none; margin: 3px 0 0; font-size: 10.5px; line-height: 1.45; color: var(--omd-faint); }
.omd-stack-actions { flex: none; display: flex; gap: 6px; margin-top: auto; padding-top: 6px; }
.omd-stack-open, .omd-stack-untie { height: 27px; padding: 0 11px; border-radius: 8px; font-size: 11.5px; font-weight: 600; white-space: nowrap; }
.omd-stack-open { background: #e7f4ff; color: #185d96; }
.omd-stack-open:hover, .omd-stack-open:focus-visible { background: #d8ecff; }
.omd-stack-untie { background: rgba(56, 109, 158, .07); color: #3f5d78; }
.omd-stack-untie:hover, .omd-stack-untie:focus-visible { background: rgba(56, 109, 158, .13); }
.omd-stack-open:disabled, .omd-stack-untie:disabled { opacity: .45; cursor: default; }

/* 文件卡 */
.omd-filecard { background: linear-gradient(172deg, #ffffff 0%, #fbfdff 70%, #f5faff 100%); }
.omd-filecard > .omd-notebar { background: rgba(238, 246, 253, .56) !important; }
.omd-file-head { flex: none; display: flex; align-items: center; gap: 9px; padding: 7px 12px 0; }
.omd-file-ext { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: linear-gradient(160deg, #e8f3ff, #d6e9fb); box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .14); color: #1c5b8a; font-size: 9.5px; font-weight: 700; letter-spacing: .04em; }
.omd-file-id { flex: 1; min-width: 0; }
.omd-file-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; font-weight: 650; line-height: 1.35; color: var(--omd-ink); }
.omd-file-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; line-height: 1.4; color: #60788f; }
.omd-file-body { flex: 1; min-height: 0; display: flex; padding: 5px 10px 0; }
.omd-file-preview { flex: 1; min-height: 0; margin: 0; padding: 5px 8px; overflow: hidden; border-radius: 8px; background: #f6fafd; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .08); font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 9.5px; line-height: 1.5; color: #40576d; white-space: pre-wrap; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; }
.omd-file-nopreview { margin: 0; padding: 5px 8px; font-size: 11px; line-height: 1.5; color: var(--omd-faint); }
.omd-file-foot { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 10px 7px 12px; }
.omd-file-meta { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; line-height: 1.5; color: #60788f; font-variant-numeric: tabular-nums; }
.omd-file-reveal { flex: none; height: 26px; padding: 0 9px; border-radius: 8px; background: var(--omd-wash); color: var(--omd-blue-hover); font-size: 11px; font-weight: 600; white-space: nowrap; }
.omd-file-reveal:hover, .omd-file-reveal:focus-visible { background: #dfeffc; color: var(--omd-blue-press); }
.omd-filecard.is-missing { border-style: dashed; background: #fafbfd; }
.omd-file-missing { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 8px 18px 16px; }
.omd-file-missingtitle { font-size: 15px; font-weight: 650; color: #7b8794; }
.omd-file-missinghint { margin: 0; font-size: 12px; line-height: 1.65; color: #8493a1; }

/* 新纸型：回执 / 活页 / 剪报 / 对照 */
.omd-playpaper { border-radius: 18px; }
.omd-playpaper.is-receipt { background: linear-gradient(170deg, #fffefb 0%, #fffdf8 55%, #f8fbff 100%); border-color: rgba(74, 96, 120, .15); }
.omd-playpaper.is-live { background: linear-gradient(172deg, #ffffff 0%, #fbfdff 68%, #f3f9ff 100%); }
.omd-playpaper.is-clip { background: linear-gradient(168deg, #fffdf7 0%, #fffdf9 58%, #f8fbfe 100%); }
.omd-playpaper.is-compare { background: #fff; }
.omd-playpaper > .omd-paperbar { background: rgba(236, 245, 253, .58) !important; }
.omd-playpaper.is-receipt > .omd-paperbar, .omd-playpaper.is-clip > .omd-paperbar { background: rgba(246, 245, 240, .72) !important; }
.omd-play-body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 13px 20px 16px; overflow-y: auto; scrollbar-width: thin; }
.omd-playpaper.is-compare > .omd-play-body { padding: 12px 16px 12px; overflow: hidden; }
.omd-play-title { flex: none; margin: 0; font-size: 18.5px; font-weight: 650; line-height: 1.4; letter-spacing: .003em; color: var(--omd-ink); overflow-wrap: anywhere; }
.omd-play-prompt { flex: none; margin: 8px 0 0; font-size: 14px; line-height: 1.72; color: #3c546b; white-space: pre-wrap; overflow-wrap: anywhere; }
.omd-play-meta { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin: 6px 0 0; font-size: 11.5px; line-height: 1.5; color: var(--omd-faint); font-variant-numeric: tabular-nums; }
.omd-play-empty { flex: none; margin: 12px 0 0; padding: 12px 13px; border-radius: 11px; background: #f5f9fd; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .07); font-size: 12.5px; line-height: 1.68; color: #57718a; }
.omd-play-hint { flex: none; margin: 10px 0 0; font-size: 11.5px; line-height: 1.62; color: #637c92; overflow-wrap: anywhere; }
.omd-play-textarea { width: 100%; min-height: 76px; margin: 0; padding: 9px 11px; border: 1px solid #c9d8e6; border-radius: 10px; outline: none; background: #fff; color: var(--omd-ink); font: inherit; font-size: 13.5px; line-height: 1.62; resize: vertical; }
.omd-play-textarea:hover { border-color: #aec3d6; }
.omd-play-textarea:focus { border-color: var(--omd-blue); box-shadow: 0 0 0 3px rgba(33, 118, 183, .12); }
.omd-play-textarea::placeholder { color: var(--omd-faint); opacity: 1; }
.omd-btn.omd-play-submit, .omd-btn.omd-play-primary { height: 36px; padding: 0 14px; border-radius: 10px; font-size: 13px; flex: none; }
.omd-btn.omd-play-submit { align-self: flex-start; margin-top: 8px; }

.omd-receipt-head { flex: none; display: flex; flex-direction: column; gap: 5px; }
.omd-receipt-kicker { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.omd-receipt-kind { padding: 2px 7px; border-radius: 5px; background: #e9f4fe; color: #1b5b87; font-size: 10.5px; font-weight: 650; letter-spacing: .06em; }
.omd-receipt-wait { padding: 2px 7px; border-radius: 5px; background: #fbf4e7; color: #7a5a1c; font-size: 10.5px; font-weight: 550; }
.omd-receipt-demo { padding: 2px 6px; border-radius: 5px; background: #eef3f8; color: #6b7f92; font-size: 10px; font-weight: 600; }
.omd-receipt-sealrow { flex: none; display: flex; justify-content: flex-end; margin-top: 8px; }
.omd-receipt-seal { display: inline-flex; align-items: center; height: 30px; padding: 0 11px; border: 1.8px solid currentColor; border-radius: 7px; background: rgba(255, 255, 255, .76); font-size: 12.5px; font-weight: 700; letter-spacing: .16em; transform: rotate(-3deg); box-shadow: 0 0 0 2px rgba(255, 255, 255, .4); }
.omd-receipt-seal.is-chosen { color: #1f6b9e; }
.omd-receipt-seal.is-accepted { color: #1f7a56; }
.omd-receipt-seal.is-rework { color: #a85a14; }
.omd-receipt-options { flex: none; display: flex; flex-direction: column; gap: 7px; margin-top: 12px; }
.omd-receipt-opt { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 46px; padding: 9px 12px; border-radius: 11px; background: #fff; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .2), 0 1px 2px rgba(36, 77, 117, .04); text-align: left; font-size: 13.5px; font-weight: 550; line-height: 1.5; color: #234763; transition: background .13s ease, box-shadow .13s ease, transform .1s ease; }
.omd-receipt-opt:hover, .omd-receipt-opt:focus-visible { background: #f2faff; box-shadow: inset 0 0 0 1.5px rgba(33, 118, 183, .42), 0 4px 10px -6px rgba(36, 77, 117, .24); }
.omd-receipt-opt:active { transform: translateY(1px); }
.omd-receipt-opt:disabled { opacity: .55; cursor: default; }
.omd-receipt-optdot { flex: none; width: 15px; height: 15px; border-radius: 50%; border: 1.5px solid #9cb9d0; background: #fff; box-shadow: inset 0 0 0 3px #fff; }
.omd-receipt-opt:hover .omd-receipt-optdot { border-color: var(--omd-blue); background: var(--omd-blue); }
.omd-receipt-optlabel { min-width: 0; overflow-wrap: anywhere; }
.omd-receipt-more { align-self: flex-start; margin-top: 9px; min-height: 30px; padding: 0 6px; margin-left: -4px; border-radius: 7px; color: #366b93; font-size: 12px; font-weight: 550; }
.omd-receipt-more:hover, .omd-receipt-more:focus-visible { color: #174f78; background: #edf6fe; }
.omd-receipt-more:disabled { opacity: .5; cursor: default; }
.omd-receipt-custom { flex: none; display: flex; flex-direction: column; margin-top: 9px; }
.omd-receipt-actions { flex: none; display: flex; flex-wrap: wrap; gap: 8px; margin-top: 13px; }
.omd-receipt-result { flex: none; margin-top: 11px; padding: 10px 12px; border-radius: 11px; background: rgba(245, 250, 254, .86); box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .08); }
.omd-receipt-result .omd-play-hint { margin-top: 6px; }
.omd-receipt-picked { margin: 0; font-size: 13.5px; font-weight: 600; line-height: 1.6; color: #204a68; overflow-wrap: anywhere; }
.omd-receipt-words { margin: 5px 0 0; font-size: 13px; line-height: 1.65; color: #3d566d; white-space: pre-wrap; overflow-wrap: anywhere; }

.omd-live-content { flex: none; margin-top: 11px; }
.omd-live-text { margin: 0; font-size: 13.5px; line-height: 1.78; color: #334c63; white-space: pre-wrap; overflow-wrap: anywhere; }
.omd-live-actions { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 13px; }
.omd-live-pending { font-size: 11.5px; line-height: 1.5; color: #60788f; }
.omd-live-req { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.omd-live-history { flex: none; margin-top: 11px; padding-top: 9px; border-top: 1px solid var(--omd-hairline); }
.omd-live-history > summary { display: inline-flex; align-items: center; gap: 4px; margin-left: -6px; padding: 3px 6px; border-radius: 7px; cursor: pointer; list-style: none; color: #1c5f90; font-size: 12px; font-weight: 600; }
.omd-live-history > summary::-webkit-details-marker { display: none; }
.omd-live-history > summary::before { content: "▸"; font-size: 10px; color: #5b7d99; }
.omd-live-history[open] > summary::before { content: "▾"; }
.omd-live-history > summary:hover, .omd-live-history > summary:focus-visible { background: #edf6fe; }
.omd-live-versions { display: flex; flex-direction: column; gap: 7px; margin-top: 7px; }
.omd-live-version { padding: 8px 10px; border-radius: 10px; background: #f7fafd; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .07); }
.omd-live-versiontime { margin-bottom: 3px; font-size: 10.5px; font-weight: 600; letter-spacing: .02em; color: #65809a; font-variant-numeric: tabular-nums; }
.omd-live-versiontext { margin: 0; font-size: 12.5px; line-height: 1.68; color: #465f76; white-space: pre-wrap; overflow-wrap: anywhere; }

.omd-playpaper.is-clip > .omd-play-body { padding: 14px 20px 10px; }
.omd-clip-quote { position: relative; flex: none; margin: 0; padding: 2px 0 0 18px; font-size: 15.5px; line-height: 1.82; color: #2c465d; white-space: pre-wrap; overflow-wrap: anywhere; }
.omd-clip-quoteopen { position: absolute; left: -2px; top: -7px; font-family: Georgia, "Times New Roman", serif; font-size: 36px; line-height: 1; color: #a9c6dd; pointer-events: none; }
.omd-clip-quoteclose { margin-left: 2px; font-family: Georgia, "Times New Roman", serif; font-size: 24px; line-height: 1; color: #a9c6dd; }
.omd-clip-quotetext { display: block; }
.omd-clip-source { display: inline-flex; align-items: center; gap: 4px; align-self: flex-start; max-width: 100%; margin: 13px 0 0 -6px; padding: 3px 6px; border-radius: 7px; font-size: 11.5px; line-height: 1.55; color: #59748c; text-align: left; text-decoration: none; overflow-wrap: anywhere; }
.omd-clip-source.is-link { color: #1c5f90; font-weight: 550; }
.omd-clip-source.is-link:hover, .omd-clip-source.is-link:focus-visible { background: #edf6fe; color: #134f7c; }
.omd-clip-source > svg { flex: none; opacity: .72; }
.omd-clip-sourcelabel { min-width: 0; overflow-wrap: anywhere; }
.omd-clip-foot { flex: none; display: flex; justify-content: flex-end; margin-top: auto; padding-top: 8px; }
.omd-clip-editbtn { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 9px; border-radius: 8px; color: #4f6c86; font-size: 11.5px; font-weight: 550; }
.omd-clip-editbtn:hover, .omd-clip-editbtn:focus-visible { background: #eef6fd; color: #174f78; }
.omd-clip-editing { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.omd-clip-textarea { flex: 1; min-height: 110px; font-size: 14px; line-height: 1.75; }
.omd-clip-editactions { display: flex; align-items: center; gap: 6px; margin-top: 8px; }
.omd-clip-count { margin-right: auto; font-size: 11px; color: var(--omd-faint); font-variant-numeric: tabular-nums; }

.omd-compare-cols { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 1px minmax(0, 1fr); gap: 0 12px; margin-top: 10px; overflow: hidden; }
.omd-compare-col { min-width: 0; min-height: 0; overflow-y: auto; padding-bottom: 4px; scrollbar-width: thin; }
.omd-compare-label { display: inline-flex; align-items: center; height: 22px; margin: 0 0 6px; padding: 0 8px; border-radius: 6px; font-size: 10.5px; font-weight: 650; letter-spacing: .04em; }
.omd-compare-col.is-before .omd-compare-label { background: #f1f5f9; color: #587086; }
.omd-compare-col.is-after .omd-compare-label { background: #e6f3ff; color: #16598b; }
.omd-compare-text { margin: 0; font-size: 13px; line-height: 1.76; color: #334c63; white-space: pre-wrap; overflow-wrap: anywhere; }
.omd-compare-divider { align-self: stretch; background: #e6eef5; }
.omd-compare-imglabels { flex: none; display: flex; justify-content: space-between; gap: 8px; margin-top: 7px; font-size: 11px; line-height: 1.5; color: #5f7890; }
.omd-compare-imglabel { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-compare-stage { position: relative; flex: 1; min-height: 150px; margin-top: 8px; overflow: hidden; border-radius: 12px; background: #f1f6fb; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .1); cursor: ew-resize; touch-action: none; user-select: none; }
.omd-compare-img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none; -webkit-user-drag: none; }
.omd-compare-tag { position: absolute; top: 8px; display: inline-flex; align-items: center; height: 21px; padding: 0 7px; border-radius: 6px; background: rgba(255, 255, 255, .88); box-shadow: 0 1px 3px rgba(36, 77, 117, .14); font-size: 10px; font-weight: 650; color: #31536f; pointer-events: none; }
.omd-compare-tag.is-before { left: 8px; }
.omd-compare-tag.is-after { right: 8px; }
.omd-compare-line { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: rgba(255, 255, 255, .94); box-shadow: 0 0 0 1px rgba(33, 118, 183, .32), 0 0 12px rgba(33, 118, 183, .24); pointer-events: none; }
.omd-compare-handle { position: absolute; top: 50%; left: 50%; translate: -50% -50%; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px rgba(33, 118, 183, .34), 0 4px 12px rgba(36, 77, 117, .24); pointer-events: auto; cursor: ew-resize; }
.omd-compare-handle:focus-visible { outline: 2px solid var(--omd-blue); outline-offset: 2px; }
.omd-compare-grip { width: 12px; height: 12px; background: linear-gradient(90deg, transparent 0 3px, #4d7a9c 3px 4.5px, transparent 4.5px 7.5px, #4d7a9c 7.5px 9px, transparent 9px); }
.omd-playpaper.is-compare .omd-play-hint { margin-top: 8px; }
.omd-compare-empty { flex: none; }

/* 纸张菜单 */
.omd-playmenu-scrim { position: absolute; inset: 0; z-index: 58; background: transparent; }
.omd-playmenu { position: absolute; z-index: 59; width: 226px; max-height: min(430px, calc(100% - 16px)); overflow-y: auto; padding: 6px; border: 1px solid rgba(43, 83, 120, .15); border-radius: 14px; background: #fff; box-shadow: 0 2px 6px rgba(36, 77, 117, .07), 0 18px 38px -16px rgba(36, 77, 117, .36); animation: omd-pop .14s ease both; scrollbar-width: thin; }
.omd-playmenu:focus { outline: none; }
.omd-pm-group + .omd-pm-group { margin-top: 4px; padding-top: 4px; border-top: 1px solid #eef3f8; }
.omd-pm-heading { padding: 5px 9px 3px; font-size: 10px; font-weight: 650; letter-spacing: .08em; color: #738a9f; }
.omd-pm-item { display: flex; align-items: center; width: 100%; min-height: 32px; padding: 0 9px; border-radius: 8px; text-align: left; font-size: 12.5px; font-weight: 500; color: #2c465e; transition: background .12s ease, color .12s ease; }
.omd-pm-item:hover, .omd-pm-item:focus-visible { background: #eef6fd; color: #154d76; outline: none; }
.omd-pm-item.is-active { color: #185d96; font-weight: 650; background: #f2f9ff; }
.omd-pm-item.is-active::after { content: "✓"; margin-left: auto; padding-left: 8px; font-size: 11px; color: #2176b7; }
.omd-pm-item.is-danger { color: #9a3d2c; }
.omd-pm-item.is-danger:hover, .omd-pm-item.is-danger:focus-visible { background: #fdf1ee; color: #84301f; }
.omd-deskmenu { width: 226px; }
.omd-pm-shortcut { margin-left: auto; padding-left: 18px; color: #7a8ea2; font-size: 11px; font-weight: 500; letter-spacing: 0; }

/* 导览：场景变暗，目标保持清晰 */
.omd-stage.is-touring .omd-scene { z-index: 46; }
.omd-scene.is-touring .omd-note, .omd-scene.is-touring .omd-zone, .omd-scene.is-touring .omd-stackcard { opacity: .24; transition: opacity .22s ease; }
.omd-scene.is-touring .is-tour-target { opacity: 1 !important; z-index: 62 !important; box-shadow: 0 0 0 2px rgba(33, 118, 183, .44), 0 0 0 7px rgba(33, 118, 183, .13), 0 18px 38px -14px rgba(36, 77, 117, .36) !important; }
.omd-scene.is-touring .omd-note:hover { translate: none; }
.omd-tour { position: absolute; inset: 0; z-index: 64; pointer-events: none; }
.omd-tour-panel { pointer-events: auto; position: absolute; right: 22px; bottom: 96px; width: min(336px, calc(100% - 44px)); padding: 15px 18px 13px; border: 1px solid rgba(43, 83, 120, .13); border-radius: 20px; background: #fff; box-shadow: 0 2px 6px rgba(36, 77, 117, .06), 0 22px 50px -24px rgba(36, 77, 117, .38); animation: omd-pop .18s ease both; }
.omd-tour-top { display: flex; align-items: center; gap: 7px; }
.omd-tour-step { font-size: 11.5px; font-weight: 650; letter-spacing: .04em; color: #1b5d8c; font-variant-numeric: tabular-nums; }
.omd-tour-role { padding: 1px 7px; border-radius: 5px; background: #eaf5ff; color: #185d96; font-size: 10px; font-weight: 650; line-height: 1.55; }
.omd-tour-close { display: grid; place-items: center; flex: none; width: 26px; height: 26px; margin-left: auto; border-radius: 8px; color: #5c7187; }
.omd-tour-close:hover, .omd-tour-close:focus-visible { background: #edf6fe; color: var(--omd-ink); }
.omd-tour-dots { display: flex; gap: 4px; margin: 10px 0 2px; }
.omd-tour-dot { width: 14px; height: 3px; border-radius: 3px; background: #dbe8f4; transition: width .16s ease, background .16s ease; }
.omd-tour-dot.is-past { background: #9bc6e8; }
.omd-tour-dot.is-active { width: 24px; background: var(--omd-blue); }
.omd-tour-title { margin: 10px 0 0; font-size: 18px; font-weight: 650; line-height: 1.42; color: var(--omd-ink); overflow-wrap: anywhere; }
.omd-tour-summary { margin: 7px 0 0; font-size: 13px; line-height: 1.7; color: #435d75; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.omd-tour-meta { margin: 8px 0 0; font-size: 11.5px; line-height: 1.5; color: #5f788f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.omd-tour-actions { display: flex; justify-content: flex-end; gap: 7px; margin-top: 14px; }
.omd-tour-btn { height: 32px !important; padding: 0 13px !important; border-radius: 9px !important; font-size: 12.5px !important; }
.omd-tour-hint { margin: 9px 0 0; font-size: 10.5px; line-height: 1.4; color: var(--omd-faint); text-align: right; }

/* 选区剪报浮钮 */
.omd-selclip { position: absolute; z-index: 66; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 5px; height: 32px; padding: 0 11px; border-radius: 10px; background: #232732; color: #fff; font-size: 12px; font-weight: 600; white-space: nowrap; box-shadow: 0 8px 22px -8px rgba(20, 40, 60, .5), 0 0 0 1px rgba(255, 255, 255, .08) inset; animation: omd-toast-in .14s ease both; }
.omd-selclip:hover, .omd-selclip:focus-visible { background: #174f78; }
.omd-selclip > svg { flex: none; opacity: .9; }

/* ------------------------------------------------------- 新玩法 · 弹层与工具 */

.omd-dialogtop { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.omd-dialoghint { margin: -4px 0 14px; font-size: 12.5px; line-height: 1.68; color: #5b7388; }
.omd-dialog .omd-fieldrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.omd-fieldcount { font-size: 11px; font-weight: 500; color: var(--omd-faint); font-variant-numeric: tabular-nums; }
.omd-dialog textarea.omd-input, .omd-dialog select.omd-input { display: block; width: 100%; margin: 0; padding: 9px 11px; border: 1px solid #c7d5e2; border-radius: 10px; outline: none; background: #fff; color: var(--omd-ink); font: inherit; font-size: 13.5px; line-height: 1.65; }
.omd-dialog textarea.omd-input { resize: vertical; }
.omd-dialog textarea.omd-input:hover, .omd-dialog select.omd-input:hover { border-color: #aabfd2; }
.omd-dialog textarea.omd-input:focus, .omd-dialog select.omd-input:focus { border-color: var(--omd-blue); box-shadow: 0 0 0 3px rgba(33, 118, 183, .12); }
.omd-dialog textarea.omd-input::placeholder { color: var(--omd-faint); opacity: 1; }
.omd-dialog select.omd-input { height: 42px; padding: 0 10px; }
.omd-dialog select.omd-input:disabled { opacity: .55; }
.omd-btn-small { height: 30px; padding: 0 10px; border-radius: 8px; font-size: 12px; }
.omd-callout { margin: 4px 0 12px; padding: 10px 12px; border-radius: 11px; background: #f3f8fd; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .08); font-size: 12.5px; line-height: 1.68; color: #45627c; }
.omd-callout.is-warn { background: #fff8ec; color: #7a4f0d; box-shadow: inset 0 0 0 1px rgba(164, 110, 25, .18); }

/* 剪报 / 对照 / 文件选择 / 一叠 / 约定 / 盖章 / 翻旧纸 对话框 */
.omd-clipdialog { width: min(480px, 92%); }
.omd-clipinput { min-height: 132px; }
.omd-comparedialog { width: min(560px, 94%); }
.omd-comparetabs { display: flex; gap: 3px; margin: 0 0 14px; padding: 3px; border-radius: 11px; background: #eff5fa; }
.omd-comparetabs-btn { flex: 1; height: 31px; border-radius: 8px; color: #52677d; font-size: 12.5px; font-weight: 550; transition: background .13s ease, color .13s ease; }
.omd-comparetabs-btn:hover { color: var(--omd-ink); }
.omd-comparetabs-btn[aria-selected="true"] { background: #fff; color: var(--omd-ink); box-shadow: 0 1px 3px rgba(41, 80, 121, .14), 0 0 0 .5px rgba(41, 80, 121, .05); }
.omd-comparefields { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 12px; }
.omd-comparelabels .omd-field { margin-bottom: 10px; }
.omd-filedialog { width: min(520px, 94%); }
.omd-filesearch { position: relative; margin: 0 0 9px; }
.omd-filesearch > svg { position: absolute; top: 50%; left: 11px; translate: 0 -50%; color: #5c748b; pointer-events: none; }
.omd-filesearch input { display: block; width: 100%; height: 38px; padding: 0 12px 0 34px; border: 1px solid #d5e1ec; border-radius: 10px; outline: none; background: #fff; color: var(--omd-ink); font: inherit; font-size: 13px; }
.omd-filesearch input:hover { border-color: #aabfd2; }
.omd-filesearch input:focus { border-color: var(--omd-blue); box-shadow: 0 0 0 3px rgba(33, 118, 183, .12); }
.omd-filesearch input::placeholder { color: var(--omd-faint); opacity: 1; }
.omd-files-count { margin: 0 2px 5px; font-size: 11.5px; color: var(--omd-faint); }
.omd-filelist { display: flex; flex-direction: column; gap: 2px; max-height: min(44vh, 330px); overflow-y: auto; padding: 2px; scrollbar-width: thin; }
.omd-filerow { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 46px; padding: 6px 8px; border-radius: 10px; text-align: left; transition: background .12s ease; }
.omd-filerow:hover, .omd-filerow:focus-visible { background: #eff7fe; outline: none; }
.omd-filerow.is-busy { opacity: .6; }
.omd-filerow:disabled { cursor: default; }
.omd-filerow-ext { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; background: #edf5fc; color: #285f88; font-size: 9.5px; font-weight: 700; letter-spacing: .03em; }
.omd-filerow-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.omd-filerow-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; font-weight: 600; line-height: 1.4; color: #223d54; }
.omd-filerow-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; line-height: 1.45; color: #60788f; }
.omd-filerow-meta { flex: none; font-size: 10.5px; color: #6a8298; white-space: nowrap; font-variant-numeric: tabular-nums; }
.omd-files-state { margin: 12px 2px; font-size: 12.5px; line-height: 1.65; color: #54708a; }
.omd-files-state.is-error { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; color: #9e3a24; }
.omd-files-state p { margin: 0; }
.omd-stackdialog { width: min(480px, 94%); }
.omd-stackpick { margin-bottom: 6px; }
.omd-stackpicklist { display: flex; flex-direction: column; gap: 2px; max-height: min(38vh, 270px); margin-top: 5px; padding: 2px; overflow-y: auto; scrollbar-width: thin; }
.omd-stackpickrow { display: flex; align-items: flex-start; gap: 9px; width: 100%; padding: 7px 8px; border-radius: 10px; text-align: left; transition: background .12s ease, box-shadow .12s ease; }
.omd-stackpickrow:hover, .omd-stackpickrow:focus-visible { background: #f1f8fe; outline: none; }
.omd-stackpickrow.is-selected { background: #edf7ff; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .16); }
.omd-stackpickbox { flex: none; width: 16px; height: 16px; margin-top: 2px; border-radius: 5px; }
.omd-stackpickrow.is-selected .omd-stackpickbox { border-color: var(--omd-blue); background: var(--omd-blue); color: #fff; }
.omd-stackpickmain { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.omd-stackpicktitle { display: flex; align-items: center; gap: 6px; min-width: 0; }
.omd-stackpickrole { flex: none; padding: 1px 6px; border-radius: 5px; background: #eef5fb; color: #5b738a; font-size: 10px; font-weight: 600; line-height: 1.5; }
.omd-stackpickname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; font-weight: 600; color: #223d54; }
.omd-stackpickpreview { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; line-height: 1.5; color: #627b91; }
.omd-stack-sheetlist { display: flex; flex-direction: column; gap: 6px; max-height: min(42vh, 320px); margin-top: 12px; padding-right: 2px; overflow-y: auto; scrollbar-width: thin; }
.omd-stack-sheetrow { display: flex; align-items: flex-start; gap: 8px; padding: 9px 10px; border-radius: 11px; background: #f8fbff; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .08); }
.omd-stack-sheetrole { flex: none; margin-top: 1px; padding: 1px 6px; border-radius: 5px; background: #eaf4fd; color: #2c6288; font-size: 10px; font-weight: 650; line-height: 1.55; }
.omd-stack-sheetsummary { flex: 1; min-width: 0; }
.omd-stack-sheettitle { font-size: 13.5px; font-weight: 600; line-height: 1.45; color: #223d54; overflow-wrap: anywhere; }
.omd-stack-sheetpreview { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 2px; font-size: 12px; line-height: 1.55; color: #5d768d; overflow-wrap: anywhere; }
.omd-stack-sheetlist .omd-play-empty { margin-top: 4px; }
.omd-reminderdialog { width: min(440px, 92%); }
.omd-reminder-fixed { margin: 0 0 14px; padding: 10px 12px; border-radius: 10px; background: #f4f9fe; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .08); font-size: 13px; font-weight: 550; line-height: 1.55; color: #2b4c68; overflow-wrap: anywhere; }
.omd-reminder-quick { display: flex; flex-wrap: wrap; gap: 6px; margin: -6px 0 14px; }
.omd-chipbtn { height: 28px; padding: 0 10px; border-radius: 999px; background: #f0f7fe; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .12); color: #215f8c; font-size: 11.5px; font-weight: 550; white-space: nowrap; transition: background .13s ease; }
.omd-chipbtn:hover, .omd-chipbtn:focus-visible { background: #e2f2ff; }
.omd-existing { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 0 6px; padding: 9px 11px; border-radius: 10px; background: #fbf7ee; box-shadow: inset 0 0 0 1px rgba(164, 110, 25, .14); font-size: 12px; line-height: 1.55; color: #6b4c16; }
.omd-existing-clear { flex: none; height: 26px; padding: 0 9px; border-radius: 7px; background: rgba(164, 110, 25, .12); color: #7a4f0d; font-size: 11.5px; font-weight: 600; white-space: nowrap; }
.omd-existing-clear:hover, .omd-existing-clear:focus-visible { background: rgba(164, 110, 25, .2); }
.omd-existing-clear:disabled { opacity: .5; cursor: default; }
.omd-marksdialog { width: min(440px, 92%); }
.omd-marksgrid { display: flex; flex-wrap: wrap; gap: 6px; }
.omd-markbtn { height: 34px; padding: 0 12px; border-radius: 9px; background: #f6fafe; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .12); color: #3b566f; font-size: 12.5px; font-weight: 550; white-space: nowrap; transition: background .13s ease, box-shadow .13s ease, color .13s ease; }
.omd-markbtn:hover, .omd-markbtn:focus-visible { background: #eaf5ff; color: #174f78; }
.omd-markbtn[aria-pressed="true"] { background: var(--omd-blue); color: #fff; box-shadow: inset 0 1px 2px rgba(255, 255, 255, .25), 0 2px 5px rgba(24, 72, 105, .16); }
.omd-markbtn.is-none[aria-pressed="true"] { background: #eaf1f7; color: #2e4c68; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .16); }
.omd-resurfacedialog { width: min(460px, 93%); }
.omd-resurface-tabs { display: flex; gap: 3px; margin: 0 0 12px; padding: 3px; border-radius: 11px; background: #eff5fa; }
.omd-resurface-tab { flex: 1; height: 32px; border-radius: 8px; color: #52677d; font-size: 12.5px; font-weight: 550; transition: background .13s ease, color .13s ease; }
.omd-resurface-tab:hover { color: var(--omd-ink); }
.omd-resurface-tab[aria-selected="true"] { background: #fff; color: var(--omd-ink); box-shadow: 0 1px 3px rgba(41, 80, 121, .14), 0 0 0 .5px rgba(41, 80, 121, .05); }
.omd-resurface-card { position: relative; margin: 4px 2px 16px; padding: 17px 20px 17px; min-height: 158px; border-radius: 16px; background: linear-gradient(172deg, #ffffff 0%, #fbfdff 68%, #f4f9ff 100%); box-shadow: 0 5px 0 -1px #eef7ff, 0 5px 0 0 rgba(43, 83, 120, .08), 0 10px 0 -2px #f5faff, 0 10px 0 0 rgba(43, 83, 120, .06), 0 20px 30px -22px rgba(49, 88, 129, .32); animation: omd-pop .18s ease both; }
.omd-resurface-card.is-draw { background: linear-gradient(172deg, #fffdf9 0%, #fff 70%, #f7fbff 100%); }
.omd-resurface-tagrow { display: flex; align-items: center; gap: 8px; }
.omd-resurface-date { font-size: 11.5px; color: #60788f; }
.omd-resurface-title { margin: 10px 0 0; font-size: 19px; font-weight: 650; line-height: 1.42; color: var(--omd-ink); overflow-wrap: anywhere; }
.omd-resurface-summary { margin: 8px 0 0; font-size: 13.5px; line-height: 1.72; color: #405a72; white-space: pre-wrap; overflow-wrap: anywhere; }
.omd-resurface-more { margin: 12px 0 0; font-size: 11.5px; color: var(--omd-faint); }
.omd-resurface-actions { flex-wrap: wrap; margin-top: 16px !important; }
.omd-resurface-actions .omd-btn-ghost { margin-right: auto; order: 0; }
.omd-resurface-actions .omd-btn:first-child { order: -1; }
.omd-resurface-actions .omd-btn-primary { order: 2; }

/* 草图纸 */
.omd-sketchdialog { width: min(720px, 95%); padding: 22px 24px 20px; }
.omd-sketchtools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin: 0 0 10px; }
.omd-sketchgroup { display: flex; align-items: center; gap: 3px; padding: 3px; border-radius: 11px; background: #eff5fa; }
.omd-sketchcolor, .omd-sketchsize { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 9px; border-radius: 8px; color: #4f687f; font-size: 11.5px; font-weight: 550; white-space: nowrap; transition: background .13s ease, color .13s ease, box-shadow .13s ease; }
.omd-sketchcolor:hover, .omd-sketchsize:hover { color: #1c4d73; }
.omd-sketchcolor[aria-pressed="true"], .omd-sketchsize[aria-pressed="true"] { background: #fff; color: var(--omd-ink); box-shadow: 0 1px 3px rgba(41, 80, 121, .14), 0 0 0 .5px rgba(41, 80, 121, .05); }
.omd-sketchswatch { flex: none; width: 12px; height: 12px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .06); }
.omd-sketchcolor.is-ink .omd-sketchswatch { background: #1f5f90; }
.omd-sketchcolor.is-graphite .omd-sketchswatch { background: #37485a; }
.omd-sketchcolor.is-amber .omd-sketchswatch { background: #a8681e; }
.omd-sketchdot { flex: none; display: block; border-radius: 50%; background: currentColor; }
.omd-sketchpaper { overflow: hidden; border-radius: 15px; background: #fffdf9; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .12), 0 8px 20px -14px rgba(49, 88, 129, .28); }
.omd-sketchcanvas { display: block; width: 100%; height: auto; aspect-ratio: 640 / 420; touch-action: none; cursor: crosshair; -webkit-user-drag: none; user-select: none; }
.omd-sketch-empty { margin: 7px 2px 0; font-size: 11.5px; line-height: 1.5; color: var(--omd-faint); }
.omd-sketchfoot { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.omd-sketchfoottools { display: flex; gap: 6px; }
.omd-sketchactions { margin-top: 0 !important; }

/* 明信片 */
.omd-postcarddialog { width: min(780px, 95%); }
.omd-postcard-frame { display: grid; place-items: center; aspect-ratio: 1024 / 640; overflow: hidden; border-radius: 16px; background: #f1f7fd; box-shadow: 0 1px 2px rgba(36, 77, 117, .06), 0 16px 34px -22px rgba(49, 88, 129, .32), 0 0 0 1px rgba(43, 83, 120, .1); }
.omd-postcard-img { display: block; width: 100%; height: 100%; object-fit: contain; }
.omd-postcard-wait { font-size: 12.5px; color: #5b7388; }
.omd-postcard-canvas { display: none; }
.omd-postcard-download { text-decoration: none; }
.omd-postcarddialog .omd-dialog-actions { margin-top: 14px; }

/* 新玩法 sheet */
.omd-tray.omd-playsheet { width: min(444px, calc(100% - 36px)); border-radius: 22px; }
.omd-playsheet .omd-tray-head { padding: 16px 14px 10px 18px; }
.omd-playtitle { display: flex; align-items: center; gap: 7px; }
.omd-playtitle > svg { flex: none; color: var(--omd-blue); }
.omd-playscroll { padding: 2px 10px 12px; }
.omd-playlist { list-style: none; margin: 0; padding: 0; }
.omd-playrow { display: grid; grid-template-columns: 26px minmax(0, 1fr); gap: 2px 8px; padding: 11px 6px 11px 4px; }
.omd-playrow + .omd-playrow { border-top: 1px solid #edf3f9; }
.omd-playnum { grid-row: 1 / span 3; padding-top: 1px; font-size: 11px; font-weight: 650; letter-spacing: .03em; color: #7a99b4; font-variant-numeric: tabular-nums; }
.omd-playcontent { min-width: 0; }
.omd-playrowtitle { margin: 0; font-size: 13.5px; font-weight: 650; line-height: 1.45; letter-spacing: .01em; color: var(--omd-ink); }
.omd-playrowdesc { margin: 3px 0 0; font-size: 12px; line-height: 1.65; color: #567086; text-wrap: pretty; }
.omd-playactions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
.omd-playbtn { height: 29px; padding: 0 11px; border-radius: 8px; background: #f0f7fe; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .1); color: #1b5b87; font-size: 12px; font-weight: 600; white-space: nowrap; transition: background .13s ease, color .13s ease, transform .1s ease; }
.omd-playbtn:hover, .omd-playbtn:focus-visible { background: #e2f2ff; color: #124d7b; }
.omd-playbtn:active { transform: translateY(1px); }
.omd-playbtn.is-primary { background: #e4f3ff; color: #145381; }
.omd-playbtn.is-primary:hover, .omd-playbtn.is-primary:focus-visible { background: #d5ecff; }
.omd-playprompts { display: flex; flex-direction: column; gap: 5px; margin-top: 8px; }
.omd-playprompt { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; width: 100%; padding: 7px 9px; border-radius: 9px; background: #f6fafe; box-shadow: inset 0 0 0 1px rgba(53, 85, 121, .08); text-align: left; font-size: 11.5px; line-height: 1.55; color: #35536d; transition: background .13s ease, box-shadow .13s ease; }
.omd-playprompt:hover, .omd-playprompt:focus-visible { background: #ebf6ff; box-shadow: inset 0 0 0 1px rgba(33, 118, 183, .2); }
.omd-playprompttext { min-width: 0; overflow-wrap: anywhere; }
.omd-playpromptcopy { flex: none; color: #1c5f90; font-weight: 600; white-space: nowrap; opacity: .82; }
.omd-playfoot { margin: 8px 8px 2px; padding-top: 10px; border-top: 1px solid #edf3f9; font-size: 11px; line-height: 1.6; color: var(--omd-faint); }
.omd-ctxplay { color: #1b5b87; }

@media (max-width: 640px) {
  .omd-comparefields { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .omd-dialog { padding: 20px 18px; }
  .omd-sketchdialog { padding: 18px 14px 14px; }
  .omd-tour-panel { right: 12px; bottom: 82px; }
  .omd-playsheet .omd-tray-head { padding: 14px 10px 8px 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .omd-note.is-pointed, .omd-zone.is-pointed, .omd-playmenu, .omd-tour-panel, .omd-resurface-card, .omd-selclip { animation: none; }
  .omd-note.is-pointed { box-shadow: 0 0 0 2px rgba(33, 118, 183, .46), var(--omd-lift); }
  .omd-zone.is-pointed { box-shadow: 0 0 0 2px rgba(33, 118, 183, .46), inset 0 0 0 1px rgba(255, 255, 255, .45); }
  .omd-scene.is-touring .omd-note, .omd-scene.is-touring .omd-zone, .omd-scene.is-touring .omd-stackcard, .omd-tour-dot { transition: none; }
  .omd-scene.is-touring .omd-note:hover { translate: none; }
}

@keyframes omd-drop { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-chat-in { from { opacity: 0; translate: 14px 0; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-toast-in { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes omd-sheet-in { from { opacity: 0; translate: 0 -6px; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-pop { from { opacity: 0; transform: translateY(-4px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes omd-pulse { 0%,100% { opacity: .32; } 50% { opacity: 1; } }
@keyframes omd-skeleton { from { background-position: 100% 0; } to { background-position: -120% 0; } }

@media (max-width: 820px) {
  .omd-top { min-height: 62px; padding: 12px 12px 8px; gap: 4px; }
  .omd-brand { margin-right: 0; }
  .omd-mark { width: 32px; height: 32px; }
  .omd-tabs { gap: 2px; padding: 4px 2px; }
  .omd-tabslot { height: 34px; padding-left: 4px; }
  .omd-tab { padding: 0 8px 0 1px; font-size: 14px; }
  .omd-tabslot.is-current > .omd-tab { padding-right: 2px; }
  .omd-tabicon { width: 26px; height: 26px; margin-right: 2px; }
  .omd-tabmore { width: 22px; height: 22px; margin-right: 4px; }
  .omd-topright { gap: 4px; padding-left: 4px; }
  .omd-tasktoggle { padding: 0 7px; gap: 5px; }
  .omd-taskbtn-label, .omd-topinfo { display: none; }
  .omd-dock { bottom: max(12px, env(safe-area-inset-bottom)); padding: 5px; gap: 0; max-width: calc(100% - 16px); }
  .omd-dockbtn { flex-direction: column; justify-content: center; gap: 2px; height: 55px; padding: 3px 8px; border-radius: 13px; font-size: 12px; }
  .omd-dockbtn svg { width: 22px; height: 22px; }
  .omd-zoomctl { left: 12px; top: 12px; }
  .omd-toast { bottom: 88px; }
  .omd-tray { top: 62px; right: 12px; max-height: calc(100% - 82px); }
  .omd-empty { padding-bottom: 88px; }
}

@media (prefers-reduced-motion: reduce) {
  .omd-note, .omd-taskpaper, .omd-sessioncard, .omd-sessionhandoff, .omd-chatwin, .omd-toast, .omd-shade, .omd-dockbtn, .omd-btn, .omd-tabslot, .omd-tab, .omd-tabicon, .omd-tabmore, .omd-wsicon, .omd-ipop-shade, .omd-iconpop, .omd-icon-tab, .omd-iconopt, .omd-iconopt-mark, .omd-iconcheck, .omd-tone-dot, .omd-emoji-opt, .omd-ipop-close, .omd-wsmenu-shade, .omd-wsmenu, .omd-wsmenuitem, .omd-workspace-dialog, .omd-x, .omd-dot, .omd-tray, .omd-tray-new, .omd-tray-tab, .omd-tasktoggle, .omd-taskbtn, .omd-taskrow, .omd-mem-forget, .omd-mem-toggle, .omd-mem-toggle > svg, .omd-mem-more, .omd-tray-search input, .omd-tray-search-clear, .omd-taskaction, .omd-taskremove, .omd-taskdeliverable, .omd-zoomb, .omd-zoompct { animation: none; transition: none; }
  .omd-chatdot.is-live, .omd-sessionstate-rotor, .omd-sessionstate-arc, .omd-taskdot.is-running, .omd-by.is-writing::before, .omd-taskstatus.is-running .omd-taskstatus-dot, .omd-taskstep.is-active .omd-taskstep-mark::after { animation: none; }
  .omd-note:hover, .omd-note.is-live, .omd-taskpaper:hover, .omd-taskpaper.is-live, .omd-sessioncard:hover, .omd-dockbtn:hover, .omd-dockbtn:active, .omd-btn:active, .omd-tabslot:active, .omd-tasktoggle:active, .omd-taskbtn:active { translate: none; transform: none; }
  .omd-linkgo { transition: none; }
  .omd-scene { transition: none; }
  .omd-skeleton-note { animation: none; }
}
`

    // The Session header sits outside DeskBoard, so its entry needs one small
    // global rule of its own. All other desk styles still live with the desk.
    const HEADER_CSS = String.raw`
.omd-headbtn {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--dsw-radius-md, 8px);
  appearance: none; -webkit-appearance: none; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-secondary, #5c7187);
  transition: background .14s ease;
  -webkit-tap-highlight-color: transparent;
}
.omd-headbtn:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, .12)); }
.omd-headbtn:focus-visible { outline: 2px solid var(--dsw-alias-accent-primary, #2176b7); outline-offset: 2px; }
.omd-headbtn img { display: block; }
@media (prefers-reduced-motion: reduce) { .omd-headbtn { transition: none; } }
`


    function TaskIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true,
      },
        h('circle', { cx: '5.1', cy: '6.4', r: '1.15', fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: '5.1', cy: '12', r: '1.15', fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: '5.1', cy: '17.6', r: '1.15', fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'M9.3 6.4h10.2M9.3 12h10.2M9.3 17.6h6.4' }),
      )
    }

    function MoreIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'currentColor', 'aria-hidden': true,
      },
        h('circle', { cx: '5.5', cy: '12', r: '1.45' }),
        h('circle', { cx: '12', cy: '12', r: '1.45' }),
        h('circle', { cx: '18.5', cy: '12', r: '1.45' }),
      )
    }

    function ActivityIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M4 6.5h16M4 12h10.5M4 17.5h16' }),
        h('circle', { cx: '18.2', cy: '12', r: '1.7', fill: 'currentColor', stroke: 'none' }),
      )
    }

    function SearchIcon({ size = 15 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('circle', { cx: '11', cy: '11', r: '7' }),
        h('path', { d: 'm20 20-3.6-3.6' }),
      )
    }

    function TrashIcon({ size = 15 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M4 7h16M9 7V4.6A1.6 1.6 0 0 1 10.6 3h2.8A1.6 1.6 0 0 1 15 4.6V7' }),
        h('path', { d: 'M6.2 7l.8 12.2A1.9 1.9 0 0 0 8.9 21h6.2a1.9 1.9 0 0 0 1.9-1.8L17.8 7' }),
        h('path', { d: 'M10.2 11v6m3.6-6v6' }),
      )
    }

    function ResetIcon({ size = 13 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5' }),
        h('path', { d: 'M3.5 4.5v4h4' }),
      )
    }

    function ArchiveIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('rect', { x: '3.5', y: '4', width: '17', height: '4', rx: '1.2' }),
        h('path', { d: 'M5.2 8v10.3A1.7 1.7 0 0 0 6.9 20h10.2a1.7 1.7 0 0 0 1.7-1.7V8' }),
        h('path', { d: 'M9.8 12.7h4.4' }),
      )
    }

    function CaretIcon({ size = 10 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 2.1, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'm6 9 6 6 6-6' }))
    }

    function BookmarkIcon({ size = 12 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M6.8 4.5h10.4a1 1 0 0 1 1 1V20l-6.2-3.8L5.8 20V5.5a1 1 0 0 1 1-1Z' }))
    }

    function GearIcon({ size = 13 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('circle', { cx: 12, cy: 12, r: 3.1 }),
        h('path', { d: 'M12 2.9v2.2M12 18.9v2.2M2.9 12h2.2M18.9 12h2.2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5' }),
      )
    }

    // ------------------------------------------------------- 本桌 · 记忆本

    /**
     * One entry of the desk's own memory: a source label, a readable
     * headline, a preview that opens into the full gist, and a quiet forget.
     */
    function MemoryItem({ entry, onForget }) {
      const card = memoryCard(entry)
      const [open, setOpen] = useState(false)
      const [overflow, setOverflow] = useState(false)
      const bodyRef = useRef(null)
      useEffect(() => {
        const element = bodyRef.current
        if (!element || open) return undefined
        const measure = () => {
          if (!bodyRef.current) return
          setOverflow(bodyRef.current.scrollHeight > bodyRef.current.clientHeight + 1)
        }
        measure()
        if (typeof ResizeObserver === 'undefined') return undefined
        const observer = new ResizeObserver(measure)
        observer.observe(element)
        return () => observer.disconnect()
      }, [open, card.body])
      const kindKey = card.kind === 'done' ? 'memory.kind.done' : card.kind === 'seen' ? 'memory.kind.seen' : 'memory.kind.note'
      const dateLabel = memoryDateLabel(entry.updatedAt || entry.createdAt, new Date(), tt('memory.locale') === 'zh')
      return h('article', { className: 'omd-mem is-' + card.kind },
        h('div', { className: 'omd-mem-head' },
          h('span', { className: 'omd-mem-kind is-' + card.kind }, tt(kindKey)),
          card.title ? h('h4', { className: 'omd-mem-title' }, card.title) : null,
        ),
        card.body ? h('p', {
          ref: bodyRef,
          className: 'omd-mem-body' + (open ? '' : ' is-clamped'),
        }, card.body) : null,
        h('div', { className: 'omd-mem-foot' },
          h('time', {
            className: 'omd-mem-date',
            dateTime: entry.updatedAt || entry.createdAt || undefined,
          }, dateLabel),
          overflow ? h('button', {
            type: 'button', className: 'omd-mem-toggle', 'aria-expanded': open ? 'true' : 'false',
            onClick: () => setOpen((value) => !value),
          }, open ? tt('memory.less') : tt('memory.more'), h(CaretIcon, { size: 10 })) : null,
          h('button', {
            type: 'button', className: 'omd-mem-forget',
            title: tt('memory.forget'), 'aria-label': tt('memory.forget'),
            onClick: () => { if (typeof onForget === 'function') onForget(entry) },
          }, tt('memory.forgetShort')),
        ),
      )
    }

    /** One long-term thing the user asked the assistant to remember. */
    function RememberedItem({ memory, onForget }) {
      const dateLabel = memoryDateLabel(memory.createdAt || memory.updatedAt, new Date(), tt('memory.locale') === 'zh')
      return h('div', { className: 'omd-keep-item' },
        h('p', { className: 'omd-keep-text' },
          h('span', { className: 'omd-keep-pin', 'aria-hidden': true }, h(BookmarkIcon, { size: 12 })),
          h('span', null, memory.text),
        ),
        h('div', { className: 'omd-keep-foot' },
          h('time', {
            className: 'omd-keep-date',
            dateTime: memory.createdAt || memory.updatedAt || undefined,
          }, dateLabel),
          h('button', {
            type: 'button', className: 'omd-mem-forget is-keep',
            title: tt('memory.forgetLong'), 'aria-label': tt('memory.forgetLong'),
            onClick: () => { if (typeof onForget === 'function') onForget(memory) },
          }, tt('memory.forgetShort')),
        ),
      )
    }

    // ------------------------------------------------------------- 便签

    function NoteCard(props) {
      const {
        note, scale, onPatch, onDelete, autofocus, onQuote, writing = false, onResumeHandoff, resumeBusy = false,
        onPlay, menuOpen = false, due = false, onAckReminder, onKeepScratch, pointed = false, tourTarget = false,
      } = props
      const scratch = note.scratch === true
      const title = noteTitleClient(note)
      const [draft, setDraft] = useState(note.body)
      const [focused, setFocused] = useState(false)
      const [live, setLive] = useState(null)
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      const resizeRef = useRef(null)
      const textareaRef = useRef(null)

      useEffect(() => {
        // A growing draft always mirrors the Host, even if the paper was clicked.
        if (!focused || writing) setDraft(note.body)
      }, [note.body, focused, writing])

      useEffect(() => {
        if (autofocus && textareaRef.current) textareaRef.current.focus()
      }, [autofocus])

      // 输入停顿一下，改动就落回 Host 的桌子状态。
      useEffect(() => {
        if (!focused || writing || draft === note.body) return undefined
        const timer = setTimeout(() => { onPatch(note.id, { body: draft }) }, 700)
        return () => clearTimeout(timer)
      }, [draft, focused, writing, note.body, note.id, onPatch])

      useEffect(() => {
        if (live !== null && dragRef.current === null && resizeRef.current === null
          && live.x === note.x && live.y === note.y && live.w === note.w && live.h === note.h) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, note.x, note.y, note.w, note.h])

      const frame = live ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const setFrame = (next) => { liveRef.current = next; setLive(next) }
      const frameNow = () => liveRef.current ?? { x: note.x, y: note.y, w: note.w, h: note.h }

      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button')) return
        event.preventDefault()
        const start = frameNow()
        dragRef.current = { sx: event.clientX, sy: event.clientY, frame: start }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        setFrame(start)
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.h)
        setFrame({ ...drag.frame, x, y })
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        // Dropping a note over a floating conversation adds it as a manual reference.
        const under = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(event.clientX, event.clientY) : null
        const chat = under && typeof under.closest === 'function' ? under.closest('.omd-chatwin') : null
        const targetSession = chat ? chat.getAttribute('data-session-id') : null
        if (targetSession && typeof onQuote === 'function') {
          liveRef.current = null
          setLive(null)
          onQuote(note.id, targetSession)
          return
        }
        const current = frameNow()
        if (Math.abs(current.x - drag.frame.x) > 0.5 || Math.abs(current.y - drag.frame.y) > 0.5) {
          onPatch(note.id, { x: current.x, y: current.y })
        }
        setFrame({ ...current })
      }

      const startResize = (event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        resizeRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
      }
      const moveResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        const w = clamp(resize.frame.w + (event.clientX - resize.sx) / scale, 210, 560)
        const h = clamp(resize.frame.h + (event.clientY - resize.sy) / scale, 130, 620)
        setFrame({ ...resize.frame, w, h })
      }
      const endResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        resizeRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const current = frameNow()
        if (Math.abs(current.w - resize.frame.w) > 0.5 || Math.abs(current.h - resize.frame.h) > 0.5) {
          onPatch(note.id, { w: current.w, h: current.h, autoSize: false })
        }
        setFrame({ ...current })
      }

      const commit = () => {
        if (writing) return
        if (draft !== note.body) onPatch(note.id, { body: draft })
      }

      return h('article', {
        className: 'omd-note is-user' + (live !== null ? ' is-live' : '') + (focused ? ' is-focused' : '') + (writing ? ' is-writing' : '')
          + (scratch ? ' is-scratch' : '') + (due ? ' is-due' : '') + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : ''),
        'data-note-id': note.id,
        'data-tour-target': tourTarget ? 'true' : undefined,
        style: {
          left: frame.x, top: frame.y, width: frame.w, height: frame.h,
          '--omd-tint': COLORS[note.color] ?? COLORS[0],
          '--omd-next': COLORS[((note.color || 0) + 1) % COLORS.length],
          zIndex: live !== null ? 60 : 1,
        },
      },
        h('div', {
          className: 'omd-notebar',
          onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
        },
          h('button', {
            type: 'button', className: 'omd-dot', title: tt('note.color'), 'aria-label': tt('note.color'),
            onClick: () => onPatch(note.id, { color: ((note.color || 0) + 1) % COLORS.length }),
          }),
          h('div', { className: 'omd-grip', 'aria-hidden': true }),
          scratch ? h('span', { className: 'omd-scratchtag', title: tt('scratch.discardHint') }, tt('scratch.tag'))
            : note.handoff ? h('span', { className: 'omd-handoff-tag' }, tt('handoff.badge'))
            : (note.progress ? h('span', { className: 'omd-progress-tag', title: tt('progress.hint') }, tt('progress.badge')) : (note.by === 'agent' ? h('span', {
            className: 'omd-by' + (writing ? ' is-writing' : ''),
            title: writing ? tt('note.writing') : tt('note.agent'),
          }, writing ? tt('note.writing') : 'Agent') : h('span', { className: 'omd-user-tag', title: tt('paper.userTagHint') }, tt('paper.tag.yours')))),
          h('button', {
            type: 'button', className: 'omd-morebtn' + (menuOpen ? ' is-open' : ''),
            title: tt('menu.aria', { title }), 'aria-label': tt('menu.aria', { title }),
            'aria-haspopup': 'menu', 'aria-expanded': menuOpen ? 'true' : 'false',
            onClick: (event) => { event.stopPropagation(); if (typeof onPlay === 'function') onPlay(note, event) },
          }, h(MoreIcon, { size: 15 })),
          h('button', {
            type: 'button', className: 'omd-x', title: tt('note.delete'), 'aria-label': tt('note.delete'),
            onClick: () => onDelete(note.id),
          }, h(XIcon, { size: 12 })),
        ),
        h(PaperBadges, { note, due, onAck: onAckReminder }),
        h('textarea', {
          ref: textareaRef,
          className: 'omd-note-text',
          value: draft,
          readOnly: writing,
          placeholder: writing ? tt('note.draftPlaceholder') : (scratch ? tt('scratch.placeholder') : tt('note.placeholder')),
          spellCheck: false,
          'aria-label': scratch ? tt('scratch.aria') : tt('note.aria'),
          onChange: (event) => { if (!writing) setDraft(event.target.value) },
          onFocus: () => setFocused(true),
          onBlur: () => { setFocused(false); commit() },
        }),
        scratch ? h('div', { className: 'omd-scratchfoot' },
          h('button', {
            type: 'button', className: 'omd-scratchkeep', title: tt('scratch.keepHint'),
            onClick: () => { if (typeof onKeepScratch === 'function') onKeepScratch(note.id, draft) },
          }, tt('scratch.keep')),
          h('button', {
            type: 'button', className: 'omd-scratchdiscard', title: tt('scratch.discardHint'),
            onClick: () => onDelete(note.id),
          }, tt('scratch.discard')),
        ) : null,
        note.handoff && typeof onResumeHandoff === 'function' ? h('div', { className: 'omd-handoff-foot' },
          h('button', {
            type: 'button', className: 'omd-handoff-resume', disabled: resumeBusy,
            title: tt('handoff.resumeHint'),
            onClick: () => onResumeHandoff(note.id),
          }, resumeBusy ? tt('handoff.resuming') : tt('handoff.resume')),
        ) : null,
        h('span', {
          className: 'omd-resize', 'aria-hidden': true, title: tt('note.autoSizeHint'),
          onPointerDown: startResize, onPointerMove: moveResize, onPointerUp: endResize, onPointerCancel: endResize,
          onDoubleClick: (event) => {
            event.preventDefault()
            event.stopPropagation()
            liveRef.current = null
            setLive(null)
            onPatch(note.id, { autoSize: true })
          },
        }),
      )
    }

    // ------------------------------------------------- Agent 纸：成果 / 文档 / 清单 / 短便签
    // One cool-white paper family for everything the Agent leaves on the
    // canvas. Covers show title + a glance; details open in place and the
    // paper grows into its reading height. User notes stay warm sticky notes.
    function AgentPaper(props) {
      const {
        note, scale, onPatch, onDelete, onArchive, onQuote, writing = false, sourceTitle = '',
        sourceKnown = false, onToggleChecklist,
        onPlay, menuOpen = false, due = false, onAckReminder, pointed = false, tourTarget = false,
      } = props
      const role = clientNoteRole(note)
      const folded = paperIsFolded(note)
      const [draft, setDraft] = useState(note.body)
      const [focused, setFocused] = useState(false)
      const [live, setLive] = useState(null)
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      const textareaRef = useRef(null)

      useEffect(() => { if (!focused || writing) setDraft(note.body) }, [note.body, focused, writing])
      useEffect(() => {
        if (live !== null && dragRef.current === null
          && live.x === note.x && live.y === note.y && live.w === note.w && live.h === note.h) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, note.x, note.y, note.w, note.h])
      useEffect(() => {
        if (!focused || writing || draft === note.body) return undefined
        const timer = setTimeout(() => { onPatch(note.id, { body: draft }) }, 700)
        return () => clearTimeout(timer)
      }, [draft, focused, writing, note.body, note.id, onPatch])

      const frame = live ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const frameNow = () => liveRef.current ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const setFrame = (next) => { liveRef.current = next; setLive(next) }

      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button, a, input, textarea')) return
        event.preventDefault()
        dragRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        setFrame(frameNow())
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.h)
        setFrame({ ...drag.frame, x, y })
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const under = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(event.clientX, event.clientY) : null
        const chat = under && typeof under.closest === 'function' ? under.closest('.omd-chatwin') : null
        const targetSession = chat ? chat.getAttribute('data-session-id') : null
        if (targetSession && typeof onQuote === 'function') {
          liveRef.current = null
          setLive(null)
          onQuote(note.id, targetSession)
          return
        }
        const current = frameNow()
        if (Math.abs(current.x - drag.frame.x) > 0.5 || Math.abs(current.y - drag.frame.y) > 0.5) {
          onPatch(note.id, { x: current.x, y: current.y })
        }
        setFrame({ ...current })
      }

      const commit = () => {
        if (writing) return
        if (draft !== note.body) onPatch(note.id, { body: draft })
      }
      const toggleFold = (event) => {
        if (event) event.stopPropagation()
        onPatch(note.id, { folded: !folded })
      }
      const title = noteTitleClient(note)
      const editable = (role === 'doc' || role === 'note') && !writing
      const source = sourceKnown ? tt('paper.source', { title: sourceTitle }) : tt('paper.sourceUnknown')
      const toneClass = role === 'outcome' ? 'is-outcome' : role === 'doc' ? 'is-doc' : role === 'checklist' ? 'is-checklist' : 'is-agentnote'

      let body = null
      if (role === 'outcome') {
        const points = Array.isArray(note.outcome && note.outcome.points) ? note.outcome.points : []
        const detail = outcomeDetail(note)
        const ownDetail = Boolean(note.outcome && Object.prototype.hasOwnProperty.call(note.outcome, 'detail'))
        body = h(React.Fragment, null,
          h('h3', { className: 'omd-paper-title' }, title),
          folded || ownDetail
            ? h('p', { className: 'omd-paper-result' }, note.outcome && note.outcome.result ? note.outcome.result : '')
            : null,
          expandedOr(folded, null, outcomeHasDetail(note)
            ? h('div', { className: 'omd-paper-detail omd-paper-outcome-detail' },
                points.length > 0 ? h('ul', { className: 'omd-outcome-points' }, points.map((point, index) => h('li', { key: index }, point))) : null,
                detail ? h('p', { className: 'omd-outcome-detailtext' }, detail) : null,
              )
            : null),
        )
      } else if (role === 'checklist') {
        const items = checklistItemsOf(note)
        const shown = folded ? items.slice(0, 3) : items
        const done = items.filter((item) => item.done).length
        body = h(React.Fragment, null,
          h('h3', { className: 'omd-paper-title' }, title),
          h('ol', { className: 'omd-checklist' },
            shown.map((item, index) => h('li', { key: `${index}-${item.text}` },
              h('button', {
                type: 'button', className: 'omd-checkitem' + (item.done ? ' is-done' : ''),
                'aria-pressed': item.done ? 'true' : 'false',
                'aria-label': tt('paper.toggleItem', { text: item.text }),
                onClick: () => { if (typeof onToggleChecklist === 'function') onToggleChecklist(note.id, index) },
              },
                h('span', { className: 'omd-checkbox', 'aria-hidden': true }, item.done ? h(CheckIcon, { size: 11 }) : null),
                h('span', { className: 'omd-checktext' }, item.text),
              ),
            )),
          ),
          folded && items.length > 3 ? h('p', { className: 'omd-paper-more' }, tt('paper.moreItems', { n: items.length - 3 })) : null,
          h('div', { className: 'omd-paper-foot' },
            h('span', { className: 'omd-paper-meta' }, `${tt('paper.itemsDone', { done, total: items.length })} · ${source}`),
            items.length > 3 ? h('button', { type: 'button', className: 'omd-paper-toggle', onClick: toggleFold },
              folded ? tt('paper.expandAll') : tt('paper.collapse')) : null,
          ),
        )
      } else {
        // Document cover or short Agent note: folded shows title + preview;
        // open shows the editable full text.
        const preview = paperPreview(note, 200)
        const showText = !folded || (role === 'doc' && note.draft === true)
        body = h(React.Fragment, null,
          !showText ? h(React.Fragment, null,
            h('h3', { className: 'omd-paper-title' }, title),
            h('p', { className: 'omd-paper-excerpt' }, preview || tt('paper.noDetail')),
          ) : (role === 'doc'
            ? h('textarea', {
                ref: textareaRef, className: 'omd-paper-textarea', value: draft, readOnly: writing,
                'aria-label': title, spellCheck: false,
                onChange: (event) => { if (!writing) setDraft(event.target.value) },
                onFocus: () => setFocused(true), onBlur: () => { setFocused(false); commit() },
              })
            : h('textarea', {
                ref: textareaRef, className: 'omd-paper-textarea', value: draft, readOnly: writing,
                'aria-label': title, spellCheck: false,
                onChange: (event) => { if (!writing) setDraft(event.target.value) },
                onFocus: () => setFocused(true), onBlur: () => { setFocused(false); commit() },
              })),
          h('div', { className: 'omd-paper-foot' },
            h('span', { className: 'omd-paper-meta' },
              `${role === 'doc' ? tt('paper.charCount', { n: note.body.length }) + ' · ' : ''}${source}`),
            role === 'doc' && note.draft ? null : h('button', { type: 'button', className: 'omd-paper-toggle', onClick: toggleFold },
              folded ? (role === 'doc' ? tt('paper.readDoc') : tt('paper.expandAll')) : tt('paper.collapse')),
          ),
        )
      }

      const showFootToggle = role === 'outcome' && outcomeHasDetail(note)
      return h('article', {
        className: `omd-note omd-paper is-agent ${toneClass}${folded ? ' is-folded' : ' is-expanded'}${live !== null ? ' is-live' : ''}${writing ? ' is-writing' : ''}`
          + (focused ? ' is-focused' : '') + (due ? ' is-due' : '') + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : ''),
        'data-note-id': note.id,
        'data-paper-role': role,
        'data-tour-target': tourTarget ? 'true' : undefined,
        style: {
          left: frame.x, top: frame.y, width: frame.w, height: frame.h,
          zIndex: live !== null ? 60 : 1,
        },
      },
        h('div', {
          className: 'omd-notebar omd-paperbar',
          onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
        },
          h('div', { className: 'omd-grip', 'aria-hidden': true }),
          h('span', { className: 'omd-paper-tag' }, tt(paperTag(role))),
          h('span', { className: 'omd-paperbar-space' }),
          h('span', {
            className: 'omd-by' + (writing ? ' is-writing' : ''),
            title: writing ? tt('paper.drafting') : tt('paper.agentTagHint'),
          }, writing ? tt('paper.drafting') : tt('paper.agent')),
          h('button', {
            type: 'button', className: 'omd-archivebtn', title: tt('paper.archiveHint'),
            'aria-label': tt('paper.archiveAria', { title }),
            onClick: () => { if (typeof onArchive === 'function') onArchive(note.id) },
          }, h(ArchiveIcon, { size: 13 })),
          h('button', {
            type: 'button', className: 'omd-morebtn' + (menuOpen ? ' is-open' : ''),
            title: tt('menu.aria', { title }), 'aria-label': tt('menu.aria', { title }),
            'aria-haspopup': 'menu', 'aria-expanded': menuOpen ? 'true' : 'false',
            onClick: (event) => { event.stopPropagation(); if (typeof onPlay === 'function') onPlay(note, event) },
          }, h(MoreIcon, { size: 15 })),
          h('button', {
            type: 'button', className: 'omd-x', title: tt('paper.delete'), 'aria-label': tt('paper.delete'),
            onClick: () => onDelete(note.id),
          }, h(XIcon, { size: 12 })),
        ),
        h(PaperBadges, { note, due, onAck: onAckReminder }),
        h('div', { className: 'omd-paper-body' }, body),
        role === 'outcome' ? h('div', { className: 'omd-paper-foot omd-paper-foot-outcome' },
          h('span', { className: 'omd-paper-meta' }, source),
          showFootToggle ? h('button', { type: 'button', className: 'omd-paper-toggle', onClick: toggleFold },
            folded ? tt('paper.readDetail') : tt('paper.collapse')) : null,
        ) : null,
      )
    }

    // Tiny JSX-free helper to keep conditional detail rendering readable.
    function expandedOr(folded, whenFolded, whenExpanded) {
      return folded ? whenFolded : whenExpanded
    }

    // -------------------------------------------------- 链接 / 应用 / 图片

    /**
     * Links, app entries and pictures share the paper shell and pointer
     * framing of a note. Their bar drags (and can drop into a chat as a
     * reference); the body itself is the real link or the loaded picture.
     */
    function ObjectCard(props) {
      const {
        note, scale, onPatch, onDelete, onQuote, onPlay, menuOpen = false,
        onRevealFile, pointed = false, tourTarget = false,
      } = props
      const kind = objectKind(note)
      const isPicture = kind === 'image'
      const [live, setLive] = useState(null)
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      const resizeRef = useRef(null)
      const [assetUrl, setAssetUrl] = useState(null)
      const [assetFailed, setAssetFailed] = useState(false)

      useEffect(() => {
        if (!isPicture) return undefined
        let alive = true
        let objectUrl = null
        setAssetUrl(null)
        setAssetFailed(false)
        fetch(`${API_BASE}/asset/${encodeURIComponent(note.id)}`, { cache: 'force-cache' })
          .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return response.blob()
          })
          .then((blob) => {
            if (!alive) return
            objectUrl = URL.createObjectURL(blob)
            setAssetUrl(objectUrl)
          })
          .catch(() => { if (alive) setAssetFailed(true) })
        return () => {
          alive = false
          if (objectUrl) URL.revokeObjectURL(objectUrl)
        }
      }, [isPicture, note.id])

      useEffect(() => {
        if (live !== null && dragRef.current === null && resizeRef.current === null
          && live.x === note.x && live.y === note.y && live.w === note.w && live.h === note.h) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, note.x, note.y, note.w, note.h])

      const frame = live ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const setFrame = (next) => { liveRef.current = next; setLive(next) }
      const frameNow = () => liveRef.current ?? { x: note.x, y: note.y, w: note.w, h: note.h }

      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button')) return
        event.preventDefault()
        const start = frameNow()
        dragRef.current = { sx: event.clientX, sy: event.clientY, frame: start }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        setFrame(start)
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.h)
        setFrame({ ...drag.frame, x, y })
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const under = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(event.clientX, event.clientY) : null
        const chat = under && typeof under.closest === 'function' ? under.closest('.omd-chatwin') : null
        const targetSession = chat ? chat.getAttribute('data-session-id') : null
        if (targetSession && typeof onQuote === 'function') {
          liveRef.current = null
          setLive(null)
          onQuote(note.id, targetSession)
          return
        }
        const current = frameNow()
        if (Math.abs(current.x - drag.frame.x) > 0.5 || Math.abs(current.y - drag.frame.y) > 0.5) {
          onPatch(note.id, { x: current.x, y: current.y })
        }
        setFrame({ ...current })
      }

      const startResize = (event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        resizeRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
      }
      const moveResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        const nextW = resize.frame.w + (event.clientX - resize.sx) / scale
        const nextH = resize.frame.h + (event.clientY - resize.sy) / scale
        if (isPicture) setFrame({ ...resize.frame, w: clamp(nextW, 180, 520), h: clamp(nextH, 130, 620) })
        else setFrame({ ...resize.frame, w: clamp(nextW, 220, 420), h: clamp(nextH, 82, 180) })
      }
      const endResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        resizeRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const current = frameNow()
        if (Math.abs(current.w - resize.frame.w) > 0.5 || Math.abs(current.h - resize.frame.h) > 0.5) {
          onPatch(note.id, { w: current.w, h: current.h })
        }
        setFrame({ ...current })
      }

      const displayTitle = isPicture ? (note.name || tt('image.untitled')) : (note.title || linkHostname(note.url) || tt('dock.link'))
      const meta = note.linkMeta
      const gist = note.understanding || (meta?.status === 'ready' ? (meta.description || meta.excerpt || '') : '')
      const excerptNode = gist
        ? h('span', {
            className: 'omd-linkexcerpt' + (note.understanding ? ' is-understood' : ''),
            title: gist,
          },
            note.understanding ? h('span', { className: 'omd-excerpt-tag' }, tt('object.understood')) : null,
            h('span', { className: 'omd-linkexcerpt-text' }, gist),
          )
        : meta?.status === 'pending'
          ? h('span', { className: 'omd-linkexcerpt is-state' }, tt('link.reading'))
          : meta?.status === 'failed'
            ? h('span', { className: 'omd-linkexcerpt is-state is-failed', title: meta.error || '' }, tt('link.readFailed'))
            : null
      const shellStyle = {
        left: frame.x, top: frame.y, width: frame.w, height: frame.h,
        zIndex: live !== null ? 60 : 1,
      }
      const bar = h('div', {
        className: 'omd-notebar omd-objectbar',
        onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
      },
        h('span', { className: 'omd-kindtag' }, isPicture ? tt('dock.image') : kind === 'app' ? tt('dock.app') : tt('dock.link')),
        h('div', { className: 'omd-grip', 'aria-hidden': true }),
        h('button', {
          type: 'button', className: 'omd-morebtn' + (menuOpen ? ' is-open' : ''),
          title: tt('menu.aria', { title: displayTitle }), 'aria-label': tt('menu.aria', { title: displayTitle }),
          'aria-haspopup': 'menu', 'aria-expanded': menuOpen ? 'true' : 'false',
          onClick: (event) => { event.stopPropagation(); if (typeof onPlay === 'function') onPlay(note, event) },
        }, h(MoreIcon, { size: 15 })),
        h('button', {
          type: 'button', className: 'omd-x', title: tt('note.delete'), 'aria-label': tt('note.delete'),
          onClick: () => onDelete(note.id),
        }, h(XIcon, { size: 12 })),
      )
      const resize = h('span', {
        className: 'omd-resize', 'aria-hidden': true,
        onPointerDown: startResize, onPointerMove: moveResize, onPointerUp: endResize, onPointerCancel: endResize,
      })

      if (kind === 'file') {
        return h(FileCard, {
          note, scale, onPatch, onDelete, onQuote, onPlay, menuOpen, onRevealFile, pointed, tourTarget,
        })
      }

      if (isPicture) {
        return h('article', {
          className: 'omd-note omd-object omd-picturecard' + (live !== null ? ' is-live' : '')
            + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : ''),
          'data-note-id': note.id,
          'data-tour-target': tourTarget ? 'true' : undefined,
          style: shellStyle,
        },
          bar,
          h('div', { className: 'omd-picture' },
            assetUrl
              ? h('img', { src: assetUrl, alt: displayTitle, draggable: false })
              : h('span', { className: 'omd-picture-wait' + (assetFailed ? ' is-failed' : '') }, assetFailed ? tt('image.unavailable') : tt('image.loading')),
          ),
          h('div', { className: 'omd-picturecap' },
            h('div', { className: 'omd-picturecaprow' }, h(ImageIcon, { size: 12 }), h('span', { className: 'omd-picturecapname' }, displayTitle)),
            note.understanding
              ? h('div', { className: 'omd-pictureinsight', title: note.understanding },
                  h('span', { className: 'omd-excerpt-tag' }, tt('object.understood')),
                  h('span', { className: 'omd-pictureinsight-text' }, note.understanding),
                )
              : null,
          ),
          resize,
        )
      }

      return h('article', {
        className: 'omd-note omd-object omd-linkcard' + (kind === 'app' ? ' is-app' : '') + (live !== null ? ' is-live' : '')
          + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : ''),
        'data-note-id': note.id,
        'data-tour-target': tourTarget ? 'true' : undefined,
        style: shellStyle,
      },
        bar,
        h('a', {
          className: 'omd-linkrow',
          href: note.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: tt('link.open', { title: displayTitle }),
          draggable: false,
        },
          h('span', { className: 'omd-linkglyph' }, h(kind === 'app' ? AppIcon : LinkIcon, { size: 18 })),
          h('span', { className: 'omd-linktext' },
            h('span', { className: 'omd-linktitle' }, displayTitle),
            h('span', { className: 'omd-linkdomain' }, linkHostname(note.url) || note.url),
            excerptNode,
          ),
          h('span', { className: 'omd-linkgo', 'aria-hidden': true }, h(ArrowUpRightIcon, { size: 12 })),
        ),
        resize,
      )
    }

    // ------------------------------------------------------------- 任务纸

    /**
     * A Task is a real object, not a note. Its paper appears on the desk with
     * live steps, a waiting question or an outcome; the paper itself drags and
     * can be dismissed to the task tray without deleting the task.
     */
    function TaskPaper(props) {
      const { task, scale, status, deliverable, onMove, onHide, onRetry, onOpenConversation, onOpenDeliverable, retrying = false } = props
      const [live, setLive] = useState(null)
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      const stored = task.paper || { x: 40, y: 60 }

      useEffect(() => {
        if (live !== null && dragRef.current === null && live.x === stored.x && live.y === stored.y) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, stored.x, stored.y])

      const pos = live ?? stored
      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button, a')) return
        event.preventDefault()
        const start = liveRef.current ?? stored
        dragRef.current = { sx: event.clientX, sy: event.clientY, x: start.x, y: start.y }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        liveRef.current = start
        setLive(start)
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - TASK_PAPER_WIDTH)
        const y = clamp(drag.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - 64)
        const next = { x, y }
        liveRef.current = next
        setLive(next)
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const current = liveRef.current ?? stored
        if (Math.abs(current.x - drag.x) > 0.5 || Math.abs(current.y - drag.y) > 0.5) {
          Promise.resolve(onMove(task.id, current.x, current.y)).finally(() => {
            liveRef.current = null
            setLive(null)
          })
        } else {
          liveRef.current = null
          setLive(null)
        }
      }

      const steps = Array.isArray(task.steps) ? task.steps : []
      const statusLabel = tt('task.status.' + status)
      const progress = tt('task.stepsProgress', { done: steps.filter((step) => step.status === 'done').length, total: steps.length })
      const showQuestion = status === 'waiting' && Boolean(task.waitingQuestion)
      const showSummary = status === 'done' && Boolean(task.summary)
      const showError = status === 'failed' && Boolean(task.error)
      const canRetry = status === 'failed' || status === 'interrupted'

      return h('article', {
        className: 'omd-taskpaper is-' + status + (live !== null ? ' is-live' : ''),
        'data-task-id': task.id,
        role: 'group',
        'aria-label': tt('task.aria', { title: task.title, status: statusLabel }),
        style: {
          left: pos.x, top: pos.y, width: TASK_PAPER_WIDTH,
          zIndex: live !== null ? 60 : 2,
        },
      },
        h('div', {
          className: 'omd-notebar omd-taskpaper-bar',
          onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
        },
          h('span', { className: 'omd-taskflag' }, h(TaskIcon, { size: 12 }), tt('task.paperTag')),
          h('div', { className: 'omd-grip', 'aria-hidden': true }),
          h('button', {
            type: 'button', className: 'omd-x', title: tt('task.hidePaper'), 'aria-label': tt('task.hidePaper'),
            onClick: () => onHide(task.id),
          }, h(XIcon, { size: 12 })),
        ),
        h('div', { className: 'omd-taskpaper-body' },
          h('h3', { className: 'omd-taskpaper-title' }, task.title),
          h('div', { className: 'omd-taskpaper-meta' },
            h('span', { className: 'omd-taskstatus is-' + status },
              h('span', { className: 'omd-taskstatus-dot', 'aria-hidden': true }),
              statusLabel,
            ),
            steps.length > 0 ? h('span', { className: 'omd-taskprogress' }, progress) : null,
            task.attempts > 1 ? h('span', { className: 'omd-taskattempt' }, tt('task.attempt', { n: task.attempts })) : null,
          ),
          steps.length > 0 ? h('ol', { className: 'omd-tasksteps' },
            steps.map((step, index) => h('li', {
              key: index,
              className: 'omd-taskstep is-' + step.status,
              title: step.note || undefined,
            },
              h('span', { className: 'omd-taskstep-mark', 'aria-hidden': true },
                step.status === 'done' ? h(CheckIcon, { size: 10 }) : step.status === 'failed' ? h(XIcon, { size: 9 }) : null,
              ),
              h('span', { className: 'omd-taskstep-text' }, step.title),
            )),
          ) : null,
          showQuestion ? h('div', { className: 'omd-taskquestion' },
            h('span', { className: 'omd-taskquestion-tag' }, tt('task.waitingTag')),
            h('span', { className: 'omd-taskquestion-text' }, task.waitingQuestion),
          ) : null,
          showSummary ? h('p', { className: 'omd-taskoutcome' }, task.summary) : null,
          showError ? h('p', { className: 'omd-taskoutcome is-error' }, task.error) : null,
          status === 'done' && deliverable ? h('button', {
            type: 'button', className: 'omd-taskdeliverable', title: tt('task.openDeliverable'),
            onClick: () => onOpenDeliverable(deliverable.id),
          },
            h(NoteIcon, { size: 13 }),
            h('span', { className: 'omd-taskdeliverable-label' }, tt('task.deliverable')),
            h('span', { className: 'omd-taskdeliverable-title' }, noteLabel(deliverable, tt('note.untitled'))),
            h(ArrowUpRightIcon, { size: 12 }),
          ) : null,
          h('div', { className: 'omd-taskactions' },
            canRetry ? h('button', {
              type: 'button', className: 'omd-taskbtn omd-taskbtn-primary', disabled: retrying,
              onClick: () => onRetry(task.id),
            }, retrying ? tt('task.continuing') : status === 'failed' ? tt('task.retry') : tt('task.continue')) : null,
            status === 'waiting' ? h('button', {
              type: 'button', className: 'omd-taskbtn omd-taskbtn-primary',
              onClick: onOpenConversation,
            }, tt('task.reply')) : null,
            status !== 'waiting' ? h('button', {
              type: 'button', className: 'omd-taskbtn',
              onClick: onOpenConversation,
            }, tt('task.openChat')) : null,
          ),
        ),
      )
    }

    // ------------------------------------------------------------- 会话卡

    /**
     * One card per native Session. It answers the user-level question — which
     * piece of work is this, is it running / waiting / finished — and keeps
     * the Agent's internal task steps behind a small fold.
     */
    /**
     * DSH's session-row vocabulary, with the meaning written out beside it.
     * Running copies DSH's own 14px rotating arc; warning/error/unread keep
     * the solid state dots; a finished, already-read task gets a quiet check.
     */
    function SessionStateIndicator({ tone, label }) {
      if (!tone || tone === 'idle') return null
      if (tone === 'running') {
        return h('span', {
          className: 'omd-sessionstate', 'data-state': 'ongoing', title: label, 'aria-hidden': true,
        },
          h('span', { className: 'omd-sessionstate-spinner' },
            h('span', { className: 'omd-sessionstate-track' }),
            h('span', { className: 'omd-sessionstate-rotor' },
              h('span', { className: 'omd-sessionstate-clip', 'data-side': 'left' }, h('span', { className: 'omd-sessionstate-arc' })),
              h('span', { className: 'omd-sessionstate-clip', 'data-side': 'right' }, h('span', { className: 'omd-sessionstate-arc' })),
            ),
          ),
        )
      }
      if (tone === 'done') {
        return h('span', { className: 'omd-sessionstate', 'data-state': 'done-read', title: label, 'aria-hidden': true },
          h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', 'aria-hidden': true },
            h('circle', { cx: 8, cy: 8, r: 6.33, stroke: 'currentColor', strokeWidth: 1.3 }),
            h('path', { d: 'M5.2 8.2 7.1 10.1 10.9 6.3', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          ),
        )
      }
      const state = tone === 'waiting' ? 'warning' : tone === 'stalled' ? 'error' : 'done'
      return h('span', { className: 'omd-sessionstate', 'data-state': state, title: label, 'aria-hidden': true },
        h('span', { className: 'omd-sessionstate-dot' }))
    }

    function SessionCard(props) {
      const {
        row, retryingTaskId, onOpen, onRetry, active, onArchive, archiving = false, archiveLocked = false,
        handoff = null, onOpenHandoff,
      } = props
      const archiveDisabled = archiving || archiveLocked
      const tone = row.tone || 'idle'
      const statusLabel = row.statusLabel || tt('session.status.idle')
      const stalledView = (row.taskViews || []).find((view) => view.status === 'failed' || view.status === 'interrupted')
      const retrying = Boolean(stalledView && retryingTaskId === stalledView.task.id)
      const recoverable = row.status === 'stalled' && stalledView
      const action = recoverable
        ? {
            label: retrying ? tt('task.continuingShort') : tt('session.continue'),
            disabled: retrying,
            run: () => onRetry(stalledView.task.id),
          }
        : tone === 'waiting'
          ? { label: tt('session.reply'), run: onOpen }
          : null
      const handoffNext = String(handoff && handoff.handoff && handoff.handoff.next || '').trim()
      const handoffTitle = String(handoff && handoff.handoff && handoff.handoff.title || row.title || '')
      return h('article', {
        className: 'omd-sessioncard is-rail' + (active ? ' is-active' : ''),
        'data-session-id': row.sessionId,
        'data-tone': tone,
      },
        h('button', {
          type: 'button',
          className: 'omd-sessionmain',
          'aria-label': [tt('session.cardAria', { title: row.title, status: statusLabel }), row.timeLabel, row.detail].filter(Boolean).join(' · '),
          'aria-current': active ? 'true' : undefined,
          onClick: onOpen,
        },
          h('span', { className: 'omd-sessiontitle' }, row.title),
          h('span', { className: 'omd-sessionsub' },
            h(SessionStateIndicator, { tone, label: statusLabel }),
            tone !== 'idle' ? h('span', { className: 'omd-sessionstatus', 'data-tone': tone }, statusLabel) : null,
            row.timeLabel ? h('span', { className: 'omd-sessiontime' }, row.timeLabel) : null,
          ),
          row.detail ? h('span', {
            className: 'omd-sessiondetail' + (tone === 'running' ? ' is-live' : ''),
          }, row.detail) : null,
        ),
        h('button', {
          type: 'button',
          className: 'omd-sessionarch',
          title: tt('session.archive'),
          'aria-label': tt('session.archiveAria', { title: row.title }),
          'aria-busy': archiving ? 'true' : undefined,
          disabled: archiveDisabled,
          onClick: () => { if (typeof onArchive === 'function') onArchive() },
        }, h(ArchiveIcon, { size: 14 })),
        action ? h('div', { className: 'omd-sessionactions' },
          h('button', {
            type: 'button', className: 'omd-sessionopen', disabled: Boolean(action.disabled),
            onClick: action.run,
          }, action.label),
        ) : null,
        handoff ? h('button', {
          type: 'button', className: 'omd-sessionhandoff',
          title: tt('handoff.chipHint'),
          'aria-label': handoffNext
            ? tt('handoff.cardAriaNext', { title: handoffTitle, next: handoffNext })
            : tt('handoff.cardAria', { title: handoffTitle }),
          onClick: () => { if (typeof onOpenHandoff === 'function') onOpenHandoff(handoff) },
        },
          h('span', { className: 'omd-sessionhandoff-text' },
            h('span', { className: 'omd-sessionhandoff-head' },
              h('span', { className: 'omd-sessionhandoff-tag' }, tt('handoff.cardTag')),
              h('span', { className: 'omd-sessionhandoff-kicker' }, tt('handoff.cardKicker')),
            ),
            handoffNext ? h('span', { className: 'omd-sessionhandoff-next' },
              h('span', { className: 'omd-sessionhandoff-nextlabel' }, tt('handoff.section.next')),
              handoffNext,
            ) : null,
          ),
          h('span', { className: 'omd-sessionhandoff-go' }, h(ChevronRightIcon, { size: 13 })),
        ) : null,
      )
    }

    // ------------------------------------------------------------- 空桌面

    function EmptyDesk({ onOpenChat, onAddNote }) {
      return h('div', { className: 'omd-ui omd-empty' },
        h('h2', { className: 'omd-empty-title' }, tt('empty.title')),
        h('p', { className: 'omd-empty-lede' }, tt('empty.lede')),
        h('div', { className: 'omd-empty-actions' },
          h('button', { type: 'button', className: 'omd-btn omd-btn-primary omd-empty-action', onClick: onOpenChat },
            h(SparkIcon, { size: 15 }), h('span', null, tt('empty.chat'))),
          h('button', { type: 'button', className: 'omd-btn omd-btn-ghost omd-empty-action', onClick: onAddNote },
            h(PlusIcon, { size: 15 }), h('span', null, tt('empty.note'))),
        ),
      )
    }

    function ContextEmpty({ onAddNote }) {
      return h('div', { className: 'omd-ui omd-empty is-context' },
        h('h2', { className: 'omd-empty-title' }, tt('context.emptyTitle')),
        h('p', { className: 'omd-empty-lede' }, tt('context.emptyBody')),
        h('div', { className: 'omd-empty-actions' },
          h('button', { type: 'button', className: 'omd-btn omd-btn-primary omd-empty-action', onClick: onAddNote },
            h(PlusIcon, { size: 15 }), h('span', null, tt('context.emptyAction'))),
        ),
      )
    }

    // -------------------------------------------------------- 链接 / 应用入口

    function LinkDialog({ app = false, onCancel, onSubmit }) {
      const [name, setName] = useState('')
      const [url, setUrl] = useState('')
      const [error, setError] = useState('')
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onCancel() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onCancel])
      const submit = (event) => {
        event.preventDefault()
        const clean = cleanLinkUrlInput(url)
        if (!clean) { setError(tt('modal.link.invalidUrl')); return }
        setError('')
        onSubmit({ title: name.trim(), url: clean })
      }
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onCancel() },
      },
        h('form', {
          className: 'omd-dialog omd-linkdialog',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'omd-link-title',
          noValidate: true,
          onSubmit: submit,
        },
          h('h3', { id: 'omd-link-title' }, app ? tt('modal.link.appTitle') : tt('modal.link.title')),
          h('label', { className: 'omd-field' },
            h('span', null, tt('modal.link.name')),
            h('input', {
              value: name, maxLength: 80, autoFocus: app,
              placeholder: app ? tt('modal.link.appNameHint') : tt('modal.link.nameHint'),
              'aria-label': tt('modal.link.name'),
              onChange: (event) => { setName(event.target.value); if (error) setError('') },
            }),
          ),
          h('label', { className: 'omd-field' },
            h('span', null, tt('modal.link.url')),
            h('input', {
              value: url, maxLength: 2000, autoFocus: !app, inputMode: 'url',
              autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false,
              placeholder: tt('modal.link.urlHint'),
              'aria-label': tt('modal.link.url'),
              'aria-invalid': error ? 'true' : undefined,
              onChange: (event) => { setUrl(event.target.value); if (error) setError('') },
            }),
          ),
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('p', { className: 'omd-linktip' }, app ? tt('modal.link.appTip') : tt('modal.link.openTip')),
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', onClick: onCancel }, tt('modal.link.cancel')),
            h('button', { type: 'submit', className: 'omd-btn omd-btn-primary' }, tt('modal.link.submit')),
          ),
        ),
      )
    }

    /** A running Session is the one case DSH asks before archiving. */
    function ArchiveDialog({ title, busy = false, onCancel, onConfirm }) {
      const cancelRef = useRef(null)
      const confirmRef = useRef(null)
      useEffect(() => {
        const previouslyFocused = typeof document !== 'undefined' ? document.activeElement : null
        const first = cancelRef.current
        if (first && typeof first.focus === 'function') first.focus()
        return () => {
          try {
            if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus()
          } catch {}
        }
      }, [])
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape' && !busy) onCancel() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onCancel, busy])
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('div', {
          className: 'omd-dialog omd-archiveconfirm',
          role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'omd-archive-title',
          'aria-describedby': 'omd-archive-body',
          onKeyDown: (event) => {
            if (event.key !== 'Tab') return
            const first = cancelRef.current
            const last = confirmRef.current
            if (!first || !last) return
            if (event.shiftKey && (document.activeElement === first || !event.currentTarget.contains(document.activeElement))) {
              event.preventDefault()
              last.focus()
            } else if (!event.shiftKey && (document.activeElement === last || !event.currentTarget.contains(document.activeElement))) {
              event.preventDefault()
              first.focus()
            }
          },
        },
          h('h3', { id: 'omd-archive-title' }, tt('session.archiveConfirmTitle')),
          h('p', { id: 'omd-archive-body', className: 'omd-archivebody' }, tt('session.archiveConfirmBody')),
          title ? h('p', { className: 'omd-archivename' }, title) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { ref: cancelRef, type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel },
              tt('session.archiveConfirmCancel')),
            h('button', { ref: confirmRef, type: 'button', className: 'omd-btn omd-btn-primary', disabled: busy, onClick: onConfirm },
              busy ? tt('session.archiving') : tt('session.archiveConfirmAction')),
          ),
        ),
      )
    }

    // ------------------------------------------------------------- 会话

    function ChatOnlyView(props) {
      return props.renderSlot('conversation.session', { view: 'chat' })
    }

    /** One embedded, real DSH Conversation bound to this desk's Session. */
    function DeskChat(props) {
      const { useSession, useConversation, useSessions, renderFactorySlot, openWorkspace, sessionId, onStatus } = props
      const session = useSession((value) => value)
      const conversation = useConversation((value) => value)
      const active = (conversation && conversation.activeTargets.size > 0)
        || (session && !session.blank && !session.awaitingFirstTurn)
        || (session && session.running)
      const shellPhase = active ? 'active' : (session && session.promptAttempted ? 'engaging' : 'blank')
      const summaryBlank = useSessions((state) => sessionId === undefined ? undefined : state.byId[sessionId]?.blank)
      const settling = shellPhase === 'blank' && session && session.openState === 'loading' && summaryBlank !== true
      // A desk conversation starts from the desk itself, not from a workspace
      // picker: never render DSH's hero phase, so its workspace chip cannot
      // disable the composer. The desk is the context.
      const phase = settling ? 'settling' : 'active'
      const running = Boolean(session && session.running)

      useEffect(() => {
        if (typeof onStatus === 'function') onStatus(running)
      }, [running, onStatus])

      useEffect(() => () => { if (typeof onStatus === 'function') onStatus(false) }, [onStatus])

      const showHint = Boolean(session && session.blank && !session.awaitingFirstTurn && !session.running)

      return h(React.Fragment, null,
        renderFactorySlot('conversation.content', {
          variant: 'embedded', phase, hero: false, onWorkspaceSelected: openWorkspace,
        }, { slots: { views: ChatOnlyView } }),
        showHint ? h('div', { className: 'omd-chathint' },
          h(SparkIcon, { size: 22 }),
          h('div', { className: 'omd-chathint-title' }, tt('chat.hintTitle')),
          h('div', { className: 'omd-chathint-body' }, tt('chat.hintBody')),
          h('div', { className: 'omd-chathint-ref' }, tt('chat.refHint')),
        ) : null,
      )
    }

    // ------------------------------------------------------------- 对话窗口

    function DeskWindow(props) {
      const {
        win, title, running, stateText, refs, active, sessions, SessionProvider, renderSlot, openWorkspace,
        onStatus, onClose, onNewChat, onRemoveRef, onFocus,
        canHandoff, handoffBusy, onHandoff, compact,
        resizeEnabled, resizeMax, onResizeStart, onResizeMove, onResizeEnd, onResizeStep, onResizeReset, onAdaptWidth,
      } = props
      const [sessionRef, setSessionRef] = useState(null)
      const [error, setError] = useState(null)
      const slotRef = useRef(null)

      useEffect(() => {
        let reference = null
        setSessionRef(null)
        setError(null)
        try {
          reference = sessions.retain(win.sessionId, { source: 'on-my-desk', facets: { conversation: true } })
        } catch (err) {
          setError(String((err && err.message) || err))
          return undefined
        }
        setSessionRef(reference)
        return () => {
          setSessionRef(null)
          try { reference.release() } catch {}
        }
      }, [win.sessionId, sessions])

      const ready = Boolean(sessionRef && sessionRef.sessionId === win.sessionId)
      const handleStatus = useCallback((value) => { onStatus(win.sessionId, value) }, [onStatus, win.sessionId])

      // After a turn settles, let a long visible conversation ask for a wider
      // sheet. Keep the measurement out of streaming so the window never
      // jumps while words arrive.
      useEffect(() => {
        if (!ready || running || !slotRef.current || typeof onAdaptWidth !== 'function') return undefined
        let timer = 0
        let stopped = false
        const measure = () => {
          if (stopped || running || !slotRef.current) return
          const node = slotRef.current
          const text = typeof node.innerText === 'string' ? node.innerText : ''
          if (text.length === 0) return
          const hasWide = typeof node.querySelector === 'function' && Boolean(node.querySelector('pre, table'))
          onAdaptWidth(win.sessionId, preferredChatContentWidth(text.length, hasWide))
        }
        const schedule = () => {
          window.clearTimeout(timer)
          timer = window.setTimeout(measure, 350)
        }
        schedule()
        if (typeof MutationObserver === 'undefined') return () => { stopped = true; window.clearTimeout(timer) }
        const observer = new MutationObserver(schedule)
        observer.observe(slotRef.current, { childList: true, subtree: true, characterData: true })
        return () => {
          stopped = true
          window.clearTimeout(timer)
          observer.disconnect()
        }
      }, [ready, running, win.sessionId, onAdaptWidth])

      return h('section', {
        className: 'omd-chatwin' + (active ? ' is-active' : '') + (compact ? ' is-compact' : ' is-docked'),
        'data-session-id': win.sessionId,
        'aria-label': title,
        style: compact ? { zIndex: 20 + (win.z || 0) } : { width: win.w, zIndex: 20 + (win.z || 0) },
        onPointerDownCapture: () => onFocus(win.sessionId),
      },
        h('div', {
          className: 'omd-chathead',
        },
          h('div', { className: 'omd-chatname' },
            h(SparkIcon, { size: 19 }),
            h('span', { className: 'omd-chat-title' }, title),
          ),
          running
            ? h('div', { className: 'omd-chatstate', role: 'status' },
                h('span', { className: 'omd-chatdot is-live' }),
                h('span', { className: 'omd-chat-state-text' }, stateText),
              )
            : h('div', { className: 'omd-chatstate', 'aria-hidden': true }),
          canHandoff && typeof onHandoff === 'function' ? h('button', {
            type: 'button', className: 'omd-handoff-btn', title: tt('handoff.requestHint'),
            disabled: Boolean(handoffBusy), onClick: () => onHandoff(win.sessionId),
          }, handoffBusy ? tt('handoff.requesting') : tt('handoff.request')) : null,
          h('button', {
            type: 'button', className: 'omd-iconbtn', title: tt('chat.new'), 'aria-label': tt('chat.new'),
            onClick: onNewChat,
          }, h(PlusIcon, { size: 15 })),
          h('button', {
            type: 'button', className: 'omd-iconbtn', title: tt('chat.close'), 'aria-label': tt('chat.close'),
            onClick: onClose,
          }, h(XIcon, { size: 13 })),
        ),
        refs.length > 0 ? h('div', { className: 'omd-chatrefs' },
          h('span', { className: 'omd-refs-label' }, tt('chat.refs')),
          refs.map((note) => h('span', { key: note.id, className: 'omd-refchip' },
            h(RefKindIcon, { kind: objectKind(note), size: 11 }),
            h('span', { className: 'omd-refchip-text' }, noteLabel(note, tt('note.untitled'))),
            h('button', {
              type: 'button', title: tt('chat.removeRef'), 'aria-label': tt('chat.removeRef'),
              onClick: () => onRemoveRef(note.id),
            }, h(XIcon, { size: 10 })),
          )),
        ) : null,
        h('div', { className: 'omd-chatslot', ref: slotRef },
          error
            ? h('div', { className: 'omd-chaterror' }, tt('chat.failed', { message: error }))
            : ready
              ? h(SessionProvider, { session: sessionRef },
                  renderSlot('on-my-desk.chat', {
                    onStatus: handleStatus,
                    openWorkspace,
                  }))
              : h('div', { className: 'omd-chatloading' }, tt('chat.opening')),
        ),
        resizeEnabled ? h('span', {
          className: 'omd-chatresize',
          role: 'separator', tabIndex: 0, 'aria-orientation': 'vertical',
          'aria-label': tt('chat.resizeAria'),
          'aria-valuemin': CHAT_WIN_MIN, 'aria-valuemax': resizeMax, 'aria-valuenow': Math.round(win.w),
          title: tt('chat.widthHint'),
          onPointerDown: (event) => onResizeStart(event, win),
          onPointerMove: onResizeMove,
          onPointerUp: onResizeEnd,
          onPointerCancel: onResizeEnd,
          onKeyDown: (event) => {
            if (event.key === 'ArrowLeft') { event.preventDefault(); onResizeStep(win.sessionId, 1) }
            else if (event.key === 'ArrowRight') { event.preventDefault(); onResizeStep(win.sessionId, -1) }
            else if (event.key === 'Home') { event.preventDefault(); onResizeReset(win.sessionId) }
          },
          onDoubleClick: (event) => {
            event.preventDefault()
            event.stopPropagation()
            onResizeReset(win.sessionId)
          },
        }) : null,
      )
    }

    // ------------------------------------------------------------- 主面板

    const WINDOW_STORE_KEY = 'on-my-desk:windows:v2'

    function readStoredWindows() {
      try {
        const raw = window.localStorage.getItem(WINDOW_STORE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return null
        const out = []
        const seen = new Set()
        for (const item of parsed) {
          if (!item || typeof item !== 'object') continue
          if (typeof item.sessionId !== 'string' || typeof item.deskId !== 'string') continue
          if (seen.has(item.sessionId)) continue
          const w = Number(item.w)
          if (!Number.isFinite(w)) continue
          seen.add(item.sessionId)
          out.push({
            sessionId: item.sessionId, deskId: item.deskId,
            w: clamp(w, CHAT_WIN_MIN, CHAT_WIN_MAX),
            z: Number.isFinite(Number(item.z)) ? Number(item.z) : 0,
            wAuto: item.wAuto !== false,
            contentW: Number.isFinite(item.contentW) ? Math.max(0, item.contentW) : 0,
          })
        }
        return keepOneWindowPerDesk(out)
      } catch {
        return null
      }
    }

    function initialWindowWidth(box) {
      return Math.min(CHAT_WIN_W, maxChatWidth(box))
    }

    /** The desk shows one conversation sheet at a time; older local storage may contain a pile. */
    function keepOneWindowPerDesk(list) {
      const byDesk = new Map()
      for (const win of Array.isArray(list) ? list : []) {
        const previous = byDesk.get(win.deskId)
        if (!previous || (Number(win.z) || 0) >= (Number(previous.z) || 0)) byDesk.set(win.deskId, win)
      }
      return [...byDesk.values()]
    }

    /** Keep docked chat widths within the current stage while leaving room for the dock. */
    function settleWindowWidths(list, box) {
      if (!Array.isArray(list) || list.length === 0) return list
      const limit = maxChatWidth(box)
      let changed = false
      const out = list.map((win) => {
        const width = clamp(Number(win.w) || CHAT_WIN_W, CHAT_WIN_MIN, limit)
        if (width === win.w) return win
        changed = true
        return { ...win, w: width }
      })
      return changed ? out : list
    }

    function noteLabel(note, emptyLabel) {
      if (!note) return emptyLabel || ''
      const kind = objectKind(note)
      if (kind === 'link' || kind === 'app') {
        const title = String(note.title || linkHostname(note.url) || emptyLabel || '').trim()
        return title.length > 18 ? `${title.slice(0, 18)}…` : title
      }
      if (kind === 'image') {
        const name = String(note.name || emptyLabel || '').trim()
        return name.length > 18 ? `${name.slice(0, 18)}…` : name
      }
      if (kind === 'file') {
        const name = String(note.name || note.path || emptyLabel || '').trim()
        return name.length > 18 ? `${name.slice(0, 18)}…` : name
      }
      if (kind === 'zone' || kind === 'stack') {
        const title = String(note.title || emptyLabel || '').trim()
        return title.length > 18 ? `${title.slice(0, 18)}…` : title
      }
      const line = String(note.body ?? '').split('\n').map((s) => s.trim()).find((s) => s !== '')
      if (!line) return emptyLabel
      const plain = line.replace(/^#{1,6}\s*/, '').replace(/^[《「【]\s*/, '').replace(/\s*[》」】]$/, '')
      return plain.length > 18 ? `${plain.slice(0, 18)}…` : plain
    }

    // ------------------------------------------------------- 纸张角色（工作台）
    // Storage stays one notes array; these pure helpers decide what belongs on
    // the canvas and which layer each paper lives in. Kept in sync with
    // lib/store.js noteRole()/isCanvasNote()/isFoldedNote().
    function clientNoteRole(note) {
      if (!note || objectKind(note) !== 'note') return 'object'
      if (note.handoff) return 'handoff'
      if (note.progress) return 'progress'
      return NOTE_ROLES.includes(note.role) ? note.role : 'note'
    }

    function isCanvasItem(note) {
      if (!note) return false
      const role = clientNoteRole(note)
      if (role === 'handoff' || role === 'progress') return false
      if (typeof note.stackedInto === 'string' && note.stackedInto !== '') return false
      return !(typeof note.archivedAt === 'string' && note.archivedAt !== '')
    }

    function deskCanvasNotes(desk) {
      const notes = (desk && Array.isArray(desk.notes) ? desk.notes : []).filter(isCanvasItem)
      const zones = notes.filter((note) => objectKind(note) === 'zone')
      if (zones.length === 0) return notes
      return zones.concat(notes.filter((note) => objectKind(note) !== 'zone'))
    }

    function paperIsFolded(note) {
      if (!note) return false
      // Only notes fold; objects, zones, stacks and files are single surfaces.
      if (objectKind(note) !== 'note') return false
      const role = clientNoteRole(note)
      if (PLAY_PAPER_ROLES.includes(role)) return false
      if (role === 'doc' && note.draft === true) return false
      if (role === 'note' && note.by !== 'agent') return false
      if (role === 'handoff' || role === 'progress') return true
      return note.folded !== false
    }

    function outcomeHasDetail(note) {
      if (clientNoteRole(note) !== 'outcome') return false
      const points = Array.isArray(note.outcome && note.outcome.points) ? note.outcome.points : []
      const lines = String(note.body || '').split('\n').map((line) => line.trim()).filter(Boolean)
      return points.length > 0 || lines.length > 2
    }

    function checklistItemsOf(note) {
      if (clientNoteRole(note) !== 'checklist') return []
      const items = note.checklist && Array.isArray(note.checklist.items) ? note.checklist.items : []
      return items.filter((item) => item && typeof item.text === 'string' && item.text.trim() !== '')
    }

    /** Everything after the first non-empty (title) line. */
    function bodyWithoutTitle(body) {
      const lines = String(body || '').replace(/\r\n/g, '\n').split('\n')
      const first = lines.findIndex((line) => line.trim() !== '')
      if (first < 0) return ''
      return lines.slice(first + 1).join('\n').trim()
    }

    function firstParagraph(text) {
      return String(text || '').split('\n').map((line) => line.trim()).find((line) => line !== '') || ''
    }

    function paperPreview(note, max = 160) {
      if (!note) return ''
      const role = clientNoteRole(note)
      if (role === 'outcome') return String(note.outcome && note.outcome.result || '')
      if (role === 'clip') {
        const quote = String(note.body || '').replace(/\n+/g, ' ').trim()
        return quote.length > max ? `${quote.slice(0, max)}…` : quote
      }
      const text = bodyWithoutTitle(note && note.body).replace(/\n+/g, ' ').trim()
      return text.length > max ? `${text.slice(0, max)}…` : text
    }

    function noteTitleClient(note, max = 90) {
      if (!note) return '未命名'
      const kind = objectKind(note)
      const titled = (raw) => {
        const value = String(raw || '').trim()
        if (!value) return ''
        return value.length > max ? `${value.slice(0, max)}…` : value
      }
      if (kind === 'file') {
        const path = String(note.path || '')
        return titled(note.name || path.split('/').pop() || path) || '未命名'
      }
      if (kind === 'zone' || kind === 'stack') return titled(note.title) || '未命名'
      if (kind === 'link' || kind === 'app') {
        const linkTitle = titled(note.title || linkHostname(note.url))
        if (linkTitle) return linkTitle
      }
      if (kind === 'image') {
        const imageName = titled(note.name)
        if (imageName) return imageName
      }
      const line = String(note && note.body || '').split('\n').map((s) => s.trim()).find((s) => s !== '')
      if (!line) return '未命名'
      const plain = line.replace(/^#{1,6}\s*/, '').replace(/^[《「【]\s*/, '').replace(/\s*[》」】]$/, '')
      return plain.length > max ? `${plain.slice(0, max)}…` : plain
    }

    // ------------------------------------------------------- 本桌 · 记忆本

    /** Display width in half-width units: CJK glyphs take two, everything else one. */
    function memoryUnits(text) {
      let units = 0
      for (const ch of String(text ?? '')) {
        units += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/.test(ch) ? 2 : 1
      }
      return units
    }

    /** Split the Host's task memory text into task title, deliverable and readable summary. */
    function parseTaskMemory(text) {
      let rest = String(text ?? '').trim()
      let taskTitle = ''
      const open = rest.match(/^完成了?任务《([^》]+)》/)
      if (open) {
        taskTitle = open[1].trim()
        rest = rest.slice(open[0].length).trim()
        if (rest.startsWith('：') || rest.startsWith(':')) rest = rest.slice(1).trim()
      }
      let deliverable = ''
      const lines = rest.split(/\n+/).map((line) => line.trim()).filter(Boolean)
      const last = lines[lines.length - 1] || ''
      const tail = last.match(/^交付物：《(.+)》$/)
      if (tail) {
        deliverable = tail[1].trim()
        lines.pop()
      }
      return { taskTitle, deliverable, summary: lines.join('\n').trim() }
    }

    /**
     * Find a short headline and the rest for prose memories. Only natural
     * breaks outside brackets and quotes are used (`标题：正文`, a first
     * sentence, or a first clause that fits one line). Long unbroken notes
     * stay untitled instead of being cut mid-thought.
     */
    function splitMemoryLead(text, maxUnits = 52) {
      const raw = String(text ?? '').trim()
      if (raw === '') return null
      const opens = '（(《「『【“'
      const closes = '）)》」』】”'
      let depth = 0
      let natural = -1
      let clause = -1
      for (let i = 0; i < raw.length; i += 1) {
        const ch = raw[i]
        if (opens.includes(ch)) { depth += 1; continue }
        if (closes.includes(ch)) { depth = Math.max(0, depth - 1); continue }
        if (depth > 0) continue
        if ('：。！？\n'.includes(ch)) { natural = i; break }
        // Keep the first clause break only: later commas only lengthen the head.
        if ('，；、'.includes(ch) && clause < 0) clause = i
      }
      const take = (cut) => {
        const head = raw.slice(0, cut).trim()
        const units = memoryUnits(head)
        if (units < 8 || units > maxUnits) return null
        return { head, rest: raw.slice(cut + 1).trim() }
      }
      if (natural >= 0) {
        const lead = take(natural)
        if (lead) return lead
      }
      if (clause >= 0) return take(clause)
      return null
    }

    /**
     * What one memory looks like in the 本桌 sheet. `text` stays the
     * canonical entry for Agent search; newer entries carry their own title
     * and summary, while older ones are parsed into a readable title + gist.
     */
    function memoryCard(entry) {
      const raw = String(entry && entry.text || '').trim()
      const source = entry && entry.source && typeof entry.source === 'object' ? entry.source : null
      const sourceTitle = source && typeof source.title === 'string' ? source.title.trim() : ''
      const kind = source && source.kind === 'task' ? 'done' : source && source.kind === 'object' ? 'seen' : 'note'
      const explicitTitle = entry && typeof entry.title === 'string' ? entry.title.trim() : ''
      const explicitSummary = entry && typeof entry.summary === 'string' ? entry.summary.trim() : ''
      let title = explicitTitle
      let body = explicitSummary
      if (kind === 'done') {
        const parsed = parseTaskMemory(raw)
        if (!title) title = parsed.deliverable || sourceTitle || parsed.taskTitle
        if (!body) body = parsed.summary
      } else if (kind === 'seen') {
        const named = raw.match(/^[^《：:]{1,8}《([^》]+)》[：:]?\s*/)
        if (!title) title = sourceTitle || (named ? named[1].trim() : '')
        if (!body) body = (named ? raw.slice(named[0].length).trim() : '') || raw
      } else if (!title && !body) {
        const lead = splitMemoryLead(raw)
        if (lead) {
          title = lead.head
          body = lead.rest
        } else {
          body = raw
        }
      } else if (!body) {
        // A named note's text is still its substance; drop a repeated heading.
        const stripped = raw.startsWith(title) ? raw.slice(title.length).replace(/^[：:，、。\s]+/, '') : raw
        body = stripped === title ? '' : stripped
      }
      if (title && body === title) body = ''
      return { kind, title, body, raw }
    }

    /** Case-insensitive, every-term match across what the user sees and what the Agent wrote. */
    function filterMemories(entries, query) {
      const list = Array.isArray(entries) ? entries : []
      const terms = String(query ?? '').toLowerCase().normalize('NFKC').split(/\s+/).filter(Boolean)
      if (terms.length === 0) return list
      return list.filter((entry) => {
        const card = memoryCard(entry)
        const tags = entry && Array.isArray(entry.tags) ? entry.tags.join(' ') : ''
        const hay = [
          entry && entry.text, entry && entry.title, entry && entry.summary,
          card.title, card.body, tags, entry && entry.source && entry.source.title,
        ].filter(Boolean).join(' ').toLowerCase().normalize('NFKC')
        return terms.every((term) => hay.includes(term))
      })
    }

    /** A short, human date for a memory: 今天 / 昨天 / 12月25日 / 2025年12月25日. */
    function memoryDateLabel(value, now = new Date(), chinese = isChinese()) {
      const date = value instanceof Date ? value : new Date(value)
      const ref = now instanceof Date ? now : new Date(now)
      if (Number.isNaN(date.getTime()) || Number.isNaN(ref.getTime())) return ''
      const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate())
      const days = Math.round((today.getTime() - day.getTime()) / 86400000)
      if (days === 0) return chinese ? '今天' : 'Today'
      if (days === 1) return chinese ? '昨天' : 'Yesterday'
      if (chinese) {
        return date.getFullYear() === ref.getFullYear()
          ? `${date.getMonth() + 1}月${date.getDate()}日`
          : `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
      }
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      return date.getFullYear() === ref.getFullYear()
        ? `${months[date.getMonth()]} ${date.getDate()}`
        : `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
    }

    /**
     * A progress entry owns the readable detail for a finished outcome. New
     * entries carry their own summary; legacy entries may still have a hidden
     * task-log memory with a longer summary. Pick the fullest human text.
     */
    function progressDetailText(entry, legacyMemory, task) {
      const fromEntry = String(entry && entry.summary || '').trim()
      const fromMemory = legacyMemory ? (String(legacyMemory.summary || '').trim() || memoryCard(legacyMemory).body) : ''
      const fromTask = String(task && task.summary || '').trim()
      const candidates = [fromEntry, fromMemory, fromTask].filter(Boolean)
      if (candidates.length === 0) return ''
      return candidates.sort((a, b) => memoryUnits(b) - memoryUnits(a))[0]
    }

    /** Expanded details for an outcome: new cards carry detail; legacy cards fall back to prose. */
    function outcomeDetail(note) {
      const outcome = note && note.outcome ? note.outcome : {}
      if (Object.prototype.hasOwnProperty.call(outcome, 'detail')) return String(outcome.detail || '')
      return bodyWithoutTitle(note && note.body)
    }

    // ------------------------------------------------- 新玩法 · 纯 helper

    /** Shorten a run of text for a card, keeping it on one line. */
    function truncateText(value, max = 120) {
      const text = String(value == null ? '' : value).replace(/\r\n/g, '\n').replace(/\n+/g, ' ').trim()
      return text.length > max ? `${text.slice(0, max)}…` : text
    }

    /** Members of a stack, in stack order, ignoring anything gone or nested. */
    function stackMembers(desk, stack) {
      const notes = desk && Array.isArray(desk.notes) ? desk.notes : []
      const ids = stack && Array.isArray(stack.noteIds) ? stack.noteIds : []
      const byId = new Map()
      for (const note of notes) {
        if (!note || typeof note.id !== 'string') continue
        const kind = objectKind(note)
        if (kind === 'zone' || kind === 'stack') continue
        byId.set(note.id, note)
      }
      const seen = new Set()
      const members = []
      for (const id of ids) {
        if (typeof id !== 'string' || seen.has(id)) continue
        const note = byId.get(id)
        if (!note) continue
        seen.add(id)
        members.push(note)
      }
      return members
    }

    /** Papers whose centre lies inside a zone rectangle. Geometry decides membership. */
    function zoneMembers(notes, zone) {
      if (!zone || objectKind(zone) !== 'zone') return []
      const rx = Number(zone.x)
      const ry = Number(zone.y)
      const rw = Number(zone.w)
      const rh = Number(zone.h)
      if (![rx, ry, rw, rh].every(Number.isFinite) || rw <= 0 || rh <= 0) return []
      return (Array.isArray(notes) ? notes : []).filter((note) => {
        if (!note || note.id === zone.id || !isCanvasItem(note)) return false
        const kind = objectKind(note)
        if (kind === 'zone' || kind === 'stack') return false
        const cx = Number(note.x) + Number(note.w) / 2
        const cy = Number(note.y) + Number(note.h) / 2
        if (!Number.isFinite(cx) || !Number.isFinite(cy)) return false
        return cx >= rx && cx <= rx + rw && cy >= ry && cy <= ry + rh
      })
    }

    /** Sanitised marks: only known stamp / corner ids survive. */
    function marksOf(note) {
      const marks = note && note.marks && typeof note.marks === 'object' ? note.marks : null
      return {
        stamp: marks && STAMP_IDS.includes(marks.stamp) ? marks.stamp : null,
        corner: marks && CORNER_IDS.includes(marks.corner) ? marks.corner : null,
      }
    }

    function reminderIsDue(note, now = new Date()) {
      const reminder = note && note.reminder
      if (!reminder || reminder.done) return false
      const at = Date.parse(reminder.at)
      const ref = now instanceof Date ? now : new Date(now)
      return Number.isFinite(at) && Number.isFinite(ref.getTime()) && at <= ref.getTime()
    }

    /** Notes whose reminder is due and not yet acknowledged. */
    function dueReminders(notes, now = new Date()) {
      const ref = now instanceof Date ? now : new Date(now)
      if (!Number.isFinite(ref.getTime())) return []
      return (Array.isArray(notes) ? notes : []).filter((note) => (
        note && objectKind(note) === 'note' && reminderIsDue(note, ref)
      ))
    }

    /** Human time for a reminder: 今天 14:32 / 明天 09:00 / 12月28日 09:00. */
    function reminderTimeLabel(at, now = new Date(), chinese = isChinese()) {
      const date = at instanceof Date ? at : new Date(at)
      const ref = now instanceof Date ? now : new Date(now)
      if (Number.isNaN(date.getTime()) || Number.isNaN(ref.getTime())) return ''
      const pad = (n) => String(n).padStart(2, '0')
      const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`
      const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate())
      const diff = Math.round((today.getTime() - day.getTime()) / 86400000)
      if (chinese) {
        if (diff === 0) return `今天 ${time}`
        if (diff === -1) return `明天 ${time}`
        if (diff === 1) return `昨天 ${time}`
        return `${date.getMonth() + 1}月${date.getDate()}日 ${time}`
      }
      if (diff === 0) return `Today ${time}`
      if (diff === -1) return `Tomorrow ${time}`
      if (diff === 1) return `Yesterday ${time}`
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      return `${months[date.getMonth()]} ${date.getDate()} ${time}`
    }

    /** Compact timestamp for "last updated": time only today, date + time otherwise. */
    function clockLabel(value, now = new Date(), chinese = isChinese()) {
      const date = value instanceof Date ? value : new Date(value)
      const ref = now instanceof Date ? now : new Date(now)
      if (Number.isNaN(date.getTime()) || Number.isNaN(ref.getTime())) return ''
      const pad = (n) => String(n).padStart(2, '0')
      const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`
      if (date.getFullYear() === ref.getFullYear() && date.getMonth() === ref.getMonth() && date.getDate() === ref.getDate()) {
        return time
      }
      if (chinese) return `${date.getMonth() + 1}月${date.getDate()}日 ${time}`
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      return `${months[date.getMonth()]} ${date.getDate()} ${time}`
    }

    /** Cadence line for a live page: 手动刷新 / 每天 09:00 / 每周一 09:00. */
    function liveCadenceLabel(live, chinese = isChinese()) {
      const cadence = live && LIVE_CADENCES.includes(live.cadence) ? live.cadence : 'manual'
      const time = live && typeof live.time === 'string' && /^\d{2}:\d{2}$/.test(live.time) ? live.time : '09:00'
      if (cadence === 'daily') return chinese ? `每天 ${time}` : `Daily ${time}`
      if (cadence === 'weekly') {
        const weekday = live && Number.isInteger(live.weekday) && live.weekday >= 0 && live.weekday <= 6 ? live.weekday : 1
        return chinese ? `每${WEEKDAY_NAMES_ZH[weekday]} ${time}` : `Every ${WEEKDAY_NAMES_EN[weekday]} ${time}`
      }
      return chinese ? '手动刷新' : 'Manual refresh'
    }

    /** A refresh request counts as in-flight for two minutes, or until the Host clears it. */
    function liveIsPending(live, now = new Date()) {
      if (!live || typeof live.pendingAt !== 'string' || live.pendingAt === '') return false
      const pending = Date.parse(live.pendingAt)
      const ref = now instanceof Date ? now : new Date(now)
      if (!Number.isFinite(pending) || !Number.isFinite(ref.getTime())) return false
      return Math.abs(ref.getTime() - pending) < 120000
    }

    /** Where a clip came from, and what clicking the source line should do. */
    function clipSourceOf(note, sessionTitleFor) {
      const clip = note && note.clip && typeof note.clip === 'object' ? note.clip : {}
      const sessionId = typeof clip.sessionId === 'string' ? clip.sessionId : ''
      const noteId = typeof clip.noteId === 'string' ? clip.noteId : ''
      const url = typeof clip.url === 'string' ? clip.url : ''
      let label = typeof clip.sourceLabel === 'string' ? clip.sourceLabel.trim() : ''
      if (!label && sessionId && typeof sessionTitleFor === 'function') {
        label = String(sessionTitleFor(sessionId) || '').trim()
      }
      if (!label && url) {
        try { label = new URL(url).hostname } catch { label = url }
      }
      let action = null
      if (sessionId) action = 'session'
      else if (noteId) action = 'note'
      else if (url) action = 'url'
      return { label, sessionId, noteId, url, action, hasSource: Boolean(label || sessionId || noteId || url) }
    }

    const TOUR_ROLE_RANK = { outcome: 0, clip: 1, doc: 2, checklist: 3, note: 4, live: 5, compare: 6, receipt: 7 }

    /** Tour order: outcomes first, then clips, docs, checklists, notes, live, compare, receipt, files. Max 6. */
    function tourOrder(notes) {
      const list = (Array.isArray(notes) ? notes : []).filter((note) => {
        if (!note || !isCanvasItem(note)) return false
        const kind = objectKind(note)
        return kind !== 'zone' && kind !== 'stack'
      })
      const rank = (note) => {
        const kind = objectKind(note)
        if (kind === 'file') return 8
        if (kind !== 'note') return 9
        const role = clientNoteRole(note)
        return Object.prototype.hasOwnProperty.call(TOUR_ROLE_RANK, role) ? TOUR_ROLE_RANK[role] : 9
      }
      return list
        .map((note, index) => ({ note, index }))
        .sort((a, b) => (rank(a.note) - rank(b.note)) || (a.index - b.index))
        .slice(0, 6)
        .map(({ note }) => note)
    }

    /** One readable line about any paper: what a tour, stack sheet or memory would say. */
    function paperSummary(note, max = 120) {
      if (!note) return ''
      const kind = objectKind(note)
      if (kind === 'file') return truncateText(note.path || note.name || '', max)
      if (kind === 'link' || kind === 'app') return truncateText(note.url || '', max)
      if (kind === 'image') return truncateText(note.name || '', max)
      if (kind === 'zone' || kind === 'stack') return ''
      const role = clientNoteRole(note)
      let raw = ''
      if (role === 'outcome') raw = String((note.outcome && note.outcome.result) || '') || bodyWithoutTitle(note.body)
      else if (role === 'receipt') raw = String((note.receipt && note.receipt.prompt) || '') || bodyWithoutTitle(note.body)
      else if (role === 'clip') raw = String(note.body || '')
      else if (role === 'live') raw = bodyWithoutTitle(note.body) || String((note.live && note.live.prompt) || '')
      else raw = bodyWithoutTitle(note.body) || String(note.body || '')
      return truncateText(raw, max)
    }

    function compareModeOf(note) {
      const compare = note && note.compare && typeof note.compare === 'object' ? note.compare : {}
      return compare.mode === 'image' ? 'image' : 'text'
    }

    /** 12 B / 3.4 KB / 1.2 MB (locale-neutral units). */
    function formatFileSize(bytes) {
      const n = Number(bytes)
      if (!Number.isFinite(n) || n < 0) return ''
      if (n < 1024) return `${Math.round(n)} B`
      if (n < 1024 * 1024) {
        const kb = n / 1024
        return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`
      }
      const mb = n / (1024 * 1024)
      return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`
    }

    /** The same default card size as the Host's createImage, so a pasted picture can be centred. */
    function imageFrameSize(naturalW, naturalH) {
      const safeW = clamp(Number(naturalW) || 1, 1, 20000)
      const safeH = clamp(Number(naturalH) || 1, 1, 20000)
      const ratio = safeW / safeH
      const w = ratio > 1.45 ? 300 : ratio < 0.82 ? 220 : 264
      return { w, h: clamp(Math.round(74 + (w - 22) / ratio), 140, 460) }
    }

    /** Stage-local pixels to scene coordinates under the current viewport transform. */
    function scenePointFromStage(view, px, py) {
      return { x: (px - view.offsetX) / view.scale, y: (py - view.offsetY) / view.scale }
    }

    /**
     * Where a keyboard-pasted picture lands: under the pointer when it has been
     * on the canvas, else in the middle of what the user can see — between the
     * top gutter, the dock and a docked conversation.
     */
    function pasteSceneAnchor(view, pointer) {
      if (pointer && Number.isFinite(pointer.x) && Number.isFinite(pointer.y)) {
        return scenePointFromStage(view, pointer.x, pointer.y)
      }
      const availW = Number.isFinite(view.availW) ? view.availW : view.box.w
      const top = VIEW_TOP
      const bottomInset = Number.isFinite(view.bottomInset) ? view.bottomInset : VIEW_BOTTOM
      const bottom = Math.max(top + 80, view.box.h - bottomInset)
      return {
        x: (availW / 2 - view.offsetX) / view.scale,
        y: ((top + bottom) / 2 - view.offsetY) / view.scale,
      }
    }

    /**
     * Read an image clipboard from either the `items` or the `files` view a
     * browser exposes. The two often carry the same picture; count it once.
     */
    function clipboardImageFiles(dataTransfer) {
      const out = []
      const seenFiles = new Set()
      const seenSignatures = new Set()
      const add = (file) => {
        if (!file) return
        const type = typeof file.type === 'string' ? file.type : ''
        if (!type.startsWith('image/')) return
        const signature = `${file.name || ''}\u0000${type}\u0000${file.size || 0}\u0000${file.lastModified || 0}`
        if (seenFiles.has(file) || seenSignatures.has(signature)) return
        seenFiles.add(file)
        seenSignatures.add(signature)
        out.push(file)
      }
      const items = dataTransfer && dataTransfer.items
      if (items && typeof items.length === 'number') {
        for (let index = 0; index < items.length; index += 1) {
          const item = items[index]
          if (!item || item.kind !== 'file') continue
          if (typeof item.type === 'string' && item.type !== '' && !item.type.startsWith('image/')) continue
          add(typeof item.getAsFile === 'function' ? item.getAsFile() : null)
        }
      }
      const files = dataTransfer && dataTransfer.files
      if (files && typeof files.length === 'number') {
        for (let index = 0; index < files.length; index += 1) add(files[index])
      }
      return out
    }

    function pasteShortcutLabel() {
      try {
        const platform = typeof navigator !== 'undefined' ? (navigator.platform || navigator.userAgent || '') : ''
        return /Mac|iPhone|iPad|iPod/i.test(platform) ? '⌘V' : 'Ctrl+V'
      } catch { return 'Ctrl+V' }
    }

    function paperTag(role) {
      if (role === 'outcome') return 'paper.tag.outcome'
      if (role === 'doc') return 'paper.tag.doc'
      if (role === 'checklist') return 'paper.tag.checklist'
      if (role === 'receipt') return 'paper.tag.receipt'
      if (role === 'live') return 'paper.tag.live'
      if (role === 'clip') return 'paper.tag.clip'
      if (role === 'compare') return 'paper.tag.compare'
      if (role === 'handoff') return 'handoff.badge'
      if (role === 'progress') return 'progress.badge'
      return 'paper.tag.note'
    }

    /** Role label for any canvas paper, including object kinds (tour, stack sheet, postcard). */
    function paperRoleLabel(note) {
      if (!note) return ''
      const kind = objectKind(note)
      if (kind === 'note') return tt(paperTag(clientNoteRole(note)))
      if (kind === 'file') return tt('paper.tag.file')
      if (kind === 'link') return tt('paper.tag.link')
      if (kind === 'app') return tt('paper.tag.app')
      if (kind === 'image') return tt('paper.tag.image')
      if (kind === 'zone') return tt('paper.tag.zone')
      if (kind === 'stack') return tt('paper.tag.stack')
      return tt('paper.tag.note')
    }

    const WORKSPACE_EMOJI_CATS = ['common', ...WORKSPACE_EMOJI_LIBRARY.map((group) => group.id)]

    function WorkspaceIconPicker(props) {
      const { name, icon, colorId, left, top, onSelect, onClose } = props
      const parsed = parseWorkspaceIcon(icon)
      const selectedEmojiEntry = parsed && parsed.kind === 'emoji' ? workspaceEmojiLookup(parsed.emoji) : null
      const [tab, setTab] = useState(parsed && parsed.kind === 'emoji' ? 'emoji' : 'glyphs')
      const [toneOverride, setToneOverride] = useState(null)
      const [category, setCategory] = useState(() => (selectedEmojiEntry && selectedEmojiEntry.group) || 'common')
      const [query, setQuery] = useState('')
      const gridRef = useRef(null)
      const selectedRef = useRef(null)
      const tabRefs = useRef({})
      const currentTone = parsed && parsed.kind === 'glyph' ? workspaceToneFor(parsed.glyph, colorId) : null
      const chosenTone = toneOverride || (currentTone ? currentTone.id : null)
      const trimmedQuery = query.trim()
      const searching = trimmedQuery !== ''
      const typedEmoji = isValidWorkspaceEmoji(trimmedQuery) ? trimmedQuery : null
      const emojiItems = searching ? searchWorkspaceEmoji(trimmedQuery) : workspaceEmojiGroupItems(category)
      const selectedEmojiKey = parsed && parsed.kind === 'emoji' ? workspaceEmojiKey(parsed.emoji) : null

      useEffect(() => {
        const target = selectedRef.current
        if (target && typeof target.focus === 'function') target.focus()
        else if (tabRefs.current[tab] && typeof tabRefs.current[tab].focus === 'function') tabRefs.current[tab].focus()
      }, [])

      useEffect(() => {
        const onKey = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          onClose(true)
        }
        const onResize = () => onClose(false)
        window.addEventListener('keydown', onKey)
        window.addEventListener('resize', onResize)
        return () => {
          window.removeEventListener('keydown', onKey)
          window.removeEventListener('resize', onResize)
        }
      }, [onClose])

      const switchTab = (next) => {
        if (next === tab) return
        setTab(next)
        setQuery('')
        window.requestAnimationFrame(() => {
          const ref = tabRefs.current[next]
          if (ref && typeof ref.focus === 'function') ref.focus()
        })
      }

      const onTabKeyDown = (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return
        event.preventDefault()
        event.stopPropagation()
        const tabs = ['glyphs', 'emoji']
        let next = tab
        if (event.key === 'ArrowLeft') next = tabs[(tabs.indexOf(tab) + tabs.length - 1) % tabs.length]
        else if (event.key === 'ArrowRight') next = tabs[(tabs.indexOf(tab) + 1) % tabs.length]
        else if (event.key === 'Home') next = tabs[0]
        else next = tabs[tabs.length - 1]
        switchTab(next)
      }

      const onGridKeyDown = (event) => {
        const grid = gridRef.current
        if (!grid) return
        const buttons = Array.from(grid.querySelectorAll('button'))
        if (buttons.length === 0) return
        const target = event.target && typeof event.target.closest === 'function'
          ? event.target.closest('button')
          : null
        const index = buttons.indexOf(target)
        if (index < 0) return
        let columns = 1
        while (columns < buttons.length && buttons[columns].offsetTop === buttons[0].offsetTop) columns += 1
        let next = -1
        if (event.key === 'ArrowRight') next = index + 1
        else if (event.key === 'ArrowLeft') next = index - 1
        else if (event.key === 'ArrowDown') next = index + columns
        else if (event.key === 'ArrowUp') next = index - columns
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = buttons.length - 1
        if (next < 0 || next >= buttons.length) return
        event.preventDefault()
        event.stopPropagation()
        buttons[next].focus()
      }

      const chooseGlyph = (glyph) => onSelect(workspaceGlyphCode(glyph.id), chosenTone || workspaceToneFor(glyph, null).id)
      const chooseTone = (tone) => {
        setToneOverride(tone.id)
        if (parsed && parsed.kind === 'glyph') onSelect(workspaceGlyphCode(parsed.glyph.id), tone.id)
      }
      const chooseEmoji = (emoji) => onSelect(workspaceEmojiCode(emoji))
      const resetDefault = () => onSelect(null)

      const glyphOptions = [
        { id: 'default', isDefault: true, label: tt('workspace.icon.default') },
        ...WORKSPACE_GLYPHS.map((glyph) => ({ id: glyph.id, glyph, label: tt('workspace.icon.glyph.' + glyph.id) })),
      ]

      const emojiGrid = emojiItems.length > 0
        ? h('div', {
            ref: gridRef, className: 'omd-emoji-grid', role: 'group',
            'aria-label': tt('workspace.icon.group.emoji'), onKeyDown: onGridKeyDown,
          }, emojiItems.map((entry) => {
            const selected = selectedEmojiKey !== null && workspaceEmojiKey(entry.emoji) === selectedEmojiKey
            const label = workspaceEmojiLabel(entry)
            return h('button', {
              key: entry.emoji, ref: selected ? selectedRef : undefined,
              type: 'button', className: 'omd-emoji-opt',
              title: label, 'aria-label': `${entry.emoji} ${label}`,
              'aria-pressed': selected ? 'true' : 'false',
              onClick: () => chooseEmoji(entry.emoji),
            }, h('span', { className: 'omd-emoji', 'aria-hidden': true }, entry.emoji))
          }))
        : h('p', { className: 'omd-emoji-empty' }, tt('workspace.icon.emojiEmpty'))

      const emojiPanel = h(React.Fragment, null,
        h('label', { className: 'omd-emoji-search' },
          h(SearchIcon, { size: 15 }),
          h('input', {
            type: 'text', value: query, autoComplete: 'off', autoCorrect: 'off', spellCheck: false,
            placeholder: tt('workspace.icon.emojiSearch'), 'aria-label': tt('workspace.icon.emojiSearch'),
            onChange: (event) => setQuery(event.target.value),
          }),
          query ? h('button', {
            type: 'button', className: 'omd-emoji-clear', title: tt('workspace.icon.emojiClear'),
            'aria-label': tt('workspace.icon.emojiClear'), onClick: () => setQuery(''),
          }, h(XIcon, { size: 11 })) : null,
        ),
        typedEmoji ? h('button', {
          type: 'button', className: 'omd-emoji-quick', onClick: () => chooseEmoji(typedEmoji),
        },
          h('span', { className: 'omd-emoji', 'aria-hidden': true }, typedEmoji),
          h('span', null, tt('workspace.icon.emojiUse'), ' ', h('strong', null, typedEmoji)),
        ) : null,
        searching ? null : h('div', {
          className: 'omd-emoji-cats', role: 'group', 'aria-label': tt('workspace.icon.emojiCategories'),
        }, WORKSPACE_EMOJI_CATS.map((cat) => h('button', {
          key: cat, type: 'button', className: 'omd-emoji-cat',
          'aria-pressed': category === cat ? 'true' : 'false',
          onClick: () => { setCategory(cat); setQuery('') },
        }, tt('workspace.icon.cat.' + cat)))),
        emojiGrid,
        h('p', { className: 'omd-emoji-pastehint' }, tt('workspace.icon.emojiPasteHint')),
      )

      const glyphPanel = h('div', {
        ref: gridRef, className: 'omd-icongrid', role: 'group',
        'aria-label': tt('workspace.icon.group.glyphs'), onKeyDown: onGridKeyDown,
      }, glyphOptions.map((option) => {
        const selected = option.isDefault ? parsed === null : (parsed && parsed.kind === 'glyph' && parsed.glyph.id === option.id)
        const tone = option.glyph
          ? (selected && currentTone ? currentTone : workspaceToneFor(option.glyph, null))
          : null
        return h('button', {
          key: option.id, ref: selected ? selectedRef : undefined,
          type: 'button', className: 'omd-iconopt', title: option.label,
          'aria-pressed': selected ? 'true' : 'false',
          onClick: () => { if (option.isDefault) resetDefault(); else chooseGlyph(option.glyph) },
        },
          h('span', {
            className: 'omd-iconopt-mark ' + (option.isDefault ? 'is-default' : 'is-glyph omd-tone-' + tone.id),
            'aria-hidden': true,
          },
            option.isDefault ? h(DeskIcon, { size: 22 }) : h(WorkspaceGlyph, { glyph: option.glyph, size: 22 }),
            selected ? h('span', { className: 'omd-iconcheck' }, h(CheckIcon, { size: 9 })) : null,
          ),
          h('span', { className: 'omd-iconopt-label' }, option.label),
        )
      }))

      return h(React.Fragment, null,
        h('div', { className: 'omd-ui omd-ipop-shade', 'aria-hidden': true, onClick: () => onClose(false) }),
        h('div', {
          className: 'omd-ui omd-iconpop', role: 'dialog', 'aria-modal': 'false',
          'aria-labelledby': 'omd-iconpop-title',
          style: { left: `${left}px`, top: `${top}px`, maxHeight: `calc(100% - ${top + 12}px)` },
        },
          h('div', { className: 'omd-iconpop-head' },
            h('div', { className: 'omd-iconpop-heading' },
              h('h3', { id: 'omd-iconpop-title', className: 'omd-iconpop-title' }, tt('workspace.icon.title')),
              h('p', { className: 'omd-iconpop-name', title: name }, `${tt('workspace.icon.subtitle')} · ${name}`),
            ),
            h('button', {
              type: 'button', className: 'omd-ipop-close', title: tt('common.close'),
              'aria-label': tt('common.close'), onClick: () => onClose(true),
            }, h(XIcon, { size: 12 })),
          ),
          h('div', { className: 'omd-icon-tabs', role: 'tablist', 'aria-label': tt('workspace.icon.tabs'), onKeyDown: onTabKeyDown },
            h('button', {
              ref: (el) => { tabRefs.current.glyphs = el },
              id: 'omd-icon-tab-glyphs', type: 'button', role: 'tab', className: 'omd-icon-tab',
              'aria-selected': tab === 'glyphs' ? 'true' : 'false', 'aria-controls': 'omd-icon-panel-glyphs',
              tabIndex: tab === 'glyphs' ? 0 : -1, onClick: () => switchTab('glyphs'),
            }, tt('workspace.icon.tab.glyphs')),
            h('button', {
              ref: (el) => { tabRefs.current.emoji = el },
              id: 'omd-icon-tab-emoji', type: 'button', role: 'tab', className: 'omd-icon-tab',
              'aria-selected': tab === 'emoji' ? 'true' : 'false', 'aria-controls': 'omd-icon-panel-emoji',
              tabIndex: tab === 'emoji' ? 0 : -1, onClick: () => switchTab('emoji'),
            }, tt('workspace.icon.tab.emoji')),
          ),
          h('div', {
            id: tab === 'glyphs' ? 'omd-icon-panel-glyphs' : 'omd-icon-panel-emoji',
            className: 'omd-iconpop-body', role: 'tabpanel',
            'aria-labelledby': tab === 'glyphs' ? 'omd-icon-tab-glyphs' : 'omd-icon-tab-emoji',
          },
            tab === 'glyphs' ? h(React.Fragment, null,
              glyphPanel,
              parsed && parsed.kind === 'glyph' && currentTone ? h('div', { className: 'omd-icon-tonebar' },
                h('span', { className: 'omd-icon-tonelabel' }, tt('workspace.icon.toneLabel')),
                h('div', { className: 'omd-tone-list', role: 'group', 'aria-label': tt('workspace.icon.toneLabel') },
                  WORKSPACE_TONES.map((tone) => h('button', {
                    key: tone.id, type: 'button', className: 'omd-tone-dot omd-tone-' + tone.id,
                    title: tt('workspace.icon.tone.' + tone.id),
                    'aria-label': tt('workspace.icon.tone.' + tone.id),
                    'aria-pressed': currentTone.id === tone.id ? 'true' : 'false',
                    onClick: () => chooseTone(tone),
                  })),
                ),
              ) : null,
            ) : emojiPanel,
          ),
          h('div', { className: 'omd-iconpop-foot' },
            parsed ? h('button', { type: 'button', className: 'omd-icon-reset', onClick: resetDefault },
              h(ResetIcon, { size: 13 }), tt('workspace.icon.reset'))
              : h('span', { className: 'omd-icon-footnote' }, tt('workspace.icon.usingDefault')),
            h('span', { className: 'omd-icon-footnote' }, tt('workspace.icon.autosave')),
          ),
          h('p', { className: 'omd-ipop-hint' }, tt('workspace.icon.hint')),
        ),
      )
    }

    function WorkspaceMenu(props) {
      const { workspace, icon, colorId, left, top, onClose, onRename, onDelete } = props
      const menuRef = useRef(null)
      const firstRef = useRef(null)

      useEffect(() => {
        const first = firstRef.current
        if (first && typeof first.focus === 'function') first.focus()
      }, [])

      useEffect(() => {
        const onKey = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          onClose(true)
        }
        const onResize = () => onClose(false)
        window.addEventListener('keydown', onKey)
        window.addEventListener('resize', onResize)
        return () => {
          window.removeEventListener('keydown', onKey)
          window.removeEventListener('resize', onResize)
        }
      }, [onClose])

      const onMenuKeyDown = (event) => {
        const menu = menuRef.current
        if (!menu) return
        const items = Array.from(menu.querySelectorAll('[role="menuitem"]:not([disabled])'))
        if (items.length === 0) return
        const index = items.indexOf(document.activeElement)
        let next = -1
        if (event.key === 'ArrowDown') next = (index + 1) % items.length
        else if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = items.length - 1
        else if (event.key === 'Tab') { event.preventDefault(); onClose(false); return }
        if (next < 0) return
        event.preventDefault()
        event.stopPropagation()
        items[next].focus()
      }

      return h(React.Fragment, null,
        h('div', { className: 'omd-ui omd-wsmenu-shade', 'aria-hidden': true, onClick: () => onClose(false) }),
        h('div', {
          ref: menuRef, className: 'omd-ui omd-wsmenu', role: 'menu',
          'aria-label': tt('workspace.menu.aria', { name: workspace.name }),
          style: { left: `${left}px`, top: `${top}px` },
          onKeyDown: onMenuKeyDown,
        },
          h('div', { className: 'omd-wsmenu-head' },
            h(WorkspaceIcon, { icon: icon || null, colorId: colorId || null, size: 16 }),
            h('div', { className: 'omd-wsmenu-meta' },
              h('div', { className: 'omd-wsmenu-name', title: workspace.name }, workspace.name),
              workspace.path ? h('div', { className: 'omd-wsmenu-path', title: workspace.path }, workspace.path) : null,
            ),
          ),
          h('div', { className: 'omd-wsmenu-sep' }),
          h('button', {
            ref: firstRef, type: 'button', role: 'menuitem', className: 'omd-wsmenuitem',
            onClick: onRename,
          }, h(PencilIcon, { size: 15 }), h('span', null, tt('workspace.menu.rename'))),
          h('div', { className: 'omd-wsmenu-sep' }),
          h('button', {
            type: 'button', role: 'menuitem', className: 'omd-wsmenuitem is-danger',
            onClick: onDelete,
          }, h(TrashIcon, { size: 15 }), h('span', null, tt('workspace.menu.delete'))),
        ),
      )
    }

    function trapDialogTab(event) {
      if (event.key !== 'Tab') return
      const root = event.currentTarget
      const focusables = Array.from(root.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]',
      )).filter((element) => element.offsetParent !== null || element === document.activeElement)
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    function WorkspaceRenameDialog(props) {
      const { name, storedTitle, otherStoredTitles, onCancel, onSubmit } = props
      const [draft, setDraft] = useState(name)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const inputRef = useRef(null)
      const trimmed = draft.trim()
      const duplicate = trimmed !== '' && otherStoredTitles.includes(trimmed)
      const blocked = busy || trimmed === '' || trimmed === storedTitle || duplicate

      useEffect(() => {
        const input = inputRef.current
        if (input) {
          if (typeof input.focus === 'function') input.focus()
          if (typeof input.select === 'function') input.select()
        }
      }, [])

      useEffect(() => {
        const onKey = (event) => {
          if (event.key !== 'Escape' || busy) return
          event.preventDefault()
          onCancel()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [busy, onCancel])

      const submit = async (event) => {
        if (event && typeof event.preventDefault === 'function') event.preventDefault()
        if (blocked) return
        setBusy(true)
        setError('')
        try {
          await onSubmit(trimmed)
        } catch (reason) {
          setBusy(false)
          setError(String((reason && reason.message) || reason || tt('workspace.action.failed')))
        }
      }

      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('form', {
          className: 'omd-dialog omd-workspace-dialog omd-workspace-rename',
          role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'omd-ws-rename-title',
          noValidate: true, onSubmit: submit, onKeyDown: trapDialogTab,
        },
          h('h3', { id: 'omd-ws-rename-title' }, tt('workspace.rename.title')),
          h('label', { className: 'omd-field' },
            h('span', null, tt('workspace.rename.field')),
            h('input', {
              ref: inputRef, value: draft, maxLength: 120, disabled: busy,
              'aria-label': tt('workspace.rename.field'),
              'aria-invalid': duplicate || error ? 'true' : undefined,
              onChange: (event) => { setDraft(event.target.value); if (error) setError('') },
              onKeyDown: (event) => {
                if (event.key === 'Enter' && event.nativeEvent && event.nativeEvent.isComposing) event.preventDefault()
              },
            }),
          ),
          duplicate ? h('p', { className: 'omd-field-error', role: 'alert' }, tt('workspace.rename.duplicate', { name: trimmed })) : null,
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('workspace.action.cancel')),
            h('button', { type: 'submit', className: 'omd-btn omd-btn-primary', disabled: blocked },
              busy ? tt('workspace.rename.busy') : tt('workspace.rename.submit')),
          ),
        ),
      )
    }

    function WorkspaceDeleteDialog(props) {
      const { name, onCancel, onConfirm } = props
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const cancelRef = useRef(null)

      useEffect(() => {
        const first = cancelRef.current
        if (first && typeof first.focus === 'function') first.focus()
      }, [])

      useEffect(() => {
        const onKey = (event) => {
          if (event.key !== 'Escape' || busy) return
          event.preventDefault()
          onCancel()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [busy, onCancel])

      const confirm = async () => {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          await onConfirm()
        } catch (reason) {
          setBusy(false)
          setError(String((reason && reason.message) || reason || tt('workspace.action.failed')))
        }
      }

      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('div', {
          className: 'omd-dialog omd-workspace-dialog omd-workspace-delete',
          role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'omd-ws-delete-title',
          'aria-describedby': 'omd-ws-delete-desc', onKeyDown: trapDialogTab,
        },
          h('h3', { id: 'omd-ws-delete-title' }, tt('workspace.menu.delete')),
          h('p', { id: 'omd-ws-delete-desc', className: 'omd-workspace-desc' }, tt('workspace.delete.desc', { name })),
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          busy ? h('p', { className: 'omd-workspace-busy', role: 'status' }, tt('workspace.delete.busy')) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { ref: cancelRef, type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('workspace.action.cancel')),
            h('button', { type: 'button', className: 'omd-btn omd-btn-danger', disabled: busy, onClick: confirm },
              busy ? tt('workspace.delete.busyAction') : tt('workspace.menu.delete')),
          ),
        ),
      )
    }

    // -------------------------------------------------------- 交接卡与动态

    function HandoffDialog(props) {
      const { note, sessionTitle, timeLabel, resumeBusy = false, onClose, onResume } = props
      const closeRef = useRef(null)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      if (!note || !note.handoff) return null
      const handoff = note.handoff
      const title = handoff.title || noteTitleClient(note).replace(/^收工\s*[·•\-–—:：]?\s*/, '') || '这一段'
      const sections = [
        ['done', handoff.done || []],
        ['decided', handoff.decided || []],
        ['open', handoff.open || []],
      ].filter(([, items]) => items.length > 0)
      const sub = [sessionTitle, timeLabel].filter(Boolean).join(' · ')
      return h('div', {
        className: 'omd-ui omd-shade', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose() },
      },
        h('div', {
          className: 'omd-dialog omd-handoff-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'omd-handoff-title',
          onKeyDown: trapDialogTab,
        },
          h('div', { className: 'omd-handoff-dialogtop' },
            h('span', { className: 'omd-paper-tag is-standalone' }, tt('handoff.badge')),
            h('button', {
              ref: closeRef, type: 'button', className: 'omd-dialogclose', 'aria-label': tt('common.close'), title: tt('common.close'),
              onClick: onClose,
            }, h(XIcon, { size: 13 })),
          ),
          h('h3', { id: 'omd-handoff-title' }, title),
          sub ? h('p', { className: 'omd-handoff-sub' }, sub) : null,
          h('div', { className: 'omd-handoff-sections' },
            handoff.next ? h('section', { className: 'omd-handoff-section is-next' },
              h('h4', null, tt('handoff.section.next')),
              h('p', { className: 'omd-handoff-next' }, handoff.next),
            ) : null,
            sections.map(([key, items]) => h('section', { key, className: `omd-handoff-section is-${key}` },
              h('h4', null, tt(`handoff.section.${key}`)),
              h('ul', null, items.map((item, index) => h('li', { key: index }, item))),
            )),
          ),
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', onClick: onClose }, tt('common.close')),
            h('button', {
              type: 'button', className: 'omd-btn omd-btn-primary', disabled: resumeBusy,
              onClick: () => { if (typeof onResume === 'function') onResume(note.id) },
            }, resumeBusy ? tt('handoff.resuming') : tt('handoff.resume')),
          ),
        ),
      )
    }

    function ActivitySheet(props) {
      const {
        entries, handoffs, archived = [], sessionTitleFor, onOpenHandoff,
        onRestoreArchived, onDeleteArchived, onTidy, tidyCount = 0, onClose,
      } = props
      const closeRef = useRef(null)
      useEffect(() => { if (closeRef.current && closeRef.current.focus) closeRef.current.focus() }, [])
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      const dateLabel = (value) => {
        const date = new Date(value)
        if (Number.isNaN(date.getTime())) return ''
        try {
          return new Intl.DateTimeFormat(isChinese() ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric' }).format(date)
        } catch { return `${date.getMonth() + 1}/${date.getDate()}` }
      }
      const orderedHandoffs = [...handoffs].sort((a, b) => String(b.handoff?.generatedAt || '').localeCompare(String(a.handoff?.generatedAt || '')))
      return h(React.Fragment, null,
        h('div', { className: 'omd-ui omd-tray-shade', onClick: onClose }),
        h('aside', {
          className: 'omd-ui omd-tray omd-activity', role: 'dialog', 'aria-modal': 'true', 'aria-label': tt('activity.title'),
        },
          h('div', { className: 'omd-tray-head' },
            h('div', { className: 'omd-tray-headtop' },
              h('div', { className: 'omd-tray-title' }, tt('activity.title')),
              h('div', { className: 'omd-activity-headactions' },
                tidyCount > 0 ? h('button', {
                  type: 'button', className: 'omd-activity-tidy', title: tt('activity.tidyHint'),
                  onClick: onTidy,
                }, tt('activity.tidy')) : null,
                h('button', {
                  ref: closeRef, type: 'button', className: 'omd-tray-close', 'aria-label': tt('common.close'), title: tt('common.close'),
                  onClick: onClose,
                }, h(XIcon, { size: 13 })),
              ),
            ),
            h('p', { className: 'omd-activity-sub' }, tt('activity.hint')),
          ),
          h('div', { className: 'omd-tray-scroll', tabIndex: 0 },
            h('section', { className: 'omd-tray-section omd-activity-progress' },
              h('div', { className: 'omd-tray-heading' }, tt('activity.progress'), entries.length > 0 ? h('span', { className: 'omd-tray-count' }, tt('activity.count', { n: entries.length })) : null),
              entries.length > 0
                ? h('ol', { className: 'omd-timeline' },
                    entries.map((entry) => h('li', { key: entry.taskId, className: 'omd-timeline-row' },
                      h('span', { className: 'omd-timeline-date' }, dateLabel(entry.at)),
                      h('span', { className: 'omd-timeline-dot', 'aria-hidden': true }),
                      h('p', { className: 'omd-timeline-text' }, entry.line || entry.title),
                    )),
                  )
                : h('p', { className: 'omd-tray-empty' }, tt('activity.progressEmpty')),
            ),
            h('section', { className: 'omd-tray-section omd-activity-handoffs' },
              h('div', { className: 'omd-tray-heading' }, tt('activity.handoffs'), orderedHandoffs.length > 0 ? h('span', { className: 'omd-tray-count' }, String(orderedHandoffs.length)) : null),
              orderedHandoffs.length > 0
                ? orderedHandoffs.map((note) => h('button', {
                    key: note.id, type: 'button', className: 'omd-handoff-row',
                    onClick: () => onOpenHandoff(note),
                  },
                    h('span', { className: 'omd-handoff-row-title' }, note.handoff?.title || noteTitleClient(note).replace(/^收工\s*[·•\-–—:：]?\s*/, '')),
                    h('span', { className: 'omd-handoff-row-next' },
                      h('span', { className: 'omd-handoff-row-label' }, tt('handoff.section.next')),
                      note.handoff?.next || ''),
                    h('span', { className: 'omd-handoff-row-meta' },
                      [sessionTitleFor(note.handoff?.sessionId), dateLabel(note.handoff?.generatedAt)].filter(Boolean).join(' · ')),
                  ))
                : h('p', { className: 'omd-tray-empty' }, tt('activity.handoffEmpty')),
            ),
            archived.length > 0 ? h('section', { className: 'omd-tray-section omd-activity-archived' },
              h('div', { className: 'omd-tray-heading' }, tt('activity.archived'), h('span', { className: 'omd-tray-count' }, String(archived.length))),
              archived.map((note) => h('div', { key: note.id, className: 'omd-archived-row' },
                h('span', { className: 'omd-archived-role' }, tt(paperTag(clientNoteRole(note)))),
                h('span', { className: 'omd-archived-title' }, noteTitleClient(note)),
                h('span', { className: 'omd-archived-actions' },
                  h('button', {
                    type: 'button', className: 'omd-archived-btn',
                    'aria-label': tt('activity.restoreAria', { title: noteTitleClient(note) }),
                    onClick: () => { if (typeof onRestoreArchived === 'function') onRestoreArchived(note.id) },
                  }, tt('activity.restore')),
                  h('button', {
                    type: 'button', className: 'omd-archived-btn is-remove',
                    'aria-label': tt('activity.removeArchivedAria', { title: noteTitleClient(note) }),
                    onClick: () => { if (typeof onDeleteArchived === 'function') onDeleteArchived(note.id) },
                  }, tt('activity.removeArchived')),
                ),
              )),
            ) : null,
          ),
        ),
      )
    }

    // ------------------------------------------------------- 本桌 · 助手首页

    /**
     * The right-hand home of this desk's assistant. It is not a second
     * archive: needs come first, then the short trail of what got done, the
     * memory book, and only at the bottom the tucked-away things and settings.
     */
    function AssistantRail(props) {
      const {
        variant = 'drawer', onClose, scrollRef,
        tasks = [], progressEntries = [], progressDetailFor,
        handoffs = [], sessionTitleFor = () => '', onOpenHandoff,
        memory = {}, archivedNotes = [], archivedDesks = [], restoringArchiveId = null,
        onRestoreArchivedNote, onDeleteArchivedNote, onRestoreArchivedDesk,
        onTidy, tidyCount = 0, onOpenDeliverable,
        retryingTaskId = null, onOpenTask, onContinueTask,
        assistantPref = true, onAssistantPref,
      } = props
      const [showAllProgress, setShowAllProgress] = useState(false)
      const [showAllHandoffs, setShowAllHandoffs] = useState(false)
      const [expandedProgress, setExpandedProgress] = useState(null)
      const [settingsOpen, setSettingsOpen] = useState(false)
      const panelRef = useRef(null)
      useEffect(() => {
        // A drawer takes focus when it opens; a pinned rail leaves reading focus alone.
        if (variant !== 'pinned' && panelRef.current && typeof panelRef.current.focus === 'function') panelRef.current.focus()
      }, [variant])
      const now = new Date()
      const attentionTasks = tasks.filter((task) => task.status === 'waiting' || task.status === 'failed')
      const runningTasks = tasks.filter((task) => task.status === 'running')
      const shownProgress = showAllProgress ? progressEntries : progressEntries.slice(0, ASSIST_RECENT_PAGE)
      const orderedHandoffs = [...handoffs].sort((a, b) => String(b.handoff?.generatedAt || '').localeCompare(String(a.handoff?.generatedAt || '')))
      const shownHandoffs = showAllHandoffs ? orderedHandoffs : orderedHandoffs.slice(0, ASSIST_HANDOFF_PAGE)
      const searching = Boolean(memory.searching)
      const memoryTotal = (memory.entries?.length || 0) + (memory.remembered?.length || 0)
      const memoryCount = searching ? (memory.matchTotal || 0) : memoryTotal
      const searchingEmpty = searching && memoryCount === 0
      const pinned = variant === 'pinned'
      const dateLabel = (value) => memoryDateLabel(value, now, isChinese())

      return h('aside', {
        id: 'omd-assistant',
        ref: panelRef,
        tabIndex: -1,
        className: 'omd-ui omd-assist is-' + variant,
        role: pinned ? 'complementary' : 'dialog',
        'aria-modal': pinned ? undefined : 'true',
        'aria-label': tt('assist.aria'),
      },
        h('header', { className: 'omd-assist-head' },
          h('div', { className: 'omd-assist-headtop' },
            h('div', null,
              h('div', { className: 'omd-assist-kicker' }, tt('assist.kicker')),
              h('h2', { className: 'omd-assist-title' }, tt('tray.title')),
            ),
            h('button', {
              type: 'button', className: 'omd-assist-close', 'aria-label': tt('assist.close'), title: tt('assist.close'),
              onClick: onClose,
            }, h(XIcon, { size: 14 })),
          ),
          h('p', { className: 'omd-assist-sub' }, tt('assist.subtitle')),
        ),
        h('div', { className: 'omd-assist-scroll', ref: scrollRef, tabIndex: 0 },
          h('section', { className: 'omd-asection omd-asection-needs', 'aria-labelledby': 'omd-assist-needs' },
            h('div', { className: 'omd-asection-head' },
              h('h3', { id: 'omd-assist-needs', className: 'omd-asection-title' }, tt('assist.needs')),
              attentionTasks.length > 0 ? h('span', { className: 'omd-asection-count' }, String(attentionTasks.length)) : null,
            ),
            attentionTasks.length > 0
              ? h('div', { className: 'omd-needlist' }, attentionTasks.map((task) => {
                  const waiting = task.status === 'waiting'
                  return h('div', { key: task.id, className: 'omd-need' + (waiting ? ' is-waiting' : ' is-failed') },
                    h('div', { className: 'omd-need-top' },
                      h('span', { className: 'omd-need-badge' }, waiting ? tt('task.waitingTag') : tt('assist.failedTag')),
                      h('span', { className: 'omd-need-title' }, task.title),
                    ),
                    h('p', { className: 'omd-need-text' }, task.waitingQuestion || task.error || tt('assist.needFallback')),
                    h('div', { className: 'omd-need-actions' },
                      waiting
                        ? h('button', {
                            type: 'button', className: 'omd-need-action',
                            onClick: () => { if (typeof onOpenTask === 'function') onOpenTask(task.sessionId) },
                          }, tt('task.reply'))
                        : h('button', {
                            type: 'button', className: 'omd-need-action', disabled: retryingTaskId === task.id,
                            onClick: () => { if (typeof onContinueTask === 'function') onContinueTask(task) },
                          }, retryingTaskId === task.id ? tt('task.continuingShort') : tt('task.continue')),
                    ),
                  )
                }))
              : h('p', { className: 'omd-asection-empty' }, tt('assist.needsEmpty')),
            runningTasks.length > 0 ? h('p', { className: 'omd-need-running' },
              h('span', { className: 'omd-need-runningdot', 'aria-hidden': true }),
              tt('assist.runningNow', { title: runningTasks[0].title }),
              runningTasks.length > 1 ? ' ' + tt('assist.runningMore', { n: runningTasks.length - 1 }) : '',
            ) : null,
          ),

          h('section', { className: 'omd-asection omd-asection-recent', 'aria-labelledby': 'omd-assist-recent' },
            h('div', { className: 'omd-asection-head' },
              h('h3', { id: 'omd-assist-recent', className: 'omd-asection-title' }, tt('assist.recent')),
              progressEntries.length > 0 ? h('span', { className: 'omd-asection-count' }, tt('activity.count', { n: progressEntries.length })) : null,
            ),
            progressEntries.length > 0
              ? h(React.Fragment, null,
                  h('ol', { className: 'omd-progresslist' }, shownProgress.map((entry) => {
                    const expanded = expandedProgress === entry.taskId
                    const detail = typeof progressDetailFor === 'function'
                      ? progressDetailFor(entry)
                      : { summary: entry.summary || '', taskTitle: entry.title || '' }
                    const detailId = 'omd-progress-detail-' + entry.taskId
                    return h('li', { key: entry.taskId, className: 'omd-progressitem' + (expanded ? ' is-open' : '') },
                      h('button', {
                        type: 'button', className: 'omd-progressbtn',
                        'aria-expanded': expanded ? 'true' : 'false', 'aria-controls': detailId,
                        onClick: () => setExpandedProgress(expanded ? null : entry.taskId),
                      },
                        h('span', { className: 'omd-progressdate' }, dateLabel(entry.at)),
                        h('span', { className: 'omd-progressdot', 'aria-hidden': true }),
                        h('span', { className: 'omd-progresstext' }, entry.line || entry.title),
                        h('span', { className: 'omd-progresscaret', 'aria-hidden': true }, h(CaretIcon, { size: 10 })),
                      ),
                      expanded ? h('div', { id: detailId, className: 'omd-progressdetail' },
                        detail.summary
                          ? h('p', { className: 'omd-progresssummary' }, detail.summary)
                          : h('p', { className: 'omd-progresssummary is-empty' }, tt('assist.noDetail')),
                        detail.taskTitle && detail.taskTitle !== (entry.line || entry.title)
                          ? h('p', { className: 'omd-progresstask' }, tt('assist.taskLine', { title: detail.taskTitle })) : null,
                        detail.deliverable ? h('button', {
                          type: 'button', className: 'omd-progressdeliverable',
                          onClick: () => { if (typeof onOpenDeliverable === 'function') onOpenDeliverable(detail.deliverable.id) },
                        }, tt('assist.openDeliverable', { title: detail.deliverable.title }), h(ChevronRightIcon, { size: 12 })) : null,
                      ) : null,
                    )
                  })),
                  progressEntries.length > ASSIST_RECENT_PAGE ? h('button', {
                    type: 'button', className: 'omd-railmore',
                    onClick: () => setShowAllProgress((value) => !value),
                  }, showAllProgress ? tt('assist.less') : tt('assist.moreProgress', { n: progressEntries.length - ASSIST_RECENT_PAGE }),
                    h(CaretIcon, { size: 10 })) : null,
                )
              : h('p', { className: 'omd-asection-empty' }, tt('assist.progressEmpty')),
            orderedHandoffs.length > 0 ? h('div', { className: 'omd-assub' },
              h('div', { className: 'omd-assubhead' },
                h('span', { className: 'omd-assubtitle' }, tt('assist.handoffs')),
                h('span', { className: 'omd-asubcount' }, String(orderedHandoffs.length)),
              ),
              shownHandoffs.map((note) => h('button', {
                key: note.id, type: 'button', className: 'omd-handoff-row',
                onClick: () => { if (typeof onOpenHandoff === 'function') onOpenHandoff(note) },
              },
                h('span', { className: 'omd-handoff-row-title' }, note.handoff?.title || noteTitleClient(note).replace(/^收工\s*[·•\-–—:：]?\s*/, '')),
                h('span', { className: 'omd-handoff-row-next' },
                  h('span', { className: 'omd-handoff-row-label' }, tt('handoff.section.next')),
                  note.handoff?.next || '',
                ),
                h('span', { className: 'omd-handoff-row-meta' },
                  [sessionTitleFor(note.handoff?.sessionId), dateLabel(note.handoff?.generatedAt)].filter(Boolean).join(' · ')),
              )),
              orderedHandoffs.length > ASSIST_HANDOFF_PAGE ? h('button', {
                type: 'button', className: 'omd-railmore',
                onClick: () => setShowAllHandoffs((value) => !value),
              }, showAllHandoffs ? tt('assist.less') : tt('assist.moreHandoffs', { n: orderedHandoffs.length }), h(CaretIcon, { size: 10 })) : null,
            ) : null,
          ),

          h('section', { className: 'omd-asection omd-asection-memory', 'aria-labelledby': 'omd-assist-memory' },
            h('div', { className: 'omd-asection-head' },
              h('h3', { id: 'omd-assist-memory', className: 'omd-asection-title' }, tt('assist.memory')),
              h('span', { className: 'omd-asection-count' }, tt('memory.count', { n: memoryCount })),
            ),
            memoryTotal > 0 || searching ? h('div', { className: 'omd-tray-search', role: 'search' },
              h(SearchIcon, { size: 15 }),
              h('input', {
                ref: memory.searchRef, type: 'text', value: memory.query || '',
                placeholder: tt('tray.search'), 'aria-label': tt('tray.searchAria'),
                autoComplete: 'off', spellCheck: false,
                onChange: (event) => { if (typeof memory.setQuery === 'function') memory.setQuery(event.target.value) },
                onKeyDown: (event) => {
                  if (event.key === 'Escape' && (memory.query || '') !== '') {
                    event.preventDefault()
                    event.stopPropagation()
                    if (typeof memory.setQuery === 'function') memory.setQuery('')
                  }
                },
              }),
              (memory.query || '') !== '' ? h('button', {
                type: 'button', className: 'omd-tray-search-clear',
                'aria-label': tt('tray.searchClear'), title: tt('tray.searchClear'),
                onClick: () => {
                  if (typeof memory.setQuery === 'function') memory.setQuery('')
                  if (memory.searchRef && memory.searchRef.current) memory.searchRef.current.focus()
                },
              }, h(XIcon, { size: 10 })) : null,
            ) : null,
            h('span', { className: 'omd-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
              searching ? tt('tray.searchStatus', { n: memoryCount }) : ''),
            searchingEmpty ? h('div', { className: 'omd-mem-empty is-search' },
              h('p', { className: 'omd-mem-empty-title' }, tt('memory.searchEmptyTitle')),
              h('p', { className: 'omd-mem-empty-body' }, tt('memory.searchEmptyBody')),
            ) : h(React.Fragment, null,
              !searching || (memory.matchedDesk?.length || 0) > 0 ? h('div', { className: 'omd-memgroup omd-memories-desk' },
                h('div', { className: 'omd-memsection-head' },
                  h('span', { className: 'omd-memsection-title' }, tt('memory.title')),
                  h('span', { className: 'omd-memsection-count' }, tt('memory.count', { n: memory.matchedDesk?.length || 0 })),
                ),
                (memory.shownDesk?.length || 0) > 0
                  ? h('div', { className: 'omd-memlist' }, memory.shownDesk.map((entry) => h(MemoryItem, {
                      key: entry.id, entry, onForget: memory.onForgetDesk,
                    })))
                  : h('div', { className: 'omd-mem-empty' },
                      h('p', { className: 'omd-mem-empty-title' }, tt('memory.emptyTitle')),
                      h('p', { className: 'omd-mem-empty-body' }, tt('memory.emptyBody')),
                    ),
                !searching && (memory.matchedDesk?.length || 0) > (memory.shownDesk?.length || 0) ? h('button', {
                  type: 'button', className: 'omd-mem-more',
                  onClick: () => { if (typeof memory.onShowAllDesk === 'function') memory.onShowAllDesk() },
                }, tt('memory.moreEntries', { n: memory.matchedDesk.length - memory.shownDesk.length }), h(CaretIcon, { size: 10 })) : null,
              ) : null,
              !searching || (memory.matchedRemembered?.length || 0) > 0 ? h('div', { className: 'omd-memgroup omd-memories-keep' },
                h('div', { className: 'omd-memsection-head' },
                  h('span', { className: 'omd-memsection-title' }, tt('keep.title')),
                  h('span', { className: 'omd-memsection-tag' }, tt('keep.tag')),
                  h('span', { className: 'omd-memsection-count' }, tt('memory.count', { n: memory.matchedRemembered?.length || 0 })),
                ),
                (memory.shownRemembered?.length || 0) > 0
                  ? h('div', { className: 'omd-keeplist' }, memory.shownRemembered.map((item) => h(RememberedItem, {
                      key: item.id, memory: item, onForget: memory.onForgetRemembered,
                    })))
                  : h('div', { className: 'omd-keep-empty' },
                      h('p', { className: 'omd-mem-empty-title' }, tt('keep.emptyTitle')),
                      h('p', { className: 'omd-mem-empty-body' }, tt('keep.emptyBody')),
                    ),
                !searching && (memory.matchedRemembered?.length || 0) > (memory.shownRemembered?.length || 0) ? h('button', {
                  type: 'button', className: 'omd-mem-more',
                  onClick: () => { if (typeof memory.onShowAllRemembered === 'function') memory.onShowAllRemembered() },
                }, tt('memory.moreEntries', { n: memory.matchedRemembered.length - memory.shownRemembered.length }), h(CaretIcon, { size: 10 })) : null,
              ) : null,
            ),
          ),

          h('section', { className: 'omd-asection omd-asection-archive', 'aria-labelledby': 'omd-assist-archive' },
            h('div', { className: 'omd-asection-head' },
              h('h3', { id: 'omd-assist-archive', className: 'omd-asection-title' }, tt('assist.archive')),
              tidyCount > 0 ? h('button', {
                type: 'button', className: 'omd-activity-tidy', title: tt('activity.tidyHint'), onClick: onTidy,
              }, tt('activity.tidy')) : null,
            ),
            archivedNotes.length > 0 ? h('div', { className: 'omd-assub' },
              h('div', { className: 'omd-assubhead' },
                h('span', { className: 'omd-assubtitle' }, tt('assist.tucked')),
                h('span', { className: 'omd-asubcount' }, String(archivedNotes.length)),
              ),
              archivedNotes.map((note) => h('div', { key: note.id, className: 'omd-archived-row' },
                h('span', { className: 'omd-archived-role' }, tt(paperTag(clientNoteRole(note)))),
                h('span', { className: 'omd-archived-title' }, noteTitleClient(note)),
                h('span', { className: 'omd-archived-actions' },
                  h('button', {
                    type: 'button', className: 'omd-archived-btn',
                    'aria-label': tt('activity.restoreAria', { title: noteTitleClient(note) }),
                    onClick: () => { if (typeof onRestoreArchivedNote === 'function') onRestoreArchivedNote(note.id) },
                  }, tt('activity.restore')),
                  h('button', {
                    type: 'button', className: 'omd-archived-btn is-remove',
                    'aria-label': tt('activity.removeArchivedAria', { title: noteTitleClient(note) }),
                    onClick: () => { if (typeof onDeleteArchivedNote === 'function') onDeleteArchivedNote(note.id) },
                  }, tt('activity.removeArchived')),
                ),
              )),
            ) : null,
            archivedDesks.length > 0 ? h('div', { className: 'omd-assub omd-assist-archiveddesks' },
              h('div', { className: 'omd-assubhead' },
                h('span', { className: 'omd-assubtitle' }, tt('archived.title')),
                h('span', { className: 'omd-asubcount' }, String(archivedDesks.length)),
              ),
              h('p', { className: 'omd-memsection-hint' }, tt('archived.hint')),
              archivedDesks.map((entry) => h('div', {
                key: entry.workspaceId, className: 'omd-archive-item', 'data-archived-workspace': entry.workspaceId,
              },
                h('div', { className: 'omd-archive-title' }, entry.title || tt('archived.untitled')),
                h('div', { className: 'omd-archive-meta' }, tt('archived.meta', {
                  objects: Array.isArray(entry.notes) ? entry.notes.length : 0,
                  tasks: Array.isArray(entry.tasks) ? entry.tasks.length : 0,
                })),
                entry.path ? h('div', { className: 'omd-archive-path', title: entry.path }, entry.path) : null,
                h('button', {
                  type: 'button', className: 'omd-archive-restore', disabled: restoringArchiveId === entry.workspaceId,
                  onClick: () => { if (typeof onRestoreArchivedDesk === 'function') onRestoreArchivedDesk(entry) },
                }, restoringArchiveId === entry.workspaceId ? tt('archived.restoring') : tt('archived.restore')),
              )),
            ) : null,
            archivedNotes.length === 0 && archivedDesks.length === 0
              ? h('p', { className: 'omd-asection-empty' }, tt('assist.archiveEmpty')) : null,
          ),
        ),

        h('footer', { className: 'omd-assist-foot' },
          settingsOpen ? h('div', { id: 'omd-assist-settings', className: 'omd-assist-settings' },
            h('div', { className: 'omd-assist-settingshead' }, tt('assist.settingsTitle')),
            h('label', { className: 'omd-assist-pref' },
              h('input', {
                type: 'checkbox', checked: Boolean(assistantPref),
                onChange: (event) => { if (typeof onAssistantPref === 'function') onAssistantPref(event.target.checked) },
              }),
              h('span', null,
                h('span', { className: 'omd-assist-preftitle' }, tt('assist.settingsOpen')),
                h('span', { className: 'omd-assist-prefhint' }, tt('assist.settingsHint')),
              ),
            ),
          ) : null,
          h('div', { className: 'omd-assist-footrow' },
            h('button', {
              type: 'button', className: 'omd-assist-settingbtn',
              'aria-expanded': settingsOpen ? 'true' : 'false', 'aria-controls': 'omd-assist-settings',
              onClick: () => setSettingsOpen((value) => !value),
            }, h(GearIcon, { size: 13 }), tt('assist.settings')),
          ),
        ),
      )
    }

    // ------------------------------------------------------- 新玩法：纸与弹层

    function ClipIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M8.6 14.6l7.2-7.2a3.2 3.2 0 0 1 4.5 4.5l-8.3 8.3a5 5 0 0 1-7.1-7.1l7.7-7.7' }),
        h('path', { d: 'M7.6 12.2l6.7-6.7' }),
      )
    }

    function ScissorsIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('circle', { cx: '6.2', cy: '6.4', r: '2.5' }),
        h('circle', { cx: '6.2', cy: '17.6', r: '2.5' }),
        h('path', { d: 'M8.3 7.7 20 16.8M8.3 16.3 20 7.2' }),
      )
    }

    function ClockIcon({ size = 13 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('circle', { cx: '12', cy: '12', r: '8.4' }),
        h('path', { d: 'M12 7.4V12l3.1 2' }),
      )
    }

    /** Stamps and folded corners a paper carries; read-only, always visible. */
    function PaperMarks({ note }) {
      const { stamp, corner } = marksOf(note)
      if (!stamp && !corner) return null
      return h('div', { className: 'omd-marks' },
        corner ? h('span', {
          className: 'omd-markcorner is-' + corner,
          title: tt('marks.corner.' + corner),
        }, tt('marks.corner.' + corner)) : null,
        stamp ? h('span', {
          className: 'omd-markstamp is-' + stamp,
          title: tt('marks.stamp.' + stamp),
        }, tt('marks.stamp.' + stamp)) : null,
      )
    }

    /** Quiet reminder status on a paper, with a one-tap "Got it" once it is due. */
    function ReminderChip({ note, due = false, onAck }) {
      const reminder = note && note.reminder
      if (!reminder || typeof reminder.at !== 'string' || reminder.done) return null
      const at = Date.parse(reminder.at)
      if (Number.isNaN(at)) return null
      const text = reminder.text || tt('reminder.defaultText')
      if (due) {
        return h('div', { className: 'omd-remindchip is-due' },
          h('span', { className: 'omd-reminddot', 'aria-hidden': true }),
          h('span', { className: 'omd-remindtext' }, tt('reminder.due', { text })),
          typeof onAck === 'function' ? h('button', {
            type: 'button', className: 'omd-remindack',
            onClick: () => onAck(note.id),
          }, tt('reminder.ack')) : null,
        )
      }
      const time = reminderTimeLabel(reminder.at)
      return h('div', {
        className: 'omd-remindchip',
        title: tt('reminder.chipTitle', { time, text }),
      },
        h(ClockIcon, { size: 11 }),
        h('span', { className: 'omd-remindtext' }, tt('reminder.chip', { time })),
      )
    }

    /** Marks + reminder in one compact row between a paper's bar and its body. */
    function PaperBadges({ note, due = false, onAck }) {
      const { stamp, corner } = marksOf(note)
      const reminder = note && note.reminder && !note.reminder.done && typeof note.reminder.at === 'string'
      if (!stamp && !corner && !reminder) return null
      return h('div', { className: 'omd-badges' },
        h(PaperMarks, { note }),
        h(ReminderChip, { note, due, onAck }),
      )
    }

    const PLAY_ACTION_LABEL_KEYS = {
      'receipt-decision': 'play.action.receiptDecision',
      'receipt-acceptance': 'play.action.receiptAcceptance',
      live: 'play.action.live',
      reminder: 'play.action.reminder',
      stack: 'play.action.stack',
      zone: 'play.action.zone',
      files: 'play.action.file',
      clip: 'play.action.clip',
      scratch: 'play.action.scratch',
      sketch: 'play.action.sketch',
      marks: 'play.action.marks',
      compare: 'play.action.compare',
      resurface: 'play.action.resurface',
      tour: 'play.action.tour',
      postcard: 'play.action.postcard',
    }

    /**
     * The `…` menu every paper shares. Rendered at desk level so the menu is
     * never clipped by a short paper; the scrim closes it on an outside click.
     */
    function PlayMenu(props) {
      const {
        note, left, top, onClose, onSetMarks, onOpenReminder, onClearReminder,
        onOpenStack, onOpenClip, onOpenCompare, onOpenStackSheet, onRenameStack, onUnstack,
      } = props
      const rootRef = useRef(null)
      useEffect(() => {
        const element = rootRef.current
        if (element && typeof element.focus === 'function') element.focus()
      }, [])
      if (!note) return null
      const kind = objectKind(note)
      const title = noteTitleClient(note)
      const isNote = kind === 'note'
      const { stamp, corner } = marksOf(note)
      const reminder = isNote && note.reminder && !note.reminder.done ? note.reminder : null
      const group = (key, label, children) => (children.length === 0 ? null : h('div', {
        key, className: 'omd-pm-group', role: 'group', 'aria-label': label,
      },
        h('div', { className: 'omd-pm-heading', 'aria-hidden': true }, label),
        children,
      ))
      const item = (key, label, opts = {}) => h('button', {
        key, type: 'button',
        role: opts.toggle ? 'menuitemcheckbox' : 'menuitem',
        'aria-checked': opts.toggle ? (opts.active ? 'true' : 'false') : undefined,
        className: 'omd-pm-item' + (opts.active ? ' is-active' : '') + (opts.danger ? ' is-danger' : ''),
        onClick: () => { onClose(); opts.run() },
      }, label)

      const groups = []
      if (kind === 'stack') {
        groups.push(group('stack', tt('menu.group.paper'), [
          item('rename', tt('menu.stackRename'), { run: () => onRenameStack(note) }),
          item('open', tt('menu.stackOpen'), { run: () => onOpenStackSheet(note) }),
          item('untie', tt('menu.stackUntie'), { run: () => onUnstack(note.id), danger: true }),
        ]))
      } else {
        if (isNote) {
          groups.push(group('fold', tt('menu.group.fold'), [
            item('focus', tt('menu.corner.focus'), { toggle: true, active: corner === 'focus', run: () => onSetMarks(note.id, { corner: corner === 'focus' ? null : 'focus' }) }),
            item('later', tt('menu.corner.later'), { toggle: true, active: corner === 'later', run: () => onSetMarks(note.id, { corner: corner === 'later' ? null : 'later' }) }),
          ]))
          groups.push(group('stamp', tt('menu.group.stamp'), [
            item('agreed', tt('menu.stamp.agreed'), { toggle: true, active: stamp === 'agreed', run: () => onSetMarks(note.id, { stamp: stamp === 'agreed' ? null : 'agreed' }) }),
            item('accepted', tt('menu.stamp.accepted'), { toggle: true, active: stamp === 'accepted', run: () => onSetMarks(note.id, { stamp: stamp === 'accepted' ? null : 'accepted' }) }),
            item('void', tt('menu.stamp.void'), { toggle: true, active: stamp === 'void', run: () => onSetMarks(note.id, { stamp: stamp === 'void' ? null : 'void' }) }),
          ]))
          const remindItems = [item('remind', reminder ? tt('menu.remind.edit') : tt('menu.remind.set'), { run: () => onOpenReminder(note) })]
          if (reminder) remindItems.push(item('unremind', tt('menu.remind.clear'), { run: () => onClearReminder(note.id), danger: true }))
          groups.push(group('remind', tt('menu.group.remind'), remindItems))
        }
        const paperItems = [item('stack', tt('menu.stack'), { run: () => onOpenStack(note) })]
        if (isNote) paperItems.push(item('clip', tt('menu.clip'), { run: () => onOpenClip(note) }))
        if (isNote || kind === 'image') paperItems.push(item('compare', tt('menu.compare'), { run: () => onOpenCompare(note) }))
        groups.push(group('paper', tt('menu.group.paper'), paperItems))
      }

      const onKeyDown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onClose()
          return
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        event.stopPropagation()
        const items = Array.from(event.currentTarget.querySelectorAll('.omd-pm-item'))
        if (items.length === 0) return
        const activeIndex = items.indexOf(document.activeElement)
        let next = activeIndex
        if (event.key === 'ArrowDown') next = activeIndex < 0 ? 0 : (activeIndex + 1) % items.length
        else if (event.key === 'ArrowUp') next = activeIndex <= 0 ? items.length - 1 : activeIndex - 1
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = items.length - 1
        if (items[next] && typeof items[next].focus === 'function') items[next].focus()
      }

      return h(React.Fragment, null,
        h('div', {
          className: 'omd-ui omd-playmenu-scrim',
          onMouseDown: (event) => { event.preventDefault(); onClose() },
        }),
        h('div', {
          ref: rootRef, className: 'omd-ui omd-playmenu', role: 'menu', tabIndex: -1,
          'aria-label': tt('menu.aria', { title }),
          style: { left: Math.round(left || 0), top: Math.round(top || 0) },
          onMouseDown: (event) => { event.stopPropagation() },
          onKeyDown,
        }, groups),
      )
    }

    /**
     * Right-click on the blank desk: a tiny menu with the same image-paste
     * action the keyboard shortcut runs. The scrim closes it on an outside
     * click; Escape and arrow keys work from the focused menu itself.
     */
    function DeskContextMenu(props) {
      const { left, top, shortcut, onClose, onPasteImage, onPickImage } = props
      const rootRef = useRef(null)
      useEffect(() => {
        const element = rootRef.current
        if (element && typeof element.focus === 'function') element.focus()
      }, [])
      const run = (action) => (event) => {
        event.preventDefault()
        onClose()
        action()
      }
      const onKeyDown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onClose()
          return
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        event.stopPropagation()
        const items = Array.from(event.currentTarget.querySelectorAll('.omd-pm-item'))
        if (items.length === 0) return
        const activeIndex = items.indexOf(document.activeElement)
        let next = activeIndex
        if (event.key === 'ArrowDown') next = activeIndex < 0 ? 0 : (activeIndex + 1) % items.length
        else if (event.key === 'ArrowUp') next = activeIndex <= 0 ? items.length - 1 : activeIndex - 1
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = items.length - 1
        if (items[next] && typeof items[next].focus === 'function') items[next].focus()
      }
      return h(React.Fragment, null,
        h('div', {
          className: 'omd-ui omd-playmenu-scrim',
          onMouseDown: (event) => { event.preventDefault(); onClose() },
          onContextMenu: (event) => { event.preventDefault(); onClose() },
        }),
        h('div', {
          ref: rootRef, className: 'omd-ui omd-playmenu omd-deskmenu', role: 'menu', tabIndex: -1,
          'aria-label': tt('deskMenu.aria'),
          style: { left: Math.round(left || 0), top: Math.round(top || 0) },
          onMouseDown: (event) => event.stopPropagation(),
          onContextMenu: (event) => event.preventDefault(),
          onKeyDown,
        },
          h('button', {
            type: 'button', role: 'menuitem', className: 'omd-pm-item',
            onClick: run(onPasteImage),
          }, h('span', null, tt('deskMenu.pasteImage')),
            h('span', { className: 'omd-pm-shortcut', 'aria-hidden': true }, shortcut)),
          h('button', {
            type: 'button', role: 'menuitem', className: 'omd-pm-item',
            onClick: run(onPickImage),
          }, tt('deskMenu.pickImage')),
        ),
      )
    }

    /** The 「新玩法」 sheet: thirteen plays, each with its own try buttons. */
    function PlaySheet({ onAction, onCopyPrompt, onClose }) {
      const closeRef = useRef(null)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      useEffect(() => {
        const onKey = (event) => {
          if (event.key !== 'Escape') return
          event.stopPropagation()
          onClose()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      const rows = [
        { n: 1, key: 'receipt', actions: ['receipt-decision', 'receipt-acceptance'] },
        { n: 2, key: 'live', actions: ['live'] },
        { n: 3, key: 'reminder', actions: ['reminder'] },
        { n: 4, key: 'stack', actions: ['stack'] },
        { n: 5, key: 'zone', actions: ['zone'] },
        { n: 6, key: 'file', actions: ['files'] },
        { n: 7, key: 'clip', actions: ['clip'] },
        { n: 8, key: 'scratch', actions: ['scratch', 'sketch'] },
        { n: 9, key: 'marks', actions: ['marks'] },
        { n: 10, key: 'arrange', actions: [], prompts: true },
        { n: 11, key: 'compare', actions: ['compare'] },
        { n: 12, key: 'resurface', actions: ['resurface'] },
        { n: 13, key: 'tour', actions: ['tour', 'postcard'] },
      ]
      return h(React.Fragment, null,
        h('div', { className: 'omd-ui omd-tray-shade', onClick: onClose }),
        h('aside', {
          className: 'omd-ui omd-tray omd-playsheet', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-play-title', onKeyDown: trapDialogTab,
        },
          h('div', { className: 'omd-tray-head' },
            h('div', { className: 'omd-tray-headtop' },
              h('div', null,
                h('div', { id: 'omd-play-title', className: 'omd-tray-title omd-playtitle' },
                  h(SparkIcon, { size: 17 }),
                  h('span', null, tt('play.title')),
                ),
                h('p', { className: 'omd-tray-sub' }, tt('play.sub')),
              ),
              h('button', {
                ref: closeRef, type: 'button', className: 'omd-tray-close',
                'aria-label': tt('common.close'), title: tt('common.close'), onClick: onClose,
              }, h(XIcon, { size: 13 })),
            ),
          ),
          h('div', { className: 'omd-tray-scroll omd-playscroll', tabIndex: 0 },
            h('ol', { className: 'omd-playlist' },
              rows.map((row) => h('li', { key: row.key, className: 'omd-playrow' + (row.prompts ? ' is-arrange' : '') },
                h('span', { className: 'omd-playnum', 'aria-hidden': true }, String(row.n).padStart(2, '0')),
                h('div', { className: 'omd-playcontent' },
                  h('h4', { className: 'omd-playrowtitle' }, tt('play.row.' + row.key + '.title')),
                  h('p', { className: 'omd-playrowdesc' }, tt('play.row.' + row.key + '.desc')),
                  row.prompts ? h('div', { className: 'omd-playprompts' },
                    [1, 2, 3].map((index) => {
                      const prompt = tt('play.arrange.p' + index)
                      return h('button', {
                        key: index, type: 'button', className: 'omd-playprompt',
                        title: tt('play.action.copy'),
                        onClick: () => onCopyPrompt(prompt),
                      },
                        h('span', { className: 'omd-playprompttext' }, prompt),
                        h('span', { className: 'omd-playpromptcopy' }, tt('play.action.copy')),
                      )
                    }),
                  ) : null,
                  row.actions.length > 0 ? h('div', { className: 'omd-playactions' },
                    row.actions.map((action, index) => h('button', {
                      key: action, type: 'button',
                      className: 'omd-playbtn' + (index === 0 ? ' is-primary' : ''),
                      onClick: () => onAction(action),
                    }, tt(PLAY_ACTION_LABEL_KEYS[action]))),
                  ) : null,
                ),
              )),
            ),
            h('p', { className: 'omd-playfoot' }, tt('play.foot')),
          ),
        ),
      )
    }

    /**
     * Receipts, live pages, clips and before/after papers. One shared paper
     * shell (drag, drop into chat, menu, marks, reminders) with a role body.
     */
    function PlayPaper(props) {
      const {
        note, scale, onPatch, onDelete, onQuote, onPlay, menuOpen = false,
        due = false, onAckReminder, pointed = false, tourTarget = false,
        onRespondReceipt, onRefreshLive, onOpenClipSession, onRevealNote,
        sessionIds = [], sessionTitleFor, imagesById = {}, nowTick = 0,
      } = props
      const role = clientNoteRole(note)
      const title = noteTitleClient(note)
      const [live, setLive] = useState(null)
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      const resizeRef = useRef(null)
      const sliderRef = useRef(null)
      const busyRef = useRef(false)
      const [busy, setBusy] = useState(false)
      const [customOpen, setCustomOpen] = useState(false)
      const [customText, setCustomText] = useState('')
      const [reworkOpen, setReworkOpen] = useState(false)
      const [reworkText, setReworkText] = useState('')
      const [editing, setEditing] = useState(false)
      const [clipDraft, setClipDraft] = useState(note.body || '')
      const [pos, setPos] = useState(50)
      const [beforeFailed, setBeforeFailed] = useState(false)
      const [afterFailed, setAfterFailed] = useState(false)

      useEffect(() => {
        if (!editing) setClipDraft(note.body || '')
      }, [note.body, editing])
      const compare = note.compare && typeof note.compare === 'object' ? note.compare : {}
      const compareBeforeId = typeof compare.beforeImageId === 'string' ? compare.beforeImageId : ''
      const compareAfterId = typeof compare.afterImageId === 'string' ? compare.afterImageId : ''
      useEffect(() => {
        setBeforeFailed(false)
        setAfterFailed(false)
      }, [compareBeforeId, compareAfterId])
      useEffect(() => {
        if (live !== null && dragRef.current === null && resizeRef.current === null
          && live.x === note.x && live.y === note.y && live.w === note.w && live.h === note.h) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, note.x, note.y, note.w, note.h])

      const frame = live ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const frameNow = () => liveRef.current ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const setFrame = (next) => { liveRef.current = next; setLive(next) }

      const runBusy = async (task) => {
        if (busyRef.current) return
        busyRef.current = true
        setBusy(true)
        try { await task() } finally {
          busyRef.current = false
          setBusy(false)
        }
      }

      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button, a, input, textarea, [role="slider"]')) return
        event.preventDefault()
        dragRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        setFrame(frameNow())
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.h)
        setFrame({ ...drag.frame, x, y })
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const under = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(event.clientX, event.clientY) : null
        const chat = under && typeof under.closest === 'function' ? under.closest('.omd-chatwin') : null
        const targetSession = chat ? chat.getAttribute('data-session-id') : null
        if (targetSession && typeof onQuote === 'function') {
          liveRef.current = null
          setLive(null)
          onQuote(note.id, targetSession)
          return
        }
        const current = frameNow()
        if (Math.abs(current.x - drag.frame.x) > 0.5 || Math.abs(current.y - drag.frame.y) > 0.5) {
          onPatch(note.id, { x: current.x, y: current.y })
        }
        setFrame({ ...current })
      }

      const roleBounds = role === 'compare' ? [480, 680, 180, 760]
        : role === 'clip' ? [280, 440, 120, 600]
          : role === 'live' ? [320, 480, 150, 700]
            : [320, 480, 140, 680]
      const startResize = (event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        resizeRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
      }
      const moveResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        const w = clamp(resize.frame.w + (event.clientX - resize.sx) / scale, roleBounds[0], roleBounds[1])
        const h = clamp(resize.frame.h + (event.clientY - resize.sy) / scale, roleBounds[2], roleBounds[3])
        setFrame({ ...resize.frame, w, h })
      }
      const endResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        resizeRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const current = frameNow()
        if (Math.abs(current.w - resize.frame.w) > 0.5 || Math.abs(current.h - resize.frame.h) > 0.5) {
          onPatch(note.id, { w: current.w, h: current.h })
        }
        setFrame({ ...current })
      }

      let body = null
      if (role === 'receipt') {
        const receipt = note.receipt && typeof note.receipt === 'object' ? note.receipt : {}
        const receiptKind = receipt.kind === 'acceptance' ? 'acceptance' : 'decision'
        const status = RECEIPT_STATUSES.includes(receipt.status) ? receipt.status : 'open'
        const options = Array.isArray(receipt.options)
          ? receipt.options.filter((option) => option && typeof option.id === 'string' && typeof option.label === 'string')
          : []
        const selectedOption = options.find((option) => option.id === receipt.choiceId) || null
        const hasSession = Boolean(receipt.sessionId && sessionIds.includes(receipt.sessionId))
        const respondedLabel = hasSession ? tt('receipt.withSession') : tt('receipt.recorded')
        const sealLabel = status === 'chosen' ? tt('receipt.seal.chosen')
          : status === 'accepted' ? tt('receipt.seal.accepted')
            : status === 'rework' ? tt('receipt.seal.rework') : ''
        const seal = sealLabel ? h('span', { className: 'omd-receipt-seal is-' + status }, sealLabel) : null
        const respond = (payload) => {
          if (typeof onRespondReceipt !== 'function') return Promise.resolve(false)
          return runBusy(() => onRespondReceipt(note.id, payload))
        }
        let actionArea = null
        if (receiptKind === 'decision' && status === 'open') {
          actionArea = h(React.Fragment, null,
            h('div', { className: 'omd-receipt-options' },
              options.map((option) => h('button', {
                key: option.id, type: 'button', className: 'omd-receipt-opt', disabled: busy,
                'aria-label': tt('receipt.chooseAria', { label: option.label }),
                onClick: () => { void respond({ action: 'choose', choiceId: option.id }) },
              },
                h('span', { className: 'omd-receipt-optdot', 'aria-hidden': true }),
                h('span', { className: 'omd-receipt-optlabel' }, option.label),
              )),
            ),
            h('button', {
              type: 'button', className: 'omd-receipt-more', 'aria-expanded': customOpen ? 'true' : 'false',
              disabled: busy, onClick: () => setCustomOpen((open) => !open),
            }, customOpen ? tt('receipt.customHide') : tt('receipt.custom')),
            customOpen ? h('div', { className: 'omd-receipt-custom' },
              h('textarea', {
                className: 'omd-play-textarea', value: customText, maxLength: 600, rows: 3,
                placeholder: tt('receipt.customPlaceholder'), 'aria-label': tt('receipt.customPlaceholder'),
                onChange: (event) => setCustomText(event.target.value),
              }),
              h('button', {
                type: 'button', className: 'omd-btn omd-btn-primary omd-play-submit',
                disabled: busy || customText.trim() === '',
                onClick: () => { void respond({ action: 'custom', text: customText.trim() }) },
              }, busy ? tt('receipt.busy') : tt('receipt.customSubmit')),
            ) : null,
            h('p', { className: 'omd-play-hint' }, tt('receipt.openHint.decision')),
          )
        } else if (receiptKind === 'decision') {
          actionArea = h('div', { className: 'omd-receipt-result' },
            selectedOption ? h('p', { className: 'omd-receipt-picked' }, tt('receipt.picked', { label: selectedOption.label })) : null,
            receipt.response ? h('p', { className: 'omd-receipt-words' }, tt('receipt.yourWords', { text: receipt.response })) : null,
            h('p', { className: 'omd-play-hint' }, respondedLabel),
          )
        } else if (status === 'open') {
          actionArea = h(React.Fragment, null,
            h('div', { className: 'omd-receipt-actions' },
              h('button', {
                type: 'button', className: 'omd-btn omd-btn-primary omd-play-primary', disabled: busy,
                onClick: () => { void respond({ action: 'accept' }) },
              }, busy ? tt('receipt.busy') : tt('receipt.accept')),
              h('button', {
                type: 'button', className: 'omd-btn omd-btn-ghost', 'aria-expanded': reworkOpen ? 'true' : 'false',
                disabled: busy, onClick: () => setReworkOpen((open) => !open),
              }, tt('receipt.rework')),
            ),
            reworkOpen ? h('div', { className: 'omd-receipt-custom' },
              h('textarea', {
                className: 'omd-play-textarea', value: reworkText, maxLength: 600, rows: 3,
                placeholder: tt('receipt.reworkPlaceholder'), 'aria-label': tt('receipt.reworkPlaceholder'),
                onChange: (event) => setReworkText(event.target.value),
              }),
              h('button', {
                type: 'button', className: 'omd-btn omd-btn-primary omd-play-submit',
                disabled: busy || reworkText.trim() === '',
                onClick: () => { void respond({ action: 'rework', text: reworkText.trim() }) },
              }, busy ? tt('receipt.busy') : tt('receipt.reworkSubmit')),
            ) : null,
            h('p', { className: 'omd-play-hint' }, tt('receipt.openHint.acceptance')),
          )
        } else if (status === 'rework') {
          actionArea = h('div', { className: 'omd-receipt-result' },
            receipt.response ? h('p', { className: 'omd-receipt-words' }, tt('receipt.reworkFeedback', { text: receipt.response })) : null,
            h('div', { className: 'omd-receipt-actions' },
              h('button', {
                type: 'button', className: 'omd-btn omd-btn-primary omd-play-primary', disabled: busy,
                onClick: () => { void respond({ action: 'accept' }) },
              }, busy ? tt('receipt.busy') : tt('receipt.accept')),
            ),
          )
        } else {
          actionArea = h('div', { className: 'omd-receipt-result' },
            h('p', { className: 'omd-play-hint' }, respondedLabel),
          )
        }
        const prompt = String(receipt.prompt || '').trim() || bodyWithoutTitle(note.body)
        body = h(React.Fragment, null,
          h('div', { className: 'omd-receipt-head' },
            h('div', { className: 'omd-receipt-kicker' },
              h('span', { className: 'omd-receipt-kind' }, tt('receipt.kind.' + receiptKind)),
              status === 'open' ? h('span', { className: 'omd-receipt-wait' }, tt('receipt.open.' + receiptKind)) : null,
              receipt.demo ? h('span', { className: 'omd-receipt-demo' }, tt('receipt.demo')) : null,
            ),
            h('h3', { className: 'omd-play-title' }, title),
          ),
          seal ? h('div', { className: 'omd-receipt-sealrow' }, seal) : null,
          prompt ? h('p', { className: 'omd-play-prompt' }, prompt) : null,
          actionArea,
        )
      } else if (role === 'live') {
        const liveData = note.live && typeof note.live === 'object' ? note.live : {}
        const now = nowTick ? new Date(nowTick) : new Date()
        const pending = liveIsPending(liveData, now)
        const waiting = busy || pending
        const updatedAt = liveData.updatedAt || note.updatedAt || note.createdAt || ''
        const updatedLabel = clockLabel(updatedAt, now) || '—'
        const content = bodyWithoutTitle(note.body)
        const history = Array.isArray(liveData.history)
          ? liveData.history.filter((entry) => entry && typeof entry.body === 'string' && entry.body.trim() !== '')
          : []
        body = h(React.Fragment, null,
          h('h3', { className: 'omd-play-title' }, title),
          h('div', { className: 'omd-play-meta' },
            h('span', { className: 'omd-live-cadence' }, liveCadenceLabel(liveData)),
            h('span', { className: 'omd-live-updated' }, tt('live.updated', { time: updatedLabel })),
          ),
          content
            ? h('div', { className: 'omd-live-content' }, h('p', { className: 'omd-live-text' }, content))
            : h('p', { className: 'omd-play-empty' }, tt('live.empty')),
          h('div', { className: 'omd-live-actions' },
            h('button', {
              type: 'button', className: 'omd-btn omd-btn-primary omd-play-submit', disabled: waiting,
              onClick: () => {
                if (typeof onRefreshLive !== 'function') return
                void runBusy(() => onRefreshLive(note.id))
              },
            }, waiting ? tt('live.refreshing') : tt('live.refresh')),
            pending ? h('span', { className: 'omd-live-pending' }, tt('live.pendingHint')) : null,
          ),
          h('p', { className: 'omd-play-hint omd-live-req', title: liveData.prompt || '' }, tt('live.reqLabel', { prompt: String(liveData.prompt || '').trim() || '—' })),
          history.length > 0 ? h('details', { className: 'omd-live-history' },
            h('summary', null, tt('live.history', { n: history.length })),
            h('div', { className: 'omd-live-versions' },
              history.slice().reverse().map((version, index) => h('article', { key: index, className: 'omd-live-version' },
                h('div', { className: 'omd-live-versiontime' }, clockLabel(version.at, now) || tt('live.historyAt', { time: String(version.at || '') })),
                h('p', { className: 'omd-live-versiontext' }, bodyWithoutTitle(version.body) || version.body),
              )),
            ),
          ) : null,
        )
      } else if (role === 'clip') {
        const source = clipSourceOf(note, sessionTitleFor)
        const sessionOpenable = Boolean(source.sessionId && sessionIds.includes(source.sessionId))
        const sourceLabel = source.label
          || (source.action === 'session' ? tt('paper.sessionFallback') : source.action === 'url' ? source.url : tt('clip.unknownSource'))
        let sourceNode = null
        if (source.hasSource) {
          if (source.action === 'session') {
            sourceNode = sessionOpenable
              ? h('button', {
                  type: 'button', className: 'omd-clip-source is-link', title: tt('clip.sourceSessionHint'),
                  onClick: () => { if (typeof onOpenClipSession === 'function') onOpenClipSession(source.sessionId) },
                }, h('span', { className: 'omd-clip-sourcelabel' }, tt('clip.from', { label: sourceLabel })), h(ArrowUpRightIcon, { size: 11 }))
              : h('span', { className: 'omd-clip-source', title: tt('clip.sourceGone') }, tt('clip.from', { label: sourceLabel }))
          } else if (source.action === 'url') {
            sourceNode = h('a', {
              className: 'omd-clip-source is-link', href: source.url, target: '_blank', rel: 'noopener noreferrer',
              title: source.url, draggable: false,
            }, h('span', { className: 'omd-clip-sourcelabel' }, tt('clip.fromLink', { label: sourceLabel })), h(ArrowUpRightIcon, { size: 11 }))
          } else if (source.action === 'note') {
            sourceNode = h('button', {
              type: 'button', className: 'omd-clip-source is-link', title: tt('clip.sourceNoteHint'),
              onClick: () => { if (typeof onRevealNote === 'function') onRevealNote(source.noteId) },
            }, h('span', { className: 'omd-clip-sourcelabel' }, tt('clip.from', { label: sourceLabel })), h(ArrowUpRightIcon, { size: 11 }))
          } else {
            sourceNode = h('span', { className: 'omd-clip-source' }, tt('clip.from', { label: sourceLabel }))
          }
        }
        const saveClip = () => {
          const next = clipDraft.trim()
          if (next === '') return
          if (next !== note.body) onPatch(note.id, { body: next })
          setEditing(false)
        }
        body = h(React.Fragment, null,
          editing ? h('div', { className: 'omd-clip-editing' },
            h('textarea', {
              className: 'omd-play-textarea omd-clip-textarea', value: clipDraft, maxLength: 1200, rows: 5, autoFocus: true,
              'aria-label': tt('clip.dialog.quote'),
              onChange: (event) => setClipDraft(event.target.value),
            }),
            h('div', { className: 'omd-clip-editactions' },
              h('span', { className: 'omd-clip-count' }, tt('clip.dialog.count', { n: clipDraft.length })),
              h('button', { type: 'button', className: 'omd-btn omd-btn-ghost omd-btn-small', onClick: () => { setClipDraft(note.body || ''); setEditing(false) } }, tt('clip.editCancel')),
              h('button', { type: 'button', className: 'omd-btn omd-btn-primary omd-btn-small', disabled: clipDraft.trim() === '', onClick: saveClip }, tt('clip.editSave')),
            ),
          ) : h(React.Fragment, null,
            h('blockquote', { className: 'omd-clip-quote' },
              h('span', { className: 'omd-clip-quoteopen', 'aria-hidden': true }, '“'),
              h('span', { className: 'omd-clip-quotetext' }, String(note.body || '').trim() || '—'),
              h('span', { className: 'omd-clip-quoteclose', 'aria-hidden': true }, '”'),
            ),
            sourceNode,
            h('div', { className: 'omd-clip-foot' },
              h('button', { type: 'button', className: 'omd-clip-editbtn', onClick: () => { setClipDraft(note.body || ''); setEditing(true) } },
                h(PencilIcon, { size: 12 }), tt('clip.edit')),
            ),
          ),
        )
      } else if (role === 'compare') {
        const beforeLabel = String(compare.beforeLabel || '').trim() || tt('compare.before')
        const afterLabel = String(compare.afterLabel || '').trim() || tt('compare.after')
        if (compareModeOf(note) === 'image') {
          const beforeInfo = compareBeforeId ? imagesById[compareBeforeId] || null : null
          const afterInfo = compareAfterId ? imagesById[compareAfterId] || null : null
          const badBefore = !beforeInfo || beforeFailed
          const badAfter = !afterInfo || afterFailed
          const setSliderFromEvent = (event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            if (!rect.width) return
            setPos(clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100))
          }
          const sliderDown = (event) => {
            if (event.button !== 0) return
            event.preventDefault()
            sliderRef.current = { pointerId: event.pointerId }
            try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
            setSliderFromEvent(event)
          }
          const sliderMove = (event) => {
            if (!sliderRef.current || sliderRef.current.pointerId !== event.pointerId) return
            setSliderFromEvent(event)
          }
          const sliderUp = (event) => {
            if (!sliderRef.current) return
            sliderRef.current = null
            try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
          }
          const sliderKey = (event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              event.stopPropagation()
              setPos((value) => clamp(value + (event.key === 'ArrowLeft' ? -5 : 5), 0, 100))
            } else if (event.key === 'Home') {
              event.preventDefault()
              event.stopPropagation()
              setPos(0)
            } else if (event.key === 'End') {
              event.preventDefault()
              event.stopPropagation()
              setPos(100)
            }
          }
          if (badBefore || badAfter) {
            const message = badBefore && badAfter ? tt('compare.missingBoth') : badBefore ? tt('compare.missingBefore') : tt('compare.missingAfter')
            body = h(React.Fragment, null,
              h('h3', { className: 'omd-play-title' }, title),
              h('div', { className: 'omd-play-empty omd-compare-empty' }, message),
            )
          } else {
            body = h(React.Fragment, null,
              h('h3', { className: 'omd-play-title' }, title),
              h('div', { className: 'omd-compare-imglabels' },
                h('span', { className: 'omd-compare-imglabel is-before' }, tt('compare.imageName.before', { name: beforeInfo.name || beforeLabel })),
                h('span', { className: 'omd-compare-imglabel is-after' }, tt('compare.imageName.after', { name: afterInfo.name || afterLabel })),
              ),
              h('div', {
                className: 'omd-compare-stage', onPointerDown: sliderDown, onPointerMove: sliderMove,
                onPointerUp: sliderUp, onPointerCancel: sliderUp,
              },
                h('img', {
                  className: 'omd-compare-img is-after', src: API_BASE + '/asset/' + encodeURIComponent(compareAfterId),
                  alt: afterLabel, draggable: false, onError: () => setAfterFailed(true),
                }),
                h('img', {
                  className: 'omd-compare-img is-before', src: API_BASE + '/asset/' + encodeURIComponent(compareBeforeId),
                  alt: beforeLabel, draggable: false, style: { clipPath: `inset(0 ${100 - pos}% 0 0)` },
                  onError: () => setBeforeFailed(true),
                }),
                h('span', { className: 'omd-compare-tag is-before' }, beforeLabel),
                h('span', { className: 'omd-compare-tag is-after' }, afterLabel),
                h('div', { className: 'omd-compare-line', style: { left: pos + '%' }, 'aria-hidden': true },
                  h('span', {
                    className: 'omd-compare-handle', role: 'slider', tabIndex: 0,
                    'aria-label': tt('compare.sliderAria', { n: Math.round(pos) }),
                    'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(pos),
                    onKeyDown: sliderKey,
                  }, h('span', { className: 'omd-compare-grip', 'aria-hidden': true })),
                ),
              ),
              h('p', { className: 'omd-play-hint' }, tt('compare.imageHint')),
            )
          }
        } else {
          body = h(React.Fragment, null,
            h('h3', { className: 'omd-play-title' }, title),
            h('div', { className: 'omd-compare-cols' },
              h('section', { className: 'omd-compare-col is-before' },
                h('h4', { className: 'omd-compare-label' }, beforeLabel),
                h('p', { className: 'omd-compare-text' }, String(compare.before || '')),
              ),
              h('span', { className: 'omd-compare-divider', 'aria-hidden': true }),
              h('section', { className: 'omd-compare-col is-after' },
                h('h4', { className: 'omd-compare-label' }, afterLabel),
                h('p', { className: 'omd-compare-text' }, String(compare.after || '')),
              ),
            ),
            h('p', { className: 'omd-play-hint' }, tt('compare.openHint')),
          )
        }
      }

      const byLabel = note.by === 'agent' ? 'Agent' : tt('paper.tag.yours')
      const articleClass = 'omd-note omd-paper omd-playpaper is-play is-' + role
        + (live !== null ? ' is-live' : '') + (due ? ' is-due' : '') + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : '')
      return h('article', {
        className: articleClass,
        'data-note-id': note.id,
        'data-paper-role': role,
        'data-tour-target': tourTarget ? 'true' : undefined,
        style: {
          left: frame.x, top: frame.y, width: frame.w, height: frame.h,
          zIndex: live !== null ? 60 : 1,
        },
      },
        h('div', {
          className: 'omd-notebar omd-paperbar',
          onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
        },
          h('div', { className: 'omd-grip', 'aria-hidden': true }),
          h('span', { className: 'omd-paper-tag' }, tt('paper.tag.' + role)),
          h('span', { className: 'omd-paperbar-space' }),
          h('span', { className: 'omd-by' }, byLabel),
          h('button', {
            type: 'button', className: 'omd-morebtn' + (menuOpen ? ' is-open' : ''),
            title: tt('menu.aria', { title }), 'aria-label': tt('menu.aria', { title }),
            'aria-haspopup': 'menu', 'aria-expanded': menuOpen ? 'true' : 'false',
            onClick: (event) => { event.stopPropagation(); if (typeof onPlay === 'function') onPlay(note, event) },
          }, h(MoreIcon, { size: 15 })),
          h('button', {
            type: 'button', className: 'omd-x', title: tt('paper.delete'), 'aria-label': tt('paper.delete'),
            onClick: () => onDelete(note.id),
          }, h(XIcon, { size: 12 })),
        ),
        h(PaperBadges, { note, due, onAck: onAckReminder }),
        h('div', { className: 'omd-play-body is-' + role }, body),
        h('span', {
          className: 'omd-resize', 'aria-hidden': true,
          onPointerDown: startResize, onPointerMove: moveResize, onPointerUp: endResize, onPointerCancel: endResize,
        }),
      )
    }

    /** A soft, dashed area drawn behind the papers. Only its header and corner catch the pointer. */
    function ZoneCard(props) {
      const { zone, scale, memberCount = 0, onPatch, onDelete, pointed = false, tourTarget = false } = props
      const [live, setLive] = useState(null)
      const [editing, setEditing] = useState(false)
      const [draft, setDraft] = useState(zone.title || '')
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      const resizeRef = useRef(null)
      const inputRef = useRef(null)
      useEffect(() => { if (!editing) setDraft(zone.title || '') }, [zone.title, editing])
      useEffect(() => {
        if (!editing || !inputRef.current) return
        inputRef.current.focus()
        try { inputRef.current.select() } catch {}
      }, [editing])
      useEffect(() => {
        if (live !== null && dragRef.current === null && resizeRef.current === null
          && live.x === zone.x && live.y === zone.y && live.w === zone.w && live.h === zone.h) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, zone.x, zone.y, zone.w, zone.h])
      const frame = live ?? { x: zone.x, y: zone.y, w: zone.w, h: zone.h }
      const frameNow = () => liveRef.current ?? { x: zone.x, y: zone.y, w: zone.w, h: zone.h }
      const setFrame = (next) => { liveRef.current = next; setLive(next) }

      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button, input')) return
        event.preventDefault()
        dragRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        setFrame(frameNow())
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.h)
        setFrame({ ...drag.frame, x, y })
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const current = frameNow()
        if (Math.abs(current.x - drag.frame.x) > 0.5 || Math.abs(current.y - drag.frame.y) > 0.5) {
          onPatch(zone.id, { x: current.x, y: current.y })
        }
        setFrame({ ...current })
      }
      const startResize = (event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        resizeRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
      }
      const moveResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        const w = clamp(resize.frame.w + (event.clientX - resize.sx) / scale, 260, 1600)
        const h = clamp(resize.frame.h + (event.clientY - resize.sy) / scale, 180, 1000)
        setFrame({ ...resize.frame, w, h })
      }
      const endResize = (event) => {
        const resize = resizeRef.current
        if (!resize) return
        resizeRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const current = frameNow()
        if (Math.abs(current.w - resize.frame.w) > 0.5 || Math.abs(current.h - resize.frame.h) > 0.5) {
          onPatch(zone.id, { w: current.w, h: current.h })
        }
        setFrame({ ...current })
      }
      const title = String(zone.title || '').trim() || tt('zone.defaultTitle')
      const commitTitle = () => {
        const next = draft.trim().slice(0, 80) || tt('zone.defaultTitle')
        setEditing(false)
        setDraft(next)
        if (next !== String(zone.title || '').trim()) onPatch(zone.id, { title: next })
      }
      const tone = Number.isInteger(zone.color) ? clamp(zone.color, 0, 3) : 0
      return h('section', {
        className: 'omd-zone is-tone-' + tone + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : ''),
        'data-note-id': zone.id,
        'data-kind': 'zone',
        'data-tour-target': tourTarget ? 'true' : undefined,
        style: { left: frame.x, top: frame.y, width: frame.w, height: frame.h, zIndex: 0 },
      },
        h('div', {
          className: 'omd-zone-head',
          onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
        },
          editing ? h('input', {
            ref: inputRef, className: 'omd-zone-input', value: draft, maxLength: 80,
            'aria-label': tt('zone.renameAria'), spellCheck: false,
            onChange: (event) => setDraft(event.target.value),
            onBlur: commitTitle,
            onPointerDown: (event) => event.stopPropagation(),
            onKeyDown: (event) => {
              if (event.key === 'Enter') { event.preventDefault(); commitTitle() }
              else if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                setEditing(false)
                setDraft(zone.title || '')
              }
            },
          }) : h('button', {
            type: 'button', className: 'omd-zone-title', title: tt('zone.renameAria'),
            onClick: () => setEditing(true),
          }, title),
          h('span', { className: 'omd-zone-count' }, tt('zone.count', { n: memberCount })),
          h('span', { className: 'omd-zone-grip', 'aria-hidden': true }),
          h('button', {
            type: 'button', className: 'omd-zone-x', title: tt('zone.delete'),
            'aria-label': tt('zone.deleteAria', { title }),
            onClick: () => onDelete(zone.id),
          }, h(XIcon, { size: 12 })),
        ),
        memberCount === 0 ? h('div', { className: 'omd-zone-hint', 'aria-hidden': true }, tt('zone.emptyHint')) : null,
        h('span', {
          className: 'omd-zone-resize', 'aria-hidden': true, title: tt('zone.resizeAria'),
          onPointerDown: startResize, onPointerMove: moveResize, onPointerUp: endResize, onPointerCancel: endResize,
        }),
      )
    }

    /** A clipped pile of papers. Dragging it into a chat cites every member. */
    function StackCard(props) {
      const {
        stack, scale, members = [], onPatch, onDelete, onOpen, onUnstack, onQuoteMany,
        onPlay, menuOpen = false, renaming = false, onRenameStack, onRenameEnd,
        pointed = false, tourTarget = false,
      } = props
      const [live, setLive] = useState(null)
      const [draft, setDraft] = useState(stack.title || '')
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      const inputRef = useRef(null)
      const title = String(stack.title || '').trim() || tt('stack.defaultTitle')
      useEffect(() => { if (!renaming) setDraft(title) }, [title, renaming])
      useEffect(() => {
        if (!renaming || !inputRef.current) return
        inputRef.current.focus()
        try { inputRef.current.select() } catch {}
      }, [renaming])
      useEffect(() => {
        if (live !== null && dragRef.current === null
          && live.x === stack.x && live.y === stack.y && live.w === stack.w && live.h === stack.h) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, stack.x, stack.y, stack.w, stack.h])
      const frame = live ?? { x: stack.x, y: stack.y, w: stack.w, h: stack.h }
      const frameNow = () => liveRef.current ?? { x: stack.x, y: stack.y, w: stack.w, h: stack.h }
      const setFrame = (next) => { liveRef.current = next; setLive(next) }

      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button, input')) return
        event.preventDefault()
        dragRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        setFrame(frameNow())
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.h)
        setFrame({ ...drag.frame, x, y })
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const under = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(event.clientX, event.clientY) : null
        const chat = under && typeof under.closest === 'function' ? under.closest('.omd-chatwin') : null
        const targetSession = chat ? chat.getAttribute('data-session-id') : null
        if (targetSession && typeof onQuoteMany === 'function') {
          liveRef.current = null
          setLive(null)
          onQuoteMany(members.map((member) => member.id), targetSession)
          return
        }
        const current = frameNow()
        if (Math.abs(current.x - drag.frame.x) > 0.5 || Math.abs(current.y - drag.frame.y) > 0.5) {
          onPatch(stack.id, { x: current.x, y: current.y })
        }
        setFrame({ ...current })
      }
      const commitTitle = () => {
        const next = draft.trim().slice(0, 80) || tt('stack.defaultTitle')
        if (typeof onRenameEnd === 'function') onRenameEnd()
        if (next !== title) onPatch(stack.id, { title: next })
      }
      const shown = members.slice(0, 4)
      const rest = members.length - shown.length
      return h('article', {
        className: 'omd-note omd-stackcard' + (live !== null ? ' is-live' : '') + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : ''),
        'data-note-id': stack.id,
        'data-kind': 'stack',
        'data-tour-target': tourTarget ? 'true' : undefined,
        style: { left: frame.x, top: frame.y, width: frame.w, height: frame.h, zIndex: live !== null ? 60 : 1 },
      },
        h('div', {
          className: 'omd-notebar omd-stackbar',
          onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
        },
          h('span', { className: 'omd-stackclip', 'aria-hidden': true }, h(ClipIcon, { size: 14 })),
          h('div', { className: 'omd-grip', 'aria-hidden': true }),
          h('span', { className: 'omd-paper-tag' }, tt('stack.tag')),
          h('span', { className: 'omd-paperbar-space' }),
          h('button', {
            type: 'button', className: 'omd-morebtn' + (menuOpen ? ' is-open' : ''),
            title: tt('menu.aria', { title }), 'aria-label': tt('menu.aria', { title }),
            'aria-haspopup': 'menu', 'aria-expanded': menuOpen ? 'true' : 'false',
            onClick: (event) => { event.stopPropagation(); if (typeof onPlay === 'function') onPlay(stack, event) },
          }, h(MoreIcon, { size: 15 })),
          h('button', {
            type: 'button', className: 'omd-x', title: tt('stack.delete'),
            'aria-label': tt('stack.deleteAria', { title }), onClick: () => onDelete(stack.id),
          }, h(XIcon, { size: 12 })),
        ),
        h('div', { className: 'omd-stack-body' },
          h('div', { className: 'omd-stack-titleline' },
            renaming ? h('input', {
              ref: inputRef, className: 'omd-stack-input', value: draft, maxLength: 60,
              placeholder: tt('stack.renamePlaceholder'), 'aria-label': tt('stack.renameAria'), spellCheck: false,
              onChange: (event) => setDraft(event.target.value),
              onBlur: commitTitle,
              onKeyDown: (event) => {
                if (event.key === 'Enter') { event.preventDefault(); commitTitle() }
                else if (event.key === 'Escape') {
                  event.preventDefault()
                  event.stopPropagation()
                  if (typeof onRenameEnd === 'function') onRenameEnd()
                  setDraft(title)
                }
              },
            }) : h('button', {
              type: 'button', className: 'omd-stack-title', title: tt('stack.renameAria'),
              onClick: () => { if (typeof onRenameStack === 'function') onRenameStack(stack) },
            }, title),
            h('span', { className: 'omd-stack-count' }, tt('stack.count', { n: members.length })),
          ),
          members.length === 0
            ? h('p', { className: 'omd-play-empty' }, tt('stack.sheet.empty'))
            : h('ul', { className: 'omd-stack-members' },
                shown.map((member) => h('li', { key: member.id, className: 'omd-stack-member' },
                  h('span', { className: 'omd-stack-memberrole' }, paperRoleLabel(member)),
                  h('span', { className: 'omd-stack-membertitle' }, noteTitleClient(member, 26)),
                )),
              ),
          rest > 0 ? h('p', { className: 'omd-stack-more' }, tt('stack.moreMembers', { n: rest })) : null,
          h('div', { className: 'omd-stack-actions' },
            h('button', {
              type: 'button', className: 'omd-stack-open',
              'aria-label': tt('stack.openSheetAria', { title }), disabled: members.length === 0,
              onClick: () => { if (typeof onOpen === 'function') onOpen(stack.id) },
            }, tt('stack.open')),
            h('button', {
              type: 'button', className: 'omd-stack-untie', disabled: members.length === 0,
              onClick: () => { if (typeof onUnstack === 'function') onUnstack(stack.id) },
            }, tt('stack.untie')),
          ),
        ),
      )
    }

    /** A workspace file shown as a paper card; the original file is never modified. */
    function FileCard(props) {
      const {
        note, scale, onPlay, menuOpen = false, onRevealFile, onDelete, onQuote,
        pointed = false, tourTarget = false,
      } = props
      const [live, setLive] = useState(null)
      const [missing, setMissing] = useState(Boolean(note.missing === true || note.exists === false))
      const liveRef = useRef(null)
      const dragRef = useRef(null)
      useEffect(() => { setMissing(Boolean(note.missing === true || note.exists === false)) }, [note.missing, note.exists])
      useEffect(() => {
        if (live !== null && dragRef.current === null
          && live.x === note.x && live.y === note.y && live.w === note.w && live.h === note.h) {
          liveRef.current = null
          setLive(null)
        }
      }, [live, note.x, note.y, note.w, note.h])
      const frame = live ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const frameNow = () => liveRef.current ?? { x: note.x, y: note.y, w: note.w, h: note.h }
      const setFrame = (next) => { liveRef.current = next; setLive(next) }

      const startMove = (event) => {
        if (event.button !== 0) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button, a, input, textarea')) return
        event.preventDefault()
        dragRef.current = { sx: event.clientX, sy: event.clientY, frame: frameNow() }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        setFrame(frameNow())
      }
      const moveMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, -SCENE_LIMIT, SCENE_LIMIT - drag.frame.h)
        setFrame({ ...drag.frame, x, y })
      }
      const endMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        const under = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(event.clientX, event.clientY) : null
        const chat = under && typeof under.closest === 'function' ? under.closest('.omd-chatwin') : null
        const targetSession = chat ? chat.getAttribute('data-session-id') : null
        if (targetSession && typeof onQuote === 'function') {
          liveRef.current = null
          setLive(null)
          onQuote(note.id, targetSession)
          return
        }
        const current = frameNow()
        if (Math.abs(current.x - drag.frame.x) > 0.5 || Math.abs(current.y - drag.frame.y) > 0.5) {
          onPatch(note.id, { x: current.x, y: current.y })
        }
        setFrame({ ...current })
      }
      const displayName = note.name || String(note.path || '').split('/').pop() || tt('file.untitled')
      const path = String(note.path || '')
      const rawExt = String(note.ext || (displayName.includes('.') ? displayName.split('.').pop() : '')).replace(/^\./, '')
      const ext = rawExt.toUpperCase().slice(0, 4) || 'FILE'
      const metaLine = [formatFileSize(note.size), note.mtime ? tt('file.modified', { time: clockLabel(note.mtime) }) : ''].filter(Boolean).join(' · ')
      const preview = String(note.preview || '').trim()
      const reveal = async (mode) => {
        if (missing || typeof onRevealFile !== 'function') return
        const result = await onRevealFile(note, mode)
        if (result === 'missing') setMissing(true)
      }
      const title = displayName
      return h('article', {
        className: 'omd-note omd-paper omd-filecard' + (missing ? ' is-missing' : '') + (live !== null ? ' is-live' : '')
          + (pointed ? ' is-pointed' : '') + (tourTarget ? ' is-tour-target' : ''),
        'data-note-id': note.id,
        'data-kind': 'file',
        'data-tour-target': tourTarget ? 'true' : undefined,
        title: missing ? tt('file.missingHint') : tt('file.openHint'),
        style: { left: frame.x, top: frame.y, width: frame.w, height: frame.h, zIndex: live !== null ? 60 : 1 },
        onDoubleClick: (event) => {
          if (event.target && typeof event.target.closest === 'function' && event.target.closest('button, a')) return
          event.stopPropagation()
          void reveal('open')
        },
      },
        h('div', {
          className: 'omd-notebar omd-filebar',
          onPointerDown: startMove, onPointerMove: moveMove, onPointerUp: endMove, onPointerCancel: endMove,
        },
          h('div', { className: 'omd-grip', 'aria-hidden': true }),
          h('span', { className: 'omd-paper-tag' }, tt('file.tag')),
          h('span', { className: 'omd-paperbar-space' }),
          h('button', {
            type: 'button', className: 'omd-morebtn' + (menuOpen ? ' is-open' : ''),
            title: tt('menu.aria', { title }), 'aria-label': tt('menu.aria', { title }),
            'aria-haspopup': 'menu', 'aria-expanded': menuOpen ? 'true' : 'false',
            onClick: (event) => { event.stopPropagation(); if (typeof onPlay === 'function') onPlay(note, event) },
          }, h(MoreIcon, { size: 15 })),
          h('button', {
            type: 'button', className: 'omd-x', title: tt('paper.delete'), 'aria-label': tt('paper.delete'),
            onClick: () => onDelete(note.id),
          }, h(XIcon, { size: 12 })),
        ),
        missing
          ? h('div', { className: 'omd-file-missing' },
              h('span', { className: 'omd-file-missingtitle' }, tt('file.missing')),
              h('p', { className: 'omd-file-missinghint' }, tt('file.missingHint')),
            )
          : h(React.Fragment, null,
              h('div', { className: 'omd-file-head' },
                h('span', { className: 'omd-file-ext', 'aria-hidden': true }, ext),
                h('div', { className: 'omd-file-id' },
                  h('div', { className: 'omd-file-name', title: displayName }, displayName),
                  h('div', { className: 'omd-file-path', title: path }, path || '—'),
                ),
              ),
              h('div', { className: 'omd-file-body' },
                preview
                  ? h('pre', { className: 'omd-file-preview' }, preview)
                  : h('p', { className: 'omd-file-nopreview' }, tt('file.noPreview')),
              ),
              h('div', { className: 'omd-file-foot' },
                h('span', { className: 'omd-file-meta', title: metaLine }, metaLine),
                h('button', {
                  type: 'button', className: 'omd-file-reveal',
                  onClick: (event) => { event.stopPropagation(); void reveal('reveal') },
                }, tt('file.reveal')),
              ),
            ),
      )
    }

    /** Open stack: every member's headline and gist, scrollable; can untie the stack. */
    function StackSheet({ stack, members, onClose, onUnstack }) {
      const closeRef = useRef(null)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      const title = String(stack.title || '').trim() || tt('stack.defaultTitle')
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onClose() },
      },
        h('div', {
          className: 'omd-dialog omd-stackdialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-stack-sheet-title', onKeyDown: trapDialogTab,
        },
          h('div', { className: 'omd-handoff-dialogtop' },
            h('span', { className: 'omd-paper-tag is-standalone' }, tt('stack.tag')),
            h('button', {
              ref: closeRef, type: 'button', className: 'omd-dialogclose',
              'aria-label': tt('common.close'), title: tt('common.close'), onClick: onClose,
            }, h(XIcon, { size: 13 })),
          ),
          h('h3', { id: 'omd-stack-sheet-title' }, title),
          h('p', { className: 'omd-handoff-sub' }, tt('stack.sheet.sub', { n: members.length })),
          h('div', { className: 'omd-stack-sheetlist' },
            members.length === 0
              ? h('p', { className: 'omd-play-empty' }, tt('stack.sheet.empty'))
              : members.map((member) => h('div', { key: member.id, className: 'omd-stack-sheetrow' },
                  h('span', { className: 'omd-stack-sheetrole' }, paperRoleLabel(member)),
                  h('div', { className: 'omd-stack-sheetsummary' },
                    h('div', { className: 'omd-stack-sheettitle' }, noteTitleClient(member, 60)),
                    paperSummary(member, 110) ? h('div', { className: 'omd-stack-sheetpreview' }, paperSummary(member, 110)) : null,
                  ),
                )),
          ),
          h('div', { className: 'omd-dialog-actions' },
            members.length > 0 ? h('button', {
              type: 'button', className: 'omd-btn omd-btn-ghost',
              onClick: () => { if (typeof onUnstack === 'function') onUnstack(stack.id) },
            }, tt('stack.sheet.untie')) : null,
            h('button', { type: 'button', className: 'omd-btn omd-btn-primary', onClick: onClose }, tt('stack.sheet.close')),
          ),
        ),
      )
    }

    function useEscapeClose(onClose, enabled = true) {
      useEffect(() => {
        if (!enabled) return undefined
        const onKey = (event) => {
          if (event.key !== 'Escape' || event.defaultPrevented) return
          onClose()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose, enabled])
    }

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    /** Value for <input type="datetime-local"> in local time. */
    function dateTimeInputValue(value) {
      const date = value instanceof Date ? value : new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`
    }

    function nextFridayEvening(now = new Date()) {
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0)
      const delta = (5 - target.getDay() + 7) % 7
      target.setDate(target.getDate() + delta)
      if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 7)
      return target
    }

    function tomorrowMorning(now = new Date()) {
      return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0, 0)
    }

    function dialogTop(tagKey, closeRef, onClose) {
      return h('div', { className: 'omd-dialogtop' },
        h('span', { className: 'omd-paper-tag is-standalone' }, tt(tagKey)),
        h('button', {
          ref: closeRef, type: 'button', className: 'omd-dialogclose',
          'aria-label': tt('common.close'), title: tt('common.close'), onClick: onClose,
        }, h(XIcon, { size: 13 })),
      )
    }

    /** Write (or prefill) a clip: a passage plus where it came from. */
    function ClipDialog({ initial = {}, sessionOptions = [], onCancel, onSubmit }) {
      const [quote, setQuote] = useState(String(initial.quote || '').slice(0, 1200))
      const [sourceLabel, setSourceLabel] = useState(String(initial.sourceLabel || '').slice(0, 120))
      const [sessionId, setSessionId] = useState(String(initial.sessionId || ''))
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const quoteRef = useRef(null)
      const closeRef = useRef(null)
      useEscapeClose(onCancel, !busy)
      useEffect(() => { if (quoteRef.current) quoteRef.current.focus() }, [])
      const options = sessionOptions.slice()
      if (sessionId && !options.some((option) => option.id === sessionId)) {
        options.push({ id: sessionId, title: tt('clip.dialog.sessionMissing'), available: false })
      }
      const submit = async (event) => {
        event.preventDefault()
        if (busy) return
        const text = quote.trim()
        if (!text) { setError(tt('clip.dialog.empty')); return }
        const selected = options.find((option) => option.id === sessionId) || null
        setError('')
        setBusy(true)
        const ok = await onSubmit({
          quote: text.slice(0, 1200),
          sourceLabel: (sourceLabel.trim() || (selected ? selected.title : '')).slice(0, 120),
          sourceKind: sessionId ? 'session' : initial.noteId ? 'note' : 'manual',
          sessionId: sessionId || undefined,
          noteId: initial.noteId || undefined,
          url: initial.url || undefined,
        })
        if (!ok) setBusy(false)
      }
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('form', {
          className: 'omd-dialog omd-clipdialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-clip-title', noValidate: true, onSubmit: submit, onKeyDown: trapDialogTab,
        },
          dialogTop('clip.tag', closeRef, onCancel),
          h('h3', { id: 'omd-clip-title' }, tt('clip.dialog.title')),
          h('p', { className: 'omd-dialoghint' }, tt('clip.dialog.hint')),
          h('label', { className: 'omd-field' },
            h('span', { className: 'omd-fieldrow' },
              h('span', null, tt('clip.dialog.quote')),
              h('span', { className: 'omd-fieldcount' }, tt('clip.dialog.count', { n: quote.length })),
            ),
            h('textarea', {
              ref: quoteRef, className: 'omd-input omd-clipinput', value: quote, rows: 6, maxLength: 1200,
              placeholder: tt('clip.dialog.quotePlaceholder'), 'aria-label': tt('clip.dialog.quote'), spellCheck: false,
              onChange: (event) => { setQuote(event.target.value); if (error) setError('') },
            }),
          ),
          h('label', { className: 'omd-field' },
            h('span', null, tt('clip.dialog.source')),
            h('input', {
              value: sourceLabel, maxLength: 120, placeholder: tt('clip.dialog.sourcePlaceholder'),
              'aria-label': tt('clip.dialog.source'), onChange: (event) => setSourceLabel(event.target.value),
            }),
          ),
          options.length > 0 ? h('label', { className: 'omd-field' },
            h('span', null, tt('clip.dialog.session')),
            h('select', {
              className: 'omd-input', value: sessionId, 'aria-label': tt('clip.dialog.session'),
              onChange: (event) => setSessionId(event.target.value),
            },
              h('option', { value: '' }, tt('clip.dialog.sessionNone')),
              options.map((option) => h('option', { key: option.id, value: option.id },
                option.title + (option.available === false ? ' · ' + tt('clip.dialog.sessionMissing') : ''),
              )),
            ),
          ) : null,
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('common.cancel')),
            h('button', { type: 'submit', className: 'omd-btn omd-btn-primary', disabled: busy }, tt('clip.dialog.submit')),
          ),
        ),
      )
    }

    /** Pick a workspace file card; clicking a file posts /file/add through the parent. */
    function FilePickerDialog({ workspaceId, onCancel, onPick }) {
      const [phase, setPhase] = useState('loading')
      const [files, setFiles] = useState([])
      const [error, setError] = useState('')
      const [query, setQuery] = useState('')
      const [reload, setReload] = useState(0)
      const [busyPath, setBusyPath] = useState(null)
      const searchRef = useRef(null)
      const closeRef = useRef(null)
      useEscapeClose(onCancel, busyPath === null)
      useEffect(() => {
        let alive = true
        setPhase('loading')
        setError('')
        api('files?workspaceId=' + encodeURIComponent(workspaceId)).then((data) => {
          if (!alive) return
          setFiles(Array.isArray(data.files) ? data.files : [])
          setPhase('ready')
        }).catch((err) => {
          if (!alive) return
          setError(String((err && err.message) || err))
          setPhase('error')
        })
        return () => { alive = false }
      }, [workspaceId, reload])
      useEffect(() => {
        if (phase === 'ready' && searchRef.current && typeof searchRef.current.focus === 'function') searchRef.current.focus()
      }, [phase])
      const trimmed = query.trim().toLowerCase()
      const shown = files.filter((file) => !trimmed
        || String(file.name || '').toLowerCase().includes(trimmed)
        || String(file.path || '').toLowerCase().includes(trimmed))
      const pick = async (path) => {
        if (busyPath !== null) return
        setBusyPath(path)
        const ok = await onPick(path)
        if (!ok) setBusyPath(null)
      }
      const extOf = (file) => {
        const raw = String(file.ext || String(file.name || '').split('.').pop() || '').replace(/^\./, '')
        return raw.toUpperCase().slice(0, 4) || 'FILE'
      }
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && busyPath === null) onCancel() },
      },
        h('div', {
          className: 'omd-dialog omd-filedialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-files-title', onKeyDown: trapDialogTab,
        },
          dialogTop('file.tag', closeRef, onCancel),
          h('h3', { id: 'omd-files-title' }, tt('file.dialog.title')),
          h('p', { className: 'omd-dialoghint' }, tt('file.dialog.hint')),
          h('div', { className: 'omd-filesearch' },
            h(SearchIcon, { size: 15 }),
            h('input', {
              ref: searchRef, type: 'text', value: query, placeholder: tt('file.dialog.search'),
              'aria-label': tt('file.dialog.searchAria'), autoComplete: 'off', spellCheck: false,
              onChange: (event) => setQuery(event.target.value),
            }),
          ),
          phase === 'loading' ? h('p', { className: 'omd-files-state' }, tt('file.dialog.loading')) : null,
          phase === 'error' ? h('div', { className: 'omd-files-state is-error' },
            h('p', null, tt('file.dialog.error', { message: error })),
            h('button', { type: 'button', className: 'omd-btn omd-btn-ghost omd-btn-small', onClick: () => setReload((value) => value + 1) }, tt('file.dialog.retry')),
          ) : null,
          phase === 'ready' ? h(React.Fragment, null,
            h('div', { className: 'omd-files-count' }, tt('file.dialog.count', { n: shown.length })),
            shown.length === 0
              ? h('p', { className: 'omd-files-state' }, files.length === 0 ? tt('file.dialog.empty') : tt('file.dialog.noMatch'))
              : h('div', { className: 'omd-filelist', role: 'list' },
                  shown.map((file) => h('button', {
                    key: file.path, type: 'button', role: 'listitem',
                    className: 'omd-filerow' + (busyPath === file.path ? ' is-busy' : ''),
                    disabled: busyPath !== null,
                    onClick: () => { void pick(file.path) },
                  },
                    h('span', { className: 'omd-filerow-ext', 'aria-hidden': true }, extOf(file)),
                    h('span', { className: 'omd-filerow-main' },
                      h('span', { className: 'omd-filerow-name' }, file.name || file.path),
                      h('span', { className: 'omd-filerow-path' }, file.path || ''),
                    ),
                    h('span', { className: 'omd-filerow-meta' }, [formatFileSize(file.size), clockLabel(file.mtime)].filter(Boolean).join(' · ')),
                  )),
                ),
          ) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', onClick: onCancel }, tt('common.close')),
          ),
        ),
      )
    }

    /** Build a text or image before/after paper. */
    function CompareDialog({ initial = {}, images = [], onCancel, onSubmit }) {
      const initialMode = initial.mode === 'image' ? 'image' : 'text'
      const firstImageId = initial.beforeImageId || (images[0] ? images[0].id : '')
      const secondImageId = initial.afterImageId
        || ((images.find((image) => image.id !== firstImageId) || {}).id || '')
      const [mode, setMode] = useState(initialMode)
      const [title, setTitle] = useState(String(initial.title || ''))
      const [before, setBefore] = useState(String(initial.before || ''))
      const [after, setAfter] = useState(String(initial.after || ''))
      const [beforeLabel, setBeforeLabel] = useState(String(initial.beforeLabel || ''))
      const [afterLabel, setAfterLabel] = useState(String(initial.afterLabel || ''))
      const [beforeImageId, setBeforeImageId] = useState(firstImageId)
      const [afterImageId, setAfterImageId] = useState(secondImageId)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const closeRef = useRef(null)
      useEscapeClose(onCancel, !busy)
      const tooFewImages = images.length < 2
      const submit = async (event) => {
        event.preventDefault()
        if (busy) return
        const cleanTitle = title.trim() || tt('compare.defaultTitle')
        const labelBefore = beforeLabel.trim() || tt('compare.before')
        const labelAfter = afterLabel.trim() || tt('compare.after')
        let payload = null
        if (mode === 'image') {
          if (tooFewImages) { setError(tt('compare.dialog.needImages')); return }
          if (!beforeImageId || !afterImageId) { setError(tt('compare.dialog.needPick')); return }
          if (beforeImageId === afterImageId) { setError(tt('compare.dialog.sameImage')); return }
          payload = { title: cleanTitle, beforeImageId, afterImageId, beforeLabel: labelBefore, afterLabel: labelAfter }
        } else {
          if (!before.trim() || !after.trim()) { setError(tt('compare.dialog.needText')); return }
          payload = { title: cleanTitle, before: before.trim().slice(0, 4000), after: after.trim().slice(0, 4000), beforeLabel: labelBefore, afterLabel: labelAfter }
        }
        setError('')
        setBusy(true)
        const ok = await onSubmit(payload)
        if (!ok) setBusy(false)
      }
      const tab = (key) => h('button', {
        key, type: 'button', role: 'tab', 'aria-selected': mode === key ? 'true' : 'false',
        className: 'omd-comparetabs-btn' + (mode === key ? ' is-active' : ''),
        onClick: () => { setMode(key); setError('') },
      }, key === 'image' ? tt('compare.dialog.tab.image') : tt('compare.dialog.tab.text'))
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('form', {
          className: 'omd-dialog omd-comparedialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-compare-title', noValidate: true, onSubmit: submit, onKeyDown: trapDialogTab,
        },
          dialogTop('compare.tag', closeRef, onCancel),
          h('h3', { id: 'omd-compare-title' }, tt('compare.dialog.title')),
          h('div', { className: 'omd-comparetabs', role: 'tablist', 'aria-label': tt('compare.dialog.title') }, [tab('text'), tab('image')]),
          h('label', { className: 'omd-field' },
            h('span', null, tt('compare.dialog.titleField')),
            h('input', {
              value: title, maxLength: 80, placeholder: tt('compare.dialog.titlePlaceholder'),
              'aria-label': tt('compare.dialog.titleField'), onChange: (event) => setTitle(event.target.value),
            }),
          ),
          mode === 'text' ? h(React.Fragment, null,
            h('div', { className: 'omd-comparefields' },
              h('label', { className: 'omd-field' },
                h('span', null, tt('compare.dialog.before')),
                h('textarea', {
                  className: 'omd-input', value: before, rows: 4, maxLength: 4000,
                  placeholder: tt('compare.dialog.beforePlaceholder'), 'aria-label': tt('compare.dialog.before'),
                  onChange: (event) => { setBefore(event.target.value); if (error) setError('') },
                }),
              ),
              h('label', { className: 'omd-field' },
                h('span', null, tt('compare.dialog.after')),
                h('textarea', {
                  className: 'omd-input', value: after, rows: 4, maxLength: 4000,
                  placeholder: tt('compare.dialog.afterPlaceholder'), 'aria-label': tt('compare.dialog.after'),
                  onChange: (event) => { setAfter(event.target.value); if (error) setError('') },
                }),
              ),
            ),
            h('p', { className: 'omd-dialoghint' }, tt('compare.dialog.textHint')),
          ) : null,
          mode === 'image' ? h(React.Fragment, null,
            tooFewImages ? h('p', { className: 'omd-callout is-warn' }, tt('compare.dialog.needImages')) : null,
            h('div', { className: 'omd-comparefields' },
              h('label', { className: 'omd-field' },
                h('span', null, tt('compare.dialog.beforeImage')),
                h('select', {
                  className: 'omd-input', value: beforeImageId, disabled: images.length === 0,
                  'aria-label': tt('compare.dialog.beforeImage'),
                  onChange: (event) => { setBeforeImageId(event.target.value); if (error) setError('') },
                },
                  h('option', { value: '' }, tt('compare.dialog.pickImage')),
                  images.map((image) => h('option', { key: image.id, value: image.id }, image.name || image.id)),
                ),
              ),
              h('label', { className: 'omd-field' },
                h('span', null, tt('compare.dialog.afterImage')),
                h('select', {
                  className: 'omd-input', value: afterImageId, disabled: images.length === 0,
                  'aria-label': tt('compare.dialog.afterImage'),
                  onChange: (event) => { setAfterImageId(event.target.value); if (error) setError('') },
                },
                  h('option', { value: '' }, tt('compare.dialog.pickImage')),
                  images.map((image) => h('option', { key: image.id, value: image.id }, image.name || image.id)),
                ),
              ),
            ),
            h('p', { className: 'omd-dialoghint' }, tt('compare.dialog.imageHint')),
          ) : null,
          h('div', { className: 'omd-comparefields omd-comparelabels' },
            h('label', { className: 'omd-field' },
              h('span', null, tt('compare.dialog.beforeLabel')),
              h('input', {
                value: beforeLabel, maxLength: 24, placeholder: tt('compare.dialog.beforeLabelPlaceholder'),
                'aria-label': tt('compare.dialog.beforeLabel'), onChange: (event) => setBeforeLabel(event.target.value),
              }),
            ),
            h('label', { className: 'omd-field' },
              h('span', null, tt('compare.dialog.afterLabel')),
              h('input', {
                value: afterLabel, maxLength: 24, placeholder: tt('compare.dialog.afterLabelPlaceholder'),
                'aria-label': tt('compare.dialog.afterLabel'), onChange: (event) => setAfterLabel(event.target.value),
              }),
            ),
          ),
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('common.cancel')),
            h('button', {
              type: 'submit', className: 'omd-btn omd-btn-primary',
              disabled: busy || (mode === 'image' && tooFewImages),
            }, tt('compare.dialog.submit')),
          ),
        ),
      )
    }

    /** Clip a few free papers into a new stack. */
    function StackDialog({ initialNoteIds = [], papers = [], defaultTitle, onCancel, onSubmit }) {
      const [title, setTitle] = useState(defaultTitle || tt('stack.defaultTitle'))
      const [selected, setSelected] = useState(() => new Set(initialNoteIds.filter((id) => papers.some((paper) => paper.id === id))))
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const closeRef = useRef(null)
      useEscapeClose(onCancel, !busy)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      const toggle = (id) => {
        setSelected((prev) => {
          const next = new Set(prev)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
        if (error) setError('')
      }
      const chosen = papers.filter((paper) => selected.has(paper.id))
      const submit = async (event) => {
        event.preventDefault()
        if (busy) return
        if (chosen.length === 0) { setError(tt('stack.dialog.needOne')); return }
        setError('')
        setBusy(true)
        const ok = await onSubmit({
          title: title.trim().slice(0, 60) || tt('stack.defaultTitle'),
          noteIds: chosen.map((paper) => paper.id),
        })
        if (!ok) setBusy(false)
      }
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('form', {
          className: 'omd-dialog omd-stackdialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-stack-title', noValidate: true, onSubmit: submit, onKeyDown: trapDialogTab,
        },
          dialogTop('stack.tag', closeRef, onCancel),
          h('h3', { id: 'omd-stack-title' }, tt('stack.dialog.title')),
          h('p', { className: 'omd-dialoghint' }, tt('stack.dialog.hint')),
          h('label', { className: 'omd-field' },
            h('span', null, tt('stack.dialog.name')),
            h('input', {
              value: title, maxLength: 60, placeholder: tt('stack.dialog.namePlaceholder'),
              'aria-label': tt('stack.dialog.name'), onChange: (event) => setTitle(event.target.value),
            }),
          ),
          papers.length === 0
            ? h('p', { className: 'omd-callout' }, tt('stack.dialog.empty'))
            : h('div', { className: 'omd-field omd-stackpick' },
                h('span', { className: 'omd-fieldrow' },
                  h('span', null, tt('stack.dialog.pick', { n: chosen.length })),
                ),
                h('div', { className: 'omd-stackpicklist', role: 'group', 'aria-label': tt('stack.dialog.pick', { n: chosen.length }) },
                  papers.map((paper) => {
                    const active = selected.has(paper.id)
                    return h('button', {
                      key: paper.id, type: 'button', role: 'checkbox', 'aria-checked': active ? 'true' : 'false',
                      className: 'omd-stackpickrow' + (active ? ' is-selected' : ''),
                      onClick: () => toggle(paper.id),
                    },
                      h('span', { className: 'omd-checkbox omd-stackpickbox', 'aria-hidden': true }, active ? h(CheckIcon, { size: 11 }) : null),
                      h('span', { className: 'omd-stackpickmain' },
                        h('span', { className: 'omd-stackpicktitle' },
                          h('span', { className: 'omd-stackpickrole' }, paperRoleLabel(paper)),
                          h('span', { className: 'omd-stackpickname' }, noteTitleClient(paper, 46)),
                        ),
                        paperSummary(paper, 80) ? h('span', { className: 'omd-stackpickpreview' }, paperSummary(paper, 80)) : null,
                      ),
                    )
                  }),
                ),
              ),
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('common.cancel')),
            h('button', {
              type: 'submit', className: 'omd-btn omd-btn-primary',
              disabled: busy || chosen.length === 0,
            }, tt('stack.dialog.submit', { n: chosen.length })),
          ),
        ),
      )
    }

    /** Pick a paper and a time for a reminder; also edits or clears an existing one. */
    function ReminderDialog({ initialNoteId = null, papers = [], onCancel, onSubmit, onClear }) {
      const fallbackPaper = papers.find((paper) => paper.id === initialNoteId) || papers[papers.length - 1] || null
      const existingOf = (paper) => (paper && paper.reminder && !paper.reminder.done ? paper.reminder : null)
      const initialExisting = existingOf(fallbackPaper)
      const initialTime = initialExisting && Date.parse(initialExisting.at) > Date.now()
        ? dateTimeInputValue(initialExisting.at)
        : dateTimeInputValue(new Date(Date.now() + 3600000))
      const [targetId, setTargetId] = useState(fallbackPaper ? fallbackPaper.id : '')
      const [atValue, setAtValue] = useState(initialTime)
      const [text, setText] = useState(initialExisting && initialExisting.text ? initialExisting.text : '')
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const closeRef = useRef(null)
      useEscapeClose(onCancel, !busy)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      const target = papers.find((paper) => paper.id === targetId) || null
      const existing = existingOf(target)
      const fixed = Boolean(initialNoteId) && papers.some((paper) => paper.id === initialNoteId)
      const selectTarget = (id) => {
        setTargetId(id)
        setError('')
        const next = papers.find((paper) => paper.id === id) || null
        const reminder = existingOf(next)
        if (reminder && Date.parse(reminder.at) > Date.now()) setAtValue(dateTimeInputValue(reminder.at))
        else setAtValue(dateTimeInputValue(new Date(Date.now() + 3600000)))
        setText(reminder && reminder.text ? reminder.text : '')
      }
      const quick = (value) => {
        setAtValue(dateTimeInputValue(value))
        setError('')
      }
      const submit = async (event) => {
        event.preventDefault()
        if (busy) return
        if (!target) { setError(tt('reminder.dialog.noPaper')); return }
        if (!atValue) { setError(tt('reminder.dialog.needTime')); return }
        const when = new Date(atValue)
        if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) { setError(tt('reminder.dialog.needTime')); return }
        setError('')
        setBusy(true)
        const ok = await onSubmit({
          noteId: target.id,
          at: when.toISOString(),
          text: text.trim().slice(0, 120) || tt('reminder.defaultText'),
        })
        if (!ok) setBusy(false)
      }
      const clear = async () => {
        if (busy || !target || typeof onClear !== 'function') return
        setBusy(true)
        const ok = await onClear(target.id)
        if (ok) onCancel()
        else setBusy(false)
      }
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('form', {
          className: 'omd-dialog omd-reminderdialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-reminder-title', noValidate: true, onSubmit: submit, onKeyDown: trapDialogTab,
        },
          dialogTop('reminder.tag', closeRef, onCancel),
          h('h3', { id: 'omd-reminder-title' }, tt('reminder.dialog.title')),
          h('p', { className: 'omd-dialoghint' }, tt('reminder.dialog.hint')),
          papers.length === 0
            ? h('p', { className: 'omd-callout' }, tt('reminder.dialog.noPaper'))
            : h(React.Fragment, null,
                fixed && target
                  ? h('div', { className: 'omd-reminder-fixed' }, tt('reminder.dialog.fixed', { title: noteTitleClient(target, 40) }))
                  : h('label', { className: 'omd-field' },
                      h('span', null, tt('reminder.dialog.target')),
                      h('select', {
                        className: 'omd-input', value: targetId, 'aria-label': tt('reminder.dialog.target'),
                        onChange: (event) => selectTarget(event.target.value),
                      },
                        papers.map((paper) => h('option', { key: paper.id, value: paper.id },
                          `${paperRoleLabel(paper)} · ${noteTitleClient(paper, 36)}`,
                        )),
                      ),
                    ),
                h('label', { className: 'omd-field' },
                  h('span', null, tt('reminder.dialog.when')),
                  h('input', {
                    type: 'datetime-local', value: atValue, min: dateTimeInputValue(new Date()),
                    'aria-label': tt('reminder.dialog.when'),
                    onChange: (event) => { setAtValue(event.target.value); setError('') },
                  }),
                ),
                h('div', { className: 'omd-reminder-quick' },
                  h('button', { type: 'button', className: 'omd-chipbtn', onClick: () => quick(new Date(Date.now() + 3600000)) }, tt('reminder.dialog.quick1h')),
                  h('button', { type: 'button', className: 'omd-chipbtn', onClick: () => quick(tomorrowMorning()) }, tt('reminder.dialog.quickTomorrow')),
                  h('button', { type: 'button', className: 'omd-chipbtn', onClick: () => quick(nextFridayEvening()) }, tt('reminder.dialog.quickFriday')),
                ),
                h('label', { className: 'omd-field' },
                  h('span', null, tt('reminder.dialog.text')),
                  h('input', {
                    value: text, maxLength: 120, placeholder: tt('reminder.dialog.textPlaceholder'),
                    'aria-label': tt('reminder.dialog.text'),
                    onChange: (event) => setText(event.target.value),
                  }),
                ),
                existing ? h('div', { className: 'omd-existing' },
                  h('span', null, tt('reminder.dialog.existing', { time: reminderTimeLabel(existing.at) })),
                  h('button', { type: 'button', className: 'omd-existing-clear', disabled: busy, onClick: () => { void clear() } }, tt('reminder.dialog.clear')),
                ) : null,
              ),
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('common.cancel')),
            h('button', {
              type: 'submit', className: 'omd-btn omd-btn-primary',
              disabled: busy || papers.length === 0,
            }, tt('reminder.dialog.submit')),
          ),
        ),
      )
    }

    /** Pick a paper's stamp and corner fold in one small dialog. */
    function MarksDialog({ initialNoteId = null, papers = [], onCancel, onSubmit }) {
      const fallbackPaper = papers.find((paper) => paper.id === initialNoteId) || papers[papers.length - 1] || null
      const firstMarks = marksOf(fallbackPaper)
      const [targetId, setTargetId] = useState(fallbackPaper ? fallbackPaper.id : '')
      const [stamp, setStamp] = useState(firstMarks.stamp)
      const [corner, setCorner] = useState(firstMarks.corner)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const closeRef = useRef(null)
      useEscapeClose(onCancel, !busy)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      const target = papers.find((paper) => paper.id === targetId) || null
      const selectTarget = (id) => {
        setTargetId(id)
        setError('')
        const next = marksOf(papers.find((paper) => paper.id === id))
        setStamp(next.stamp)
        setCorner(next.corner)
      }
      const submit = async (event) => {
        event.preventDefault()
        if (busy) return
        if (!target) { setError(tt('marks.dialog.noPaper')); return }
        setError('')
        setBusy(true)
        const ok = await onSubmit(target.id, { stamp: stamp || null, corner: corner || null })
        if (!ok) setBusy(false)
      }
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('form', {
          className: 'omd-dialog omd-marksdialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-marks-title', noValidate: true, onSubmit: submit, onKeyDown: trapDialogTab,
        },
          dialogTop('marks.tag', closeRef, onCancel),
          h('h3', { id: 'omd-marks-title' }, tt('marks.dialog.title')),
          h('p', { className: 'omd-dialoghint' }, tt('marks.dialog.hint')),
          papers.length === 0
            ? h('p', { className: 'omd-callout' }, tt('marks.dialog.noPaper'))
            : h(React.Fragment, null,
                papers.length > 1 ? h('label', { className: 'omd-field' },
                  h('span', null, tt('marks.dialog.target')),
                  h('select', {
                    className: 'omd-input', value: targetId, 'aria-label': tt('marks.dialog.target'),
                    onChange: (event) => selectTarget(event.target.value),
                  },
                    papers.map((paper) => h('option', { key: paper.id, value: paper.id },
                      `${paperRoleLabel(paper)} · ${noteTitleClient(paper, 36)}`,
                    )),
                  ),
                ) : target ? h('div', { className: 'omd-reminder-fixed' }, `《${noteTitleClient(target, 40)}》`) : null,
                h('div', { className: 'omd-field' },
                  h('span', null, tt('marks.dialog.stamp')),
                  h('div', { className: 'omd-marksgrid', role: 'group', 'aria-label': tt('marks.dialog.stamp') },
                    [null, ...STAMP_IDS].map((id) => h('button', {
                      key: id || 'none', type: 'button', 'aria-pressed': stamp === id ? 'true' : 'false',
                      className: 'omd-markbtn' + (id ? ' is-stamp is-' + id : ' is-none') + (stamp === id ? ' is-selected' : ''),
                      onClick: () => setStamp(id),
                    }, id ? tt('marks.stamp.' + id) : tt('marks.dialog.none'))),
                  ),
                ),
                h('div', { className: 'omd-field' },
                  h('span', null, tt('marks.dialog.corner')),
                  h('div', { className: 'omd-marksgrid', role: 'group', 'aria-label': tt('marks.dialog.corner') },
                    [null, ...CORNER_IDS].map((id) => h('button', {
                      key: id || 'none', type: 'button', 'aria-pressed': corner === id ? 'true' : 'false',
                      className: 'omd-markbtn' + (id ? ' is-corner is-' + id : ' is-none') + (corner === id ? ' is-selected' : ''),
                      onClick: () => setCorner(id),
                    }, id ? tt('marks.corner.' + id) : tt('marks.dialog.noneCorner'))),
                  ),
                ),
              ),
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('common.cancel')),
            h('button', {
              type: 'submit', className: 'omd-btn omd-btn-primary',
              disabled: busy || papers.length === 0,
            }, tt('marks.dialog.submit')),
          ),
        ),
      )
    }

    /** Resurface one tucked-away paper / memory, or draw a random paper from the desk. */
    function ResurfaceDialog({ archivedNotes = [], memories = [], canvasNotes = [], onCancel, onRestore, onReveal }) {
      const oldItems = [
        ...archivedNotes.map((note) => ({
          key: 'n:' + note.id,
          kind: 'note',
          note,
          tag: tt('resurface.noteTag'),
          title: noteTitleClient(note, 70),
          summary: paperSummary(note, 200) || tt('resurface.summaryEmpty'),
          dateLabel: tt('resurface.noteDate', { date: memoryDateLabel(note.archivedAt || note.updatedAt || note.createdAt) || tt('resurface.dateUnknown') }),
        })),
        ...memories.map((entry) => {
          const card = memoryCard(entry)
          return {
            key: 'm:' + entry.id,
            kind: 'memory',
            entry,
            tag: tt('resurface.memoryTag'),
            title: card.title || truncateText(card.body || card.raw, 24) || tt('resurface.summaryEmpty'),
            summary: truncateText(card.body || card.raw, 200) || tt('resurface.summaryEmpty'),
            dateLabel: tt('resurface.memoryDate', { date: memoryDateLabel(entry.updatedAt || entry.createdAt) || tt('resurface.dateUnknown') }),
          }
        }),
      ]
      const drawItems = canvasNotes
        .filter((note) => !['zone', 'stack'].includes(objectKind(note)))
        .map((note) => ({
          key: 'd:' + note.id,
          kind: 'paper',
          note,
          tag: paperRoleLabel(note),
          title: noteTitleClient(note, 70),
          summary: paperSummary(note, 200) || tt('resurface.summaryEmpty'),
          dateLabel: '',
        }))
      const pickIndex = (length) => (length > 0 ? Math.floor(Math.random() * length) : 0)
      const [tab, setTab] = useState('old')
      const [oldIndex, setOldIndex] = useState(() => pickIndex(oldItems.length))
      const [drawIndex, setDrawIndex] = useState(() => pickIndex(drawItems.length))
      const [busy, setBusy] = useState(false)
      const closeRef = useRef(null)
      useEscapeClose(onCancel, !busy)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      const list = tab === 'old' ? oldItems : drawItems
      const rawIndex = tab === 'old' ? oldIndex : drawIndex
      const index = list.length === 0 ? -1 : Math.min(Math.max(rawIndex, 0), list.length - 1)
      const item = index >= 0 ? list[index] : null
      const another = () => {
        if (list.length < 2) return
        let next = index
        while (next === index) next = Math.floor(Math.random() * list.length)
        if (tab === 'old') setOldIndex(next)
        else setDrawIndex(next)
      }
      const restore = async () => {
        if (!item || item.kind !== 'note' || busy || typeof onRestore !== 'function') return
        setBusy(true)
        const ok = await onRestore(item.note.id)
        if (!ok) setBusy(false)
      }
      const reveal = () => {
        if (!item || item.kind !== 'paper' || typeof onReveal !== 'function') return
        onReveal(item.note.id)
      }
      const tabButton = (key) => h('button', {
        key, type: 'button', role: 'tab', 'aria-selected': tab === key ? 'true' : 'false',
        className: 'omd-resurface-tab' + (tab === key ? ' is-active' : ''),
        onClick: () => { setTab(key); setBusy(false) },
      }, tt(key === 'old' ? 'resurface.tab.old' : 'resurface.tab.draw'))
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('div', {
          className: 'omd-dialog omd-resurfacedialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-resurface-title', onKeyDown: trapDialogTab,
        },
          dialogTop('resurface.tag', closeRef, onCancel),
          h('h3', { id: 'omd-resurface-title' }, tt('resurface.title')),
          h('div', { className: 'omd-resurface-tabs', role: 'tablist', 'aria-label': tt('resurface.title') },
            tabButton('old'), tabButton('draw'),
          ),
          h('p', { className: 'omd-dialoghint' }, tab === 'old' ? tt('resurface.hint.old') : tt('resurface.hint.draw')),
          !item
            ? h('p', { className: 'omd-callout' }, tab === 'old' ? tt('resurface.oldEmpty') : tt('resurface.drawEmpty'))
            : h('div', { className: 'omd-resurface-card' + (tab === 'old' ? '' : ' is-draw'), role: 'tabpanel' },
                h('div', { className: 'omd-resurface-tagrow' },
                  h('span', { className: 'omd-paper-tag' }, item.tag),
                  item.dateLabel ? h('span', { className: 'omd-resurface-date' }, item.dateLabel) : null,
                ),
                h('h4', { className: 'omd-resurface-title' }, item.title),
                h('p', { className: 'omd-resurface-summary' }, item.summary),
                list.length > 1 ? h('p', { className: 'omd-resurface-more' }, tt('resurface.moreLeft', { n: list.length - 1 })) : null,
              ),
          h('div', { className: 'omd-dialog-actions omd-resurface-actions' },
            h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('resurface.close')),
            h('button', {
              type: 'button', className: 'omd-btn omd-btn-ghost', disabled: busy || list.length < 2,
              onClick: another,
            }, tab === 'old' ? tt('resurface.another') : tt('resurface.redraw')),
            tab === 'old'
              ? (item && item.kind === 'note' ? h('button', {
                  type: 'button', className: 'omd-btn omd-btn-primary', disabled: busy, onClick: () => { void restore() },
                }, tt('resurface.restore')) : null)
              : (item ? h('button', {
                  type: 'button', className: 'omd-btn omd-btn-primary', disabled: busy, onClick: reveal,
                }, tt('resurface.pick')) : null),
          ),
        ),
      )
    }

    const SKETCH_W = 640
    const SKETCH_H = 420
    const SKETCH_COLORS = [
      { id: 'ink', value: '#1f5f90' },
      { id: 'graphite', value: '#37485a' },
      { id: 'amber', value: '#a8681e' },
    ]
    const SKETCH_SIZES = [
      { id: 'thin', value: 2 },
      { id: 'medium', value: 3.4 },
      { id: 'thick', value: 6 },
    ]

    function paintSketchLine(ctx, from, to, stroke) {
      ctx.save()
      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
      ctx.restore()
    }

    function paintSketchStroke(ctx, stroke) {
      if (!stroke || !Array.isArray(stroke.points) || stroke.points.length === 0) return
      ctx.save()
      ctx.strokeStyle = stroke.color
      ctx.fillStyle = stroke.color
      ctx.lineWidth = stroke.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const points = stroke.points
      if (points.length === 1) {
        ctx.beginPath()
        ctx.arc(points[0].x, points[0].y, Math.max(0.6, stroke.size / 2), 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.beginPath()
        ctx.moveTo(points[0].x, points[0].y)
        for (let index = 1; index < points.length - 1; index += 1) {
          const midX = (points[index].x + points[index + 1].x) / 2
          const midY = (points[index].y + points[index + 1].y) / 2
          ctx.quadraticCurveTo(points[index].x, points[index].y, midX, midY)
        }
        const last = points[points.length - 1]
        ctx.lineTo(last.x, last.y)
        ctx.stroke()
      }
      ctx.restore()
    }

    /** A small sketchbook: draw on a paper canvas, then save it as an image on the desk. */
    function SketchPad({ onCancel, onSave }) {
      const canvasRef = useRef(null)
      const drawingRef = useRef(null)
      const strokesRef = useRef([])
      const [strokes, setStrokes] = useState([])
      const [color, setColor] = useState('ink')
      const [size, setSize] = useState('medium')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const closeRef = useRef(null)
      const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)
      useEscapeClose(onCancel, !busy)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const pixelW = Math.round(SKETCH_W * dpr)
        const pixelH = Math.round(SKETCH_H * dpr)
        if (canvas.width !== pixelW) canvas.width = pixelW
        if (canvas.height !== pixelH) canvas.height = pixelH
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, SKETCH_W, SKETCH_H)
        ctx.fillStyle = '#fffdf9'
        ctx.fillRect(0, 0, SKETCH_W, SKETCH_H)
        ctx.fillStyle = 'rgba(66, 94, 122, .12)'
        for (let x = 20; x < SKETCH_W; x += 20) {
          for (let y = 20; y < SKETCH_H; y += 20) {
            ctx.beginPath()
            ctx.arc(x, y, 0.8, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        for (const stroke of strokesRef.current) paintSketchStroke(ctx, stroke)
      }, [strokes, dpr])

      const pointFromEvent = (event) => {
        const canvas = canvasRef.current
        if (!canvas) return { x: 0, y: 0 }
        const rect = canvas.getBoundingClientRect()
        if (!rect.width || !rect.height) return { x: 0, y: 0 }
        return {
          x: clamp(((event.clientX - rect.left) / rect.width) * SKETCH_W, 0, SKETCH_W),
          y: clamp(((event.clientY - rect.top) / rect.height) * SKETCH_H, 0, SKETCH_H),
        }
      }
      const startDraw = (event) => {
        if (event.button !== 0 || busy) return
        event.preventDefault()
        const point = pointFromEvent(event)
        const spec = SKETCH_COLORS.find((entry) => entry.id === color) || SKETCH_COLORS[0]
        const width = (SKETCH_SIZES.find((entry) => entry.id === size) || SKETCH_SIZES[1]).value
        const stroke = { color: spec.value, size: width, points: [point] }
        drawingRef.current = stroke
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        const ctx = canvasRef.current && canvasRef.current.getContext('2d')
        if (ctx) {
          ctx.save()
          ctx.fillStyle = spec.value
          ctx.beginPath()
          ctx.arc(point.x, point.y, Math.max(0.7, width / 2), 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      }
      const moveDraw = (event) => {
        const stroke = drawingRef.current
        if (!stroke) return
        event.preventDefault()
        const point = pointFromEvent(event)
        const last = stroke.points[stroke.points.length - 1]
        if (Math.hypot(point.x - last.x, point.y - last.y) < 0.5) return
        stroke.points.push(point)
        const ctx = canvasRef.current && canvasRef.current.getContext('2d')
        if (ctx) paintSketchLine(ctx, last, point, stroke)
      }
      const endDraw = (event) => {
        const stroke = drawingRef.current
        if (!stroke) return
        drawingRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
        strokesRef.current = [...strokesRef.current, stroke]
        setStrokes(strokesRef.current)
      }
      const undo = () => {
        if (drawingRef.current || strokesRef.current.length === 0) return
        strokesRef.current = strokesRef.current.slice(0, -1)
        setStrokes(strokesRef.current)
      }
      const clear = () => {
        if (drawingRef.current || strokesRef.current.length === 0) return
        strokesRef.current = []
        setStrokes(strokesRef.current)
      }
      const save = async () => {
        if (busy || strokesRef.current.length === 0) return
        const canvas = canvasRef.current
        if (!canvas) return
        setBusy(true)
        setError('')
        try {
          const dataUrl = canvas.toDataURL('image/png')
          const now = new Date()
          const name = tt('sketch.name', { time: `${pad2(now.getHours())}:${pad2(now.getMinutes())}` })
          const ok = await onSave({ dataUrl, width: canvas.width, height: canvas.height, name })
          if (!ok) setBusy(false)
        } catch (err) {
          setError(tt('sketch.failed', { message: String((err && err.message) || err) }))
          setBusy(false)
        }
      }
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
        h('div', {
          className: 'omd-dialog omd-sketchdialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-sketch-title', onKeyDown: trapDialogTab,
        },
          dialogTop('sketch.tag', closeRef, onCancel),
          h('h3', { id: 'omd-sketch-title' }, tt('sketch.title')),
          h('p', { className: 'omd-dialoghint' }, tt('sketch.hint')),
          h('div', { className: 'omd-sketchtools' },
            h('div', { className: 'omd-sketchgroup', role: 'group', 'aria-label': tt('sketch.color') },
              SKETCH_COLORS.map((entry) => h('button', {
                key: entry.id, type: 'button', className: 'omd-sketchcolor is-' + entry.id + (color === entry.id ? ' is-active' : ''),
                'aria-label': tt('sketch.color.' + entry.id), 'aria-pressed': color === entry.id ? 'true' : 'false',
                title: tt('sketch.color.' + entry.id), onClick: () => setColor(entry.id),
              }, h('span', { className: 'omd-sketchswatch', 'aria-hidden': true }), h('span', { className: 'omd-sketchlabel' }, tt('sketch.color.' + entry.id)))),
            ),
            h('div', { className: 'omd-sketchgroup', role: 'group', 'aria-label': tt('sketch.size') },
              SKETCH_SIZES.map((entry) => h('button', {
                key: entry.id, type: 'button', className: 'omd-sketchsize is-' + entry.id + (size === entry.id ? ' is-active' : ''),
                'aria-label': tt('sketch.size.' + entry.id), 'aria-pressed': size === entry.id ? 'true' : 'false',
                title: tt('sketch.size.' + entry.id), onClick: () => setSize(entry.id),
              }, h('span', { className: 'omd-sketchdot', 'aria-hidden': true, style: { width: 4 + entry.value * 1.6, height: 4 + entry.value * 1.6 } }), h('span', { className: 'omd-sketchlabel' }, tt('sketch.size.' + entry.id)))),
            ),
          ),
          h('div', { className: 'omd-sketchpaper' },
            h('canvas', {
              ref: canvasRef, className: 'omd-sketchcanvas', width: SKETCH_W, height: SKETCH_H,
              role: 'img', 'aria-label': tt('sketch.paperAria'),
              onPointerDown: startDraw, onPointerMove: moveDraw, onPointerUp: endDraw, onPointerCancel: endDraw,
            }),
          ),
          strokes.length === 0 ? h('p', { className: 'omd-sketch-empty' }, tt('sketch.empty')) : null,
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-sketchfoot' },
            h('div', { className: 'omd-sketchfoottools' },
              h('button', { type: 'button', className: 'omd-btn omd-btn-ghost omd-btn-small', disabled: busy || strokes.length === 0, onClick: undo }, tt('sketch.undo')),
              h('button', { type: 'button', className: 'omd-btn omd-btn-ghost omd-btn-small', disabled: busy || strokes.length === 0, onClick: clear }, tt('sketch.clear')),
            ),
            h('div', { className: 'omd-dialog-actions omd-sketchactions' },
              h('button', { type: 'button', className: 'omd-btn', disabled: busy, onClick: onCancel }, tt('common.cancel')),
              h('button', { type: 'button', className: 'omd-btn omd-btn-primary', disabled: busy || strokes.length === 0, onClick: () => { void save() } }, busy ? tt('sketch.saving') : tt('sketch.save')),
            ),
          ),
        ),
      )
    }

    /** Guided walk through up to six papers, dimming everything else on the scene. */
    function TourOverlay({ steps = [], index = 0, onIndex, onClose, sessionTitleFor }) {
      const safeIndex = Math.min(Math.max(index, 0), Math.max(0, steps.length - 1))
      const note = steps[safeIndex] || null
      useEffect(() => {
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            onClose()
            return
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            if (safeIndex < steps.length - 1) onIndex(safeIndex + 1)
            else onClose()
            return
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            if (safeIndex > 0) onIndex(safeIndex - 1)
          }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [safeIndex, steps.length, onIndex, onClose])
      if (!note) return null
      const kind = objectKind(note)
      const role = clientNoteRole(note)
      const summary = paperSummary(note, 180) || tt('tour.summaryEmpty')
      let meta = ''
      if (role === 'live') meta = tt('tour.meta.live', { time: clockLabel(note.live && note.live.updatedAt) || '—' })
      else if (role === 'receipt') {
        const receipt = note.receipt && typeof note.receipt === 'object' ? note.receipt : {}
        const status = receipt.status === 'chosen' ? tt('receipt.seal.chosen')
          : receipt.status === 'accepted' ? tt('receipt.seal.accepted')
            : receipt.status === 'rework' ? tt('receipt.seal.rework')
              : tt('receipt.open.' + (receipt.kind === 'acceptance' ? 'acceptance' : 'decision'))
        meta = tt('tour.meta.receipt', { status })
      } else if (role === 'clip') {
        const source = clipSourceOf(note, sessionTitleFor)
        meta = source.label ? tt('tour.meta.clip', { source: source.label }) : ''
      } else if (role === 'compare') {
        meta = tt('tour.meta.compare', { mode: compareModeOf(note) === 'image' ? tt('tour.meta.compareImage') : tt('tour.meta.compareText') })
      } else if (kind === 'file') {
        meta = tt('tour.meta.file', { path: note.path || note.name || '' })
      }
      return h('div', {
        className: 'omd-ui omd-tour', role: 'dialog',
        'aria-label': tt('tour.cardAria', { index: safeIndex + 1, total: steps.length }),
      },
        h('div', { className: 'omd-tour-panel' },
          h('div', { className: 'omd-tour-top' },
            h('span', { className: 'omd-tour-step' }, tt('tour.step', { index: safeIndex + 1, total: steps.length })),
            h('span', { className: 'omd-tour-role' }, paperRoleLabel(note)),
            h('button', {
              type: 'button', className: 'omd-tour-close',
              'aria-label': tt('tour.close'), title: tt('tour.close'), onClick: onClose,
            }, h(XIcon, { size: 12 })),
          ),
          h('div', { className: 'omd-tour-dots', 'aria-hidden': true },
            steps.map((step, stepIndex) => h('span', {
              key: step.id, className: 'omd-tour-dot' + (stepIndex === safeIndex ? ' is-active' : '') + (stepIndex < safeIndex ? ' is-past' : ''),
            })),
          ),
          h('h3', { className: 'omd-tour-title' }, noteTitleClient(note, 80)),
          h('p', { className: 'omd-tour-summary' }, summary),
          meta ? h('p', { className: 'omd-tour-meta' }, meta) : null,
          h('div', { className: 'omd-tour-actions' },
            h('button', {
              type: 'button', className: 'omd-btn omd-btn-ghost omd-tour-btn', disabled: safeIndex === 0,
              onClick: () => { if (safeIndex > 0) onIndex(safeIndex - 1) },
            }, tt('tour.prev')),
            h('button', {
              type: 'button', className: 'omd-btn omd-btn-primary omd-tour-btn',
              onClick: () => { if (safeIndex < steps.length - 1) onIndex(safeIndex + 1); else onClose() },
            }, safeIndex < steps.length - 1 ? tt('tour.next') : tt('tour.done')),
          ),
          h('p', { className: 'omd-tour-hint' }, tt('tour.hint')),
        ),
      )
    }

    function fitCanvasText(ctx, text, maxWidth) {
      const value = String(text == null ? '' : text).replace(/\s+/g, ' ').trim()
      if (!value) return ''
      if (ctx.measureText(value).width <= maxWidth) return value
      let low = 1
      let high = value.length
      while (low < high) {
        const mid = Math.ceil((low + high) / 2)
        if (ctx.measureText(value.slice(0, mid) + '…').width <= maxWidth) low = mid
        else high = mid - 1
      }
      return value.slice(0, low).trimEnd() + '…'
    }

    /** Draws a 1024×640 postcard from the desk's recent papers; downloadable as PNG. */
    function PostcardDialog({ workspaceName = '', notes = [], memoryCount = 0, onClose }) {
      const canvasRef = useRef(null)
      const closeRef = useRef(null)
      const [dataUrl, setDataUrl] = useState('')
      const [error, setError] = useState('')
      useEscapeClose(onClose)
      useEffect(() => {
        if (closeRef.current && typeof closeRef.current.focus === 'function') closeRef.current.focus()
      }, [])
      const heading = tt('postcard.heading')
      const tagline = tt('postcard.tagline')
      const paperCount = notes.filter((note) => !['zone', 'stack'].includes(objectKind(note))).length
      const footer = tt('postcard.footer', { n: paperCount, m: memoryCount })
      const brand = tt('postcard.brand')
      const emptyText = tt('postcard.empty')
      const dateText = tt('postcard.date', { year: new Date().getFullYear(), month: new Date().getMonth() + 1, day: new Date().getDate() })
      const displayName = String(workspaceName || '').trim() || tt('workspace.untitled')
      const entries = notes
        .filter((note) => !['zone', 'stack'].includes(objectKind(note)))
        .filter((note) => noteTitleClient(note) !== '未命名')
        .slice(-3)
        .reverse()
      const entriesKey = entries.map((note) => note.id + ':' + noteTitleClient(note)).join('|')
      useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        let ctx = null
        try { ctx = canvas.getContext('2d') } catch {}
        if (!ctx) { setError(tt('postcard.failed', { message: 'canvas unavailable' })); return }
        const W = 1024
        const H = 640
        canvas.width = W
        canvas.height = H
        const font = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif'
        try {
          const gradient = ctx.createLinearGradient(0, 0, W, H)
          gradient.addColorStop(0, '#fcfdff')
          gradient.addColorStop(0.55, '#f2f9ff')
          gradient.addColorStop(1, '#e4f2ff')
          ctx.fillStyle = gradient
          ctx.fillRect(0, 0, W, H)
          // Soft cloud washes and one quiet arc; no glow.
          ctx.save()
          ctx.fillStyle = 'rgba(255, 255, 255, .62)'
          ctx.beginPath()
          ctx.ellipse(840, 150, 250, 170, -0.2, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = 'rgba(255, 255, 255, .4)'
          ctx.beginPath()
          ctx.ellipse(140, 590, 230, 120, 0.1, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = 'rgba(33, 118, 183, .12)'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(858, 130, 150, 0, Math.PI * 2)
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(858, 130, 198, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(33, 118, 183, .07)'
          ctx.stroke()
          ctx.restore()
          // Hairline frame
          ctx.strokeStyle = 'rgba(33, 118, 183, .16)'
          ctx.lineWidth = 1.5
          ctx.strokeRect(30, 30, W - 60, H - 60)
          // Brand mark: one small four-point spark
          ctx.save()
          ctx.fillStyle = '#2176b7'
          ctx.translate(78, 80)
          ctx.beginPath()
          ctx.moveTo(0, -12)
          ctx.quadraticCurveTo(2.4, -2.4, 12, 0)
          ctx.quadraticCurveTo(2.4, 2.4, 0, 12)
          ctx.quadraticCurveTo(-2.4, 2.4, -12, 0)
          ctx.quadraticCurveTo(-2.4, -2.4, 0, -12)
          ctx.fill()
          ctx.restore()
          ctx.textBaseline = 'alphabetic'
          ctx.fillStyle = '#274b68'
          ctx.font = `600 18px ${font}`
          ctx.fillText(brand, 102, 86)
          ctx.fillStyle = '#536f87'
          ctx.font = `500 15.5px ${font}`
          ctx.fillText(`《${displayName}》`, 72, 116)
          ctx.textAlign = 'right'
          ctx.fillStyle = '#5f7c95'
          ctx.font = `500 14.5px ${font}`
          ctx.fillText(dateText, W - 72, 86)
          ctx.textAlign = 'left'
          // Heading
          ctx.fillStyle = '#1c3a52'
          ctx.font = `700 44px ${font}`
          ctx.fillText(heading, 72, 204)
          ctx.fillStyle = '#5f7c95'
          ctx.font = `500 14.5px ${font}`
          ctx.fillText(tagline, 72, 236)
          // Rule
          ctx.strokeStyle = 'rgba(33, 118, 183, .18)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(72, 260)
          ctx.lineTo(W - 72, 260)
          ctx.stroke()
          if (entries.length === 0) {
            ctx.fillStyle = '#536f87'
            ctx.font = `500 20px ${font}`
            ctx.fillText(emptyText, 72, 344)
          } else {
            let y = 318
            entries.forEach((note, index) => {
              const roleLabel = paperRoleLabel(note)
              ctx.fillStyle = '#2176b7'
              ctx.font = `650 15px ${font}`
              ctx.fillText('0' + (index + 1), 72, y)
              ctx.font = `600 12px ${font}`
              const chipW = Math.ceil(ctx.measureText(roleLabel).width) + 22
              ctx.fillStyle = 'rgba(33, 118, 183, .09)'
              ctx.beginPath()
              if (typeof ctx.roundRect === 'function') ctx.roundRect(108, y - 16, chipW, 22, 11)
              else ctx.rect(108, y - 16, chipW, 22)
              ctx.fill()
              ctx.fillStyle = '#1d5b8a'
              ctx.fillText(roleLabel, 119, y)
              const titleX = 108 + chipW + 14
              ctx.fillStyle = '#1f3d56'
              ctx.font = `650 24px ${font}`
              const title = fitCanvasText(ctx, noteTitleClient(note, 80), W - 72 - titleX)
              ctx.fillText(title, titleX, y + 1)
              const summaryText = paperSummary(note, 80)
              if (summaryText) {
                ctx.fillStyle = '#536f87'
                ctx.font = `500 15px ${font}`
                const summary = fitCanvasText(ctx, summaryText, W - 72 - 124)
                ctx.fillText(summary, 124, y + 31)
              }
              y += 92
            })
          }
          // Footer rule + line
          ctx.strokeStyle = 'rgba(33, 118, 183, .14)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(72, 566)
          ctx.lineTo(W - 72, 566)
          ctx.stroke()
          ctx.fillStyle = '#5a7790'
          ctx.font = `500 13.5px ${font}`
          ctx.fillText(footer, 72, 596)
          ctx.save()
          ctx.fillStyle = 'rgba(33, 118, 183, .34)'
          for (let dot = 0; dot < 4; dot += 1) {
            ctx.beginPath()
            ctx.arc(W - 78 - dot * 16, 592, dot === 0 ? 3 : 2, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
          setDataUrl(canvas.toDataURL('image/png'))
          setError('')
        } catch (err) {
          setError(tt('postcard.failed', { message: String((err && err.message) || err) }))
        }
      }, [workspaceName, entriesKey, memoryCount, heading, tagline, footer, brand, emptyText, dateText, notes.length])
      const safeName = String(workspaceName || '').trim().replace(/[\\/:*?"<>|]/g, '-') || tt('workspace.untitled')
      const filename = tt('postcard.filename', { name: safeName })
      return h('div', {
        className: 'omd-ui omd-shade',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onClose() },
      },
        h('div', {
          className: 'omd-dialog omd-postcarddialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'omd-postcard-title', onKeyDown: trapDialogTab,
        },
          dialogTop('postcard.tag', closeRef, onClose),
          h('h3', { id: 'omd-postcard-title' }, tt('postcard.title')),
          h('p', { className: 'omd-dialoghint' }, tt('postcard.hint')),
          h('div', { className: 'omd-postcard-frame' },
            dataUrl
              ? h('img', { className: 'omd-postcard-img', src: dataUrl, alt: tt('postcard.previewAria'), draggable: false })
              : h('div', { className: 'omd-postcard-wait' }, error || '…'),
          ),
          error ? h('p', { className: 'omd-field-error', role: 'alert' }, error) : null,
          h('div', { className: 'omd-dialog-actions' },
            h('button', { type: 'button', className: 'omd-btn', onClick: onClose }, tt('common.close')),
            dataUrl
              ? h('a', {
                  className: 'omd-btn omd-btn-primary omd-postcard-download',
                  href: dataUrl, download: filename,
                }, tt('postcard.download'))
              : h('button', { type: 'button', className: 'omd-btn omd-btn-primary', disabled: true }, tt('postcard.download')),
          ),
          h('canvas', { ref: canvasRef, width: 1024, height: 640, className: 'omd-postcard-canvas', 'aria-hidden': true }),
        ),
      )
    }

    function DeskBoard(props) {
      const { renderSlot, SessionProvider, sessions, openWorkspace, workspaces } = props
      const archiveNativeSession = props.archiveSession
      const markSessionRead = props.markSessionRead
      const contextMode = props.mode === 'context'
      const contextWorkspaceId = contextMode && typeof props.workspaceId === 'string' ? props.workspaceId : null
      const contextSessionId = contextMode && typeof props.sessionId === 'string' ? props.sessionId : null
      const useSessionsHook = props.useSessions
      const useSessionStatusHook = props.useSessionStatus
      useLocaleRevision()
      const sessionList = useSessionsHook ? useSessionsHook((state) => state) : null
      const sessionStatuses = useSessionStatusHook ? useSessionStatusHook((state) => state) : null

      const [storedInit] = useState(readStoredWindows)
      const [data, setData] = useState(null)
      const [loadError, setLoadError] = useState(null)
      const [windows, setWindows] = useState(() => storedInit ?? [])
      const [windowsHydrated, setWindowsHydrated] = useState(false)
      const [activeWindowId, setActiveWindowId] = useState(null)
      const [viewAwake, setViewAwake] = useState(false)
      const [runningBySession, setRunningBySession] = useState({})
      const [trayOpen, setTrayOpen] = useState(false)
      const [assistantPref, setAssistantPref] = useState(() => readAssistantPref())
      const [rootW, setRootW] = useState(0)
      const [handoffOpenId, setHandoffOpenId] = useState(null)
      const [retryingTaskId, setRetryingTaskId] = useState(null)
      const [restoringArchiveId, setRestoringArchiveId] = useState(null)
      const [handoffBusyId, setHandoffBusyId] = useState(null)
      const [resumingHandoffId, setResumingHandoffId] = useState(null)
      const [modal, setModal] = useState(null)
      const [iconPicker, setIconPicker] = useState(null)
      const [workspaceMenu, setWorkspaceMenu] = useState(null)
      const [toast, setToast] = useState(null)
      const [archiveConfirm, setArchiveConfirm] = useState(null)
      const [archivingSessionId, setArchivingSessionId] = useState(null)
      const [memoryQuery, setMemoryQuery] = useState('')
      const [showAllMemory, setShowAllMemory] = useState(false)
      const [showAllRemembered, setShowAllRemembered] = useState(false)
      const [focusNoteId, setFocusNoteId] = useState(null)
      const [box, setBox] = useState({ w: 1120, h: 760 })
      const [dockHeight, setDockHeight] = useState(0)
      const [viewByDesk, setViewByDesk] = useState(readStoredViews)
      const [panning, setPanning] = useState(false)
      const [, setWorkspaceRevision] = useState(0)
      const [playSheetOpen, setPlaySheetOpen] = useState(false)
      const [playModal, setPlayModal] = useState(null)
      const [paperMenuId, setPaperMenuId] = useState(null)
      const [stackOpenId, setStackOpenId] = useState(null)
      const [stackRenameId, setStackRenameId] = useState(null)
      const [tour, setTour] = useState(null)
      const [highlight, setHighlight] = useState(null)
      const [selectionClip, setSelectionClip] = useState(null)
      const [dueTick, setDueTick] = useState(() => Date.now())
      const [deskMenu, setDeskMenu] = useState(null)

      const stageRef = useRef(null)
      const dockRef = useRef(null)
      const iconTriggerRef = useRef(null)
      const menuTriggerRef = useRef(null)
      const imageInputRef = useRef(null)
      const stateTextRef = useRef('')
      const toastTimerRef = useRef(0)
      const boxRef = useRef({ w: 1120, h: 760 })
      const zCounterRef = useRef(0)
      const winResizeRef = useRef(null)
      const viewRef = useRef(null)
      const panRef = useRef(null)
      const lastCanvasPointRef = useRef(null)
      const suppressClickUntilRef = useRef(0)
      const rootRef = useRef(null)
      const knownDeskRef = useRef(new Map())
      const trayScrollRef = useRef(null)
      const memorySearchRef = useRef(null)
      const deskLatestRef = useRef(null)
      const assistantInitRef = useRef(false)

      const notify = useCallback((message, action) => {
        setToast(action ? { message, action } : message)
        window.clearTimeout(toastTimerRef.current)
        // An actionable toast stays until it is handled, replaced or closed.
        // A 3.4s timeout would make its action unreachable for keyboard and
        // screen-reader users (and for anyone who looks away for a moment).
        if (!action) toastTimerRef.current = window.setTimeout(() => setToast(null), 3400)
      }, [])

      const closeIconPicker = useCallback((restoreFocus = false) => {
        setIconPicker(null)
        if (!restoreFocus) return
        window.requestAnimationFrame(() => {
          const trigger = iconTriggerRef.current
          if (trigger && typeof trigger.focus === 'function') trigger.focus()
        })
      }, [])

      const closeWorkspaceMenu = useCallback((restoreFocus = false) => {
        setWorkspaceMenu(null)
        if (!restoreFocus) return
        window.requestAnimationFrame(() => {
          const trigger = menuTriggerRef.current
          if (trigger && trigger.isConnected && typeof trigger.focus === 'function') trigger.focus()
        })
      }, [])

      // DSH owns the workspace list. Subscribe to its live projection so tabs
      // follow add / rename / reorder / delete without a parallel registry.
      useEffect(() => {
        const list = workspaces && workspaces.list
        if (!list || typeof list.subscribe !== 'function') return undefined
        let active = true
        const dispose = list.subscribe(() => { if (active) setWorkspaceRevision((value) => value + 1) })
        return () => {
          active = false
          if (typeof dispose === 'function') dispose()
        }
      }, [workspaces])

      useEffect(() => () => window.clearTimeout(toastTimerRef.current), [])

      const applyIncoming = useCallback((next) => {
        const text = JSON.stringify(next)
        if (text === stateTextRef.current) return
        stateTextRef.current = text
        setData(next)
      }, [])

      // 每秒问一次 Host 的桌子状态。Agent 写便签、改便签都会从这里出现。
      useEffect(() => {
        let cancelled = false
        let timer = 0
        const controller = new AbortController()
        async function loop() {
          try {
            const response = await fetch(API_BASE + '/state', { signal: controller.signal, cache: 'no-store' })
            const payload = await response.json()
            if (!cancelled && payload && payload.ok && payload.state) {
              applyIncoming(payload.state)
              setLoadError(null)
            }
          } catch (error) {
            if (!cancelled) setLoadError(String((error && error.message) || error))
          }
          if (!cancelled) timer = window.setTimeout(loop, 900)
        }
        loop()
        return () => { cancelled = true; window.clearTimeout(timer); controller.abort() }
      }, [applyIncoming])

      const loaded = data !== null

      useEffect(() => {
        const element = rootRef.current
        if (!element) return undefined
        const measure = () => {
          const width = element.getBoundingClientRect().width
          if (width > 0) setRootW(Math.round(width))
        }
        measure()
        if (typeof ResizeObserver === 'undefined') {
          window.addEventListener('resize', measure)
          return () => window.removeEventListener('resize', measure)
        }
        const observer = new ResizeObserver(measure)
        observer.observe(element)
        return () => observer.disconnect()
      }, [loaded])

      useEffect(() => {
        const element = stageRef.current
        if (!element) return undefined
        const measure = () => {
          const rect = element.getBoundingClientRect()
          if (rect.width > 0 && rect.height > 0) {
            const next = { w: rect.width, h: rect.height }
            boxRef.current = next
            setBox(next)
          }
        }
        measure()
        if (typeof ResizeObserver === 'undefined') {
          window.addEventListener('resize', measure)
          return () => window.removeEventListener('resize', measure)
        }
        const observer = new ResizeObserver(measure)
        observer.observe(element)
        return () => observer.disconnect()
      }, [loaded])

      useEffect(() => {
        const element = dockRef.current
        if (!element || typeof ResizeObserver === 'undefined') return undefined
        const measure = () => {
          const height = element.getBoundingClientRect().height
          if (height > 0) setDockHeight(Math.round(height))
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(element)
        return () => observer.disconnect()
      }, [loaded])

      const rememberAssistantPref = useCallback((next) => {
        setAssistantPref(next)
        try {
          if (typeof window !== 'undefined') window.localStorage.setItem(ASSIST_OPEN_KEY, next ? '1' : '0')
        } catch {}
      }, [])

      const closeAssistant = useCallback(() => {
        setTrayOpen(false)
        if (!contextMode) rememberAssistantPref(false)
      }, [contextMode, rememberAssistantPref])

      useEffect(() => {
        // First arrival on a wide main view: open the assistant once. A saved
        // choice (including "closed") always wins; context tabs never open it.
        if (!loaded || rootW <= 0 || assistantInitRef.current) return
        assistantInitRef.current = true
        if (!contextMode && assistantPref !== false && rootW >= ASSIST_PIN_MIN) setTrayOpen(true)
      }, [loaded, rootW, assistantPref, contextMode])

      useEffect(() => {
        if (!trayOpen || handoffOpenId) return undefined
        const onKey = (event) => {
          if (event.key !== 'Escape' || event.defaultPrevented) return
          event.preventDefault()
          closeAssistant()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [trayOpen, handoffOpenId, closeAssistant])

      useEffect(() => {
        if (trayOpen && trayScrollRef.current) trayScrollRef.current.scrollTop = 0
      }, [trayOpen])

      useEffect(() => {
        if (trayOpen) return
        setMemoryQuery('')
        setShowAllMemory(false)
        setShowAllRemembered(false)
      }, [trayOpen])

      const workspaceSnapshot = workspaces && workspaces.list && typeof workspaces.list.getSnapshot === 'function'
        ? workspaces.list.getSnapshot()
        : null
      const nativeWorkspaces = workspaceSnapshot && Array.isArray(workspaceSnapshot.items)
        ? workspaceSnapshot.items
        : []
      const workspacesReady = !workspaceSnapshot || workspaceSnapshot.phase !== 'pending'
      const archivedSessionSet = new Set(Array.isArray(workspaceSnapshot?.archivedSessionIds)
        ? workspaceSnapshot.archivedSessionIds
        : [])
      const archivedSessionKey = Array.from(archivedSessionSet).sort().join('\u0000')
      const slots = data && data.desks && typeof data.desks === 'object' ? data.desks : {}
      const desks = nativeWorkspaces.map((item) => {
        const slot = slots[item.workspaceId] || { notes: [], refs: {}, tasks: [], memory: [] }
        return {
          ...slot,
          id: item.workspaceId,
          workspaceId: item.workspaceId,
          name: !item.title ? tt('workspace.untitled')
            : (item.title === 'default-workspace' ? tt('workspace.default') : item.title),
          storedTitle: typeof item.title === 'string' ? item.title : '',
          path: item.path || '',
          // DSH's archive set is authoritative: an archived conversation is
          // not part of the desk anymore, even though Workspace membership
          // keeps its id for restore.
          sessionIds: withoutArchivedSessions(item.sessionIds, workspaceSnapshot?.archivedSessionIds),
        }
      })
      const desk = data
        ? (contextMode
            ? (contextWorkspaceId ? desks.find((d) => d.id === contextWorkspaceId) || null : null)
            : (desks.find((d) => d.id === data.activeWorkspaceId) || desks[0] || null))
        : null
      const deskId = desk ? desk.id : null
      const canvasNotes = desk ? deskCanvasNotes(desk) : []
      const handoffNoteList = desk
        ? desk.notes.filter((note) => clientNoteRole(note) === 'handoff')
        : []
      const progressNote = desk
        ? desk.notes.find((note) => clientNoteRole(note) === 'progress')
        : null
      const progressEntries = progressNote && Array.isArray(progressNote.progress?.entries)
        ? progressNote.progress.entries : []
      const attentionCount = desk
        ? (desk.tasks || []).filter((task) => task.status === 'waiting' || task.status === 'failed').length
        : 0
      const archivedNotes = desk
        ? desk.notes.filter((note) => note.archivedAt
          && objectKind(note) === 'note'
          && !['handoff', 'progress'].includes(clientNoteRole(note)))
        : []
      const handoffBySession = new Map()
      for (const note of handoffNoteList) {
        if (note.handoff?.sessionId && !handoffBySession.has(note.handoff.sessionId)) {
          handoffBySession.set(note.handoff.sessionId, note)
        }
      }
      const handoffOpenNote = handoffOpenId
        ? (desk ? desk.notes.find((note) => note.id === handoffOpenId && note.handoff) || null : null)
        : null
      useEffect(() => {
        if (handoffOpenId && !handoffOpenNote) setHandoffOpenId(null)
      }, [handoffOpenId, handoffOpenNote])
      const iconPickerWorkspaceId = iconPicker ? iconPicker.workspaceId : null
      const iconPickerOwner = iconPickerWorkspaceId
        ? desks.find((item) => item.id === iconPickerWorkspaceId) || null
        : null
      const workspaceMenuWorkspaceId = workspaceMenu ? workspaceMenu.workspaceId : null
      const workspaceMenuOwner = workspaceMenuWorkspaceId
        ? desks.find((item) => item.id === workspaceMenuWorkspaceId) || null
        : null
      const workspaceDialogOwner = modal && (modal.kind === 'workspace-rename' || modal.kind === 'workspace-delete')
        ? desks.find((item) => item.id === modal.workspaceId) || null
        : null

      useEffect(() => {
        if (!iconPickerWorkspaceId) return
        if (!desks.some((item) => item.id === iconPickerWorkspaceId)) setIconPicker(null)
      }, [iconPickerWorkspaceId, desks])

      useEffect(() => {
        if (!workspaceMenuWorkspaceId) return
        if (!desks.some((item) => item.id === workspaceMenuWorkspaceId)) setWorkspaceMenu(null)
      }, [workspaceMenuWorkspaceId, desks])

      // Restore the open windows once the first state arrives. A fresh desk stays
      // quiet: conversations open from the dock or the task tray, never forced.
      useEffect(() => {
        if (contextMode) return
        if (!data || !workspacesReady || windowsHydrated) return
        let next = windows.filter((w) => {
          const owner = desks.find((d) => d.id === w.deskId)
          return Boolean(owner && owner.sessionIds.includes(w.sessionId))
        })
        next = settleWindowWidths(keepOneWindowPerDesk(next), boxRef.current)
        if (next.length > 0) {
          zCounterRef.current = Math.max(zCounterRef.current, ...next.map((w) => Number(w.z) || 0))
          const mine = next.filter((w) => w.deskId === desk?.id).sort((a, b) => (a.z || 0) - (b.z || 0))
          if (mine.length > 0) setActiveWindowId(mine[mine.length - 1].sessionId)
        }
        setWindows(next)
        setWindowsHydrated(true)
      }, [contextMode, data, windows, windowsHydrated, workspacesReady])

      // An archived Session leaves this desk: its open conversation window
      // goes with it. DSH's archive set is live, so archiving from DSH's own
      // sidebar clears the desk in the same moment.
      useEffect(() => {
        if (contextMode || !windowsHydrated || archivedSessionKey === '') return
        const archived = new Set(archivedSessionKey.split('\u0000'))
        setWindows((current) => {
          const next = current.filter((win) => !archived.has(win.sessionId))
          return next.length === current.length ? current : next
        })
        setActiveWindowId((current) => (current && archived.has(current) ? null : current))
        setArchiveConfirm((current) => (current && archived.has(current.sessionId) ? null : current))
      }, [contextMode, windowsHydrated, archivedSessionKey])

      useEffect(() => {
        if (contextMode) return
        if (!windowsHydrated) return
        setWindows((current) => {
          const next = settleWindowWidths(current, boxRef.current)
          return next === current ? current : next
        })
      }, [contextMode, box.w, windowsHydrated])

      // Docked chat widths are client-side furniture; keep them per profile.
      useEffect(() => {
        if (contextMode) return
        if (!windowsHydrated) return
        try { window.localStorage.setItem(WINDOW_STORE_KEY, JSON.stringify(windows)) } catch {}
      }, [contextMode, windows, windowsHydrated])

      // Manual viewports are browser-local furniture, remembered per workspace.
      useEffect(() => {
        try { window.localStorage.setItem(VIEW_STORE_KEY, JSON.stringify(viewByDesk)) } catch {}
      }, [viewByDesk])

      // Conversation width follows content: a long title or several attached
      // references open the window a little; a measured long answer can open
      // it more after the turn. Manual resize sets wAuto=false and is respected.
      useEffect(() => {
        if (contextMode) return
        if (!windowsHydrated || !desk) return
        setWindows((current) => {
          let changed = false
          const summaries = (sessionList && sessionList.byId) || {}
          const next = current.map((win) => {
            if (win.deskId !== desk.id || win.wAuto === false) return win
            const summary = summaries[win.sessionId]
            if (!summary || summary.blank) return win
            const title = summary.displayTitle || tt('chat.title')
            const labels = (desk.refs?.[win.sessionId] ?? [])
              .map((id) => desk.notes.find((note) => note.id === id))
              .filter(Boolean)
              .map((note) => noteLabel(note, tt('note.untitled')))
            const base = preferredChatWidth(title, labels)
            const fitMax = maxChatWidth(boxRef.current)
            const wanted = Math.min(Math.max(base, Number(win.contentW) || 0), fitMax)
            if (wanted === win.w) return win
            changed = true
            return { ...win, w: wanted }
          })
          return changed ? next : current
        })
      })

      const activity = data && data.activity ? data.activity : null
      const summaries = sessionList && sessionList.byId ? sessionList.byId : {}
      const sessionTitleFor = (sessionId) => {
        if (!sessionId) return ''
        const summary = summaries[sessionId]
        return (summary && summary.displayTitle) || tt('paper.sessionFallback')
      }
      const sessionRunning = (sessionId) => {
        const summary = summaries[sessionId]
        if (summary && typeof summary.running === 'boolean') return summary.running
        return typeof runningBySession[sessionId] === 'boolean' ? runningBySession[sessionId] : false
      }
      const sessionRows = []
      for (const item of desks) {
        for (const sessionId of item.sessionIds) {
          const summary = summaries[sessionId]
          const blank = summary ? Boolean(summary.blank) : false
          const running = sessionRunning(sessionId)
          const taskViews = []
          for (const task of item.tasks ?? []) {
            if (task.sessionId === sessionId) {
              const deliverable = task.deliverableNoteId
                ? ((item.notes ?? []).find((note) => note.id === task.deliverableNoteId) ?? null) : null
              taskViews.push({ task, status: effectiveTaskStatus(task, running), deliverable })
            }
          }
          const status = sessionStatusFor(running, blank, taskViews.map((view) => view.status))
          const waitingView = taskViews.find((view) => view.status === 'waiting')
          const runningView = taskViews.find((view) => view.status === 'running')
          const stalledView = taskViews.find((view) => view.status === 'failed' || view.status === 'interrupted')
          const doneView = taskViews
            .filter((view) => view.status === 'done')
            .sort((a, b) => String(b.task.completedAt || b.task.updatedAt || '').localeCompare(String(a.task.completedAt || a.task.updatedAt || '')))[0]
          const activityText = activity && activity.deskId === item.id
            && (!activity.sessionId || activity.sessionId === sessionId) ? activity.text : ''
          const nativeStatus = sessionStatuses && typeof sessionStatuses.get === 'function'
            ? sessionStatuses.get(sessionId) : null
          const nativeRunning = nativeStatus && typeof nativeStatus.running === 'boolean'
            ? nativeStatus.running : running
          const indicator = sessionIndicatorFor(nativeStatus, nativeRunning, taskViews.map((view) => view.status))
          const tone = sessionToneFor(indicator, status)
          let labelKey = 'session.status.' + (tone === 'unread' ? 'unread' : tone)
          if (tone === 'stalled' && indicator === 'error' && nativeStatus && nativeStatus.completionFailed) {
            labelKey = 'session.status.failed'
          }
          const statusLabel = tt(labelKey)
          let detail = ''
          if (tone === 'running') {
            detail = activityText || (runningView ? tt('session.detail.doing', { title: runningView.task.title }) : '')
          } else if (tone === 'waiting') {
            detail = waitingView?.task.waitingQuestion || ''
          } else if (tone === 'stalled') {
            detail = stalledView?.task.error || (nativeStatus && nativeStatus.completionFailed
              ? tt('session.detail.failed') : tt('session.detail.interrupted'))
          } else if (tone === 'unread' || tone === 'done') {
            detail = (doneView?.deliverable ? noteLabel(doneView.deliverable, '') : '')
              || doneView?.task.title
              || (tone === 'unread' ? tt('session.detail.unread') : '')
          }
          detail = String(detail).replace(/\s+/g, ' ').trim().slice(0, 180)
          sessionRows.push({
            sessionId, deskId: item.id, deskName: item.name,
            title: blank ? tt('chat.untitled') : ((summary && summary.displayTitle) || tt('chat.title')),
            blank, running, status, indicator, tone, statusLabel, detail,
            updatedAt: Number(summary && summary.updatedAt) || 0,
            timeLabel: sessionTimeLabel(summary && summary.updatedAt),
            taskViews: taskViews.slice().sort((a, b) => TASK_ORDER[a.status] - TASK_ORDER[b.status]),
          })
        }
      }

      const deskWindows = desk && !contextMode
        ? windows.filter((w) => w.deskId === desk.id && !archivedSessionSet.has(w.sessionId))
        : []
      const activeWindowShown = deskWindows.some((w) => w.sessionId === activeWindowId)

      // DSH's reading record acknowledges only its native main-view Session;
      // our docked conversation is retained under on-my-desk instead. Mirror
      // that visible/focused rule here: opening a card marks it read (above),
      // and a completion that arrives while its conversation window is open
      // and awake also becomes read. Background windows stay unread.
      useEffect(() => {
        if (contextMode || typeof document === 'undefined' || typeof window === 'undefined') return undefined
        const sync = () => setViewAwake(document.visibilityState === 'visible' && document.hasFocus())
        sync()
        document.addEventListener('visibilitychange', sync)
        window.addEventListener('focus', sync)
        window.addEventListener('blur', sync)
        return () => {
          document.removeEventListener('visibilitychange', sync)
          window.removeEventListener('focus', sync)
          window.removeEventListener('blur', sync)
        }
      }, [contextMode])

      useEffect(() => {
        if (contextMode || !windowsHydrated || !viewAwake || !activeWindowId || !activeWindowShown) return
        if (document.visibilityState !== 'visible' || !document.hasFocus()) return
        const status = sessionStatuses && typeof sessionStatuses.get === 'function'
          ? sessionStatuses.get(activeWindowId) : null
        if (!status || !status.completionUnread) return
        const root = rootRef.current
        if (root && typeof root.getClientRects === 'function' && root.getClientRects().length === 0) return
        if (typeof markSessionRead === 'function') void markSessionRead(activeWindowId)
      }, [contextMode, windowsHydrated, viewAwake, activeWindowId, activeWindowShown, sessionStatuses, markSessionRead])

      const assistantPinned = trayOpen && !contextMode && rootW >= ASSIST_PIN_MIN
      const showChat = deskWindows.length > 0
      const orderedWindows = [...deskWindows].sort((a, b) => (a.z || 0) - (b.z || 0))
      const chatWidth = showChat
        ? Math.max(...deskWindows.map((win) => clamp(Number(win.w) || CHAT_WIN_W, CHAT_WIN_MIN, maxChatWidth(box))))
        : CHAT_WIN_W
      const deskSessionRows = desk ? sessionRows.filter((row) => row.deskId === desk.id) : []
      const railSessionRows = deskSessionRows.filter((row) => !row.blank)
      const railInset = desk && !contextMode ? SESSION_RAIL_W : 0
      const compactChat = showChat && box.w + railInset < 1120
      const contentCenters = canvasNotes.map((note) => ({ x: note.x + note.w / 2, y: note.y + note.h / 2 }))
      const contentAnchor = pickContentAnchor(contentCenters)
      const dockGap = contextMode ? 16 : 24
      const bottomInset = compactChat
        ? VIEW_BOTTOM
        : Math.max(VIEW_BOTTOM, dockHeight + dockGap + 12)
      const fit = fitDesk(box, canvasNotes, showChat && !compactChat, [], chatWidth, bottomInset)
      const manual = deskId ? viewByDesk[deskId] : null
      const view = manual ? manualView(manual, box) : fit
      const { scale, offsetX, offsetY } = view
      const overlayLeft = compactChat ? box.w / 2 : fit.availW / 2
      viewRef.current = {
        deskId,
        scale,
        offsetX,
        offsetY,
        cx: (box.w / 2 - offsetX) / scale,
        cy: (box.h / 2 - offsetY) / scale,
        box,
        availW: fit.availW,
        bottomInset,
        compactChat,
        manual: Boolean(manual),
        contentAnchor,
      }

      const zoomTo = useCallback((nextScale, px, py) => {
        const current = viewRef.current
        if (!current || !current.deskId) return
        const next = zoomAtPoint(current, current.box, nextScale, px, py)
        setViewByDesk((prev) => ({ ...prev, [current.deskId]: next }))
      }, [])

      const zoomStep = useCallback((direction) => {
        const current = viewRef.current
        if (!current || !current.deskId) return
        const target = nextZoomStop(current.scale, direction)
        if (Math.abs(target - current.scale) < 0.0001) return
        zoomTo(target, current.availW / 2, current.box.h / 2)
      }, [zoomTo])

      const resetZoom = useCallback(() => {
        const current = viewRef.current
        if (!current || !current.deskId) return
        if (!current.manual && current.contentAnchor) {
          // Fit's union centre can be empty when one object sits far away;
          // 100% should land on actual content rather than in-between space.
          setViewByDesk((prev) => ({
            ...prev,
            [current.deskId]: {
              cx: current.contentAnchor.x + (current.box.w / 2 - current.availW / 2),
              cy: current.contentAnchor.y,
              k: 1,
            },
          }))
          return
        }
        zoomTo(1, current.availW / 2, current.box.h / 2)
      }, [zoomTo])

      const fitView = useCallback(() => {
        if (!deskId) return
        setViewByDesk((prev) => {
          if (!(deskId in prev)) return prev
          const next = { ...prev }
          delete next[deskId]
          return next
        })
      }, [deskId])

      /** Bring a newly added / focused object back into the visible part of a manual view. */
      const revealRect = useCallback((rect) => {
        const current = viewRef.current
        if (!current || !current.deskId || current.compactChat || !current.manual || !rect) return
        const { scale, offsetX, offsetY, box, availW } = current
        const left = offsetX + rect.x * scale
        const top = offsetY + rect.y * scale
        const right = left + rect.w * scale
        const bottom = top + rect.h * scale
        const visLeft = 24
        const visRight = availW - 24
        const visTop = VIEW_TOP + 8
        const visBottom = box.h - VIEW_BOTTOM - 12
        let dx = 0
        let dy = 0
        if (right - left > visRight - visLeft) dx = (visLeft + visRight) / 2 - (left + right) / 2
        else if (left < visLeft) dx = visLeft - left
        else if (right > visRight) dx = visRight - right
        if (bottom - top > visBottom - visTop) dy = (visTop + visBottom) / 2 - (top + bottom) / 2
        else if (top < visTop) dy = visTop - top
        else if (bottom > visBottom) dy = visBottom - bottom
        if (dx === 0 && dy === 0) return
        setViewByDesk((prev) => ({
          ...prev,
          [current.deskId]: { cx: current.cx - dx / scale, cy: current.cy - dy / scale, k: scale },
        }))
      }, [])

      const markKnownNote = useCallback((ownerDeskId, noteId) => {
        const known = knownDeskRef.current.get(ownerDeskId)
        if (known) known.notes.add(noteId)
      }, [])

      // New notes, native Sessions and handoff papers arrive through the state
      // or workspace projections. In a manual view, bring the newest one into
      // sight; never yank the canvas while the user is typing in a note.
      useEffect(() => {
        if (!data || !desk) return
        const notes = canvasNotes
        const known = knownDeskRef.current.get(desk.id)
        if (!known) {
          knownDeskRef.current.set(desk.id, {
            notes: new Set(notes.map((note) => note.id)),
          })
          return
        }
        const freshNote = [...notes].reverse().find((note) => !known.notes.has(note.id)) ?? null
        known.notes = new Set(notes.map((note) => note.id))
        if (!manual || !freshNote) return
        const active = document.activeElement
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
          notify(tt('view.newContent'))
          return
        }
        revealRect({ x: freshNote.x, y: freshNote.y, w: freshNote.w, h: freshNote.h })
      }, [data, deskId, manual, revealRect, notify])

      const isBlankPanTarget = (target) => {
        if (!target || typeof target.closest !== 'function') return false
        return !target.closest('button, a, input, textarea, select, label, .omd-note, .omd-taskpaper, .omd-sessioncard, .omd-chatwin, .omd-dock, .omd-dialog, .omd-empty, .omd-zoomctl, .omd-toast, .omd-playmenu, .omd-playmenu-scrim, .omd-selclip, .omd-tour, .omd-assist')
      }

      const startPan = (event) => {
        if (event.defaultPrevented) return
        const current = viewRef.current
        if (!current || !current.deskId || current.compactChat) return
        const target = event.target
        let allowed = event.button === 0 && isBlankPanTarget(target)
        if (event.button === 1) {
          allowed = !(target && typeof target.closest === 'function'
            && target.closest('.omd-chatwin, .omd-dock, .omd-dialog, .omd-zoomctl, button, a, input, textarea, select'))
        }
        if (!allowed) return
        panRef.current = {
          pointerId: event.pointerId, sx: event.clientX, sy: event.clientY,
          cx: current.cx, cy: current.cy, scale: current.scale, deskId: current.deskId, moved: false,
        }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
        if (event.button === 1) event.preventDefault()
      }

      const movePan = (event) => {
        const pan = panRef.current
        if (!pan || event.pointerId !== pan.pointerId) return
        const dx = event.clientX - pan.sx
        const dy = event.clientY - pan.sy
        if (!pan.moved) {
          if (Math.abs(dx) + Math.abs(dy) < 3) return
          pan.moved = true
          setPanning(true)
          try { window.getSelection()?.removeAllRanges() } catch {}
        }
        event.preventDefault()
        setViewByDesk((prev) => ({
          ...prev,
          [pan.deskId]: { cx: pan.cx - dx / pan.scale, cy: pan.cy - dy / pan.scale, k: pan.scale },
        }))
      }

      const endPan = (event) => {
        const pan = panRef.current
        if (!pan) return
        panRef.current = null
        if (pan.moved) {
          suppressClickUntilRef.current = Date.now() + 450
          setPanning(false)
        }
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
      }

      const cancelPan = () => {
        if (!panRef.current) return
        panRef.current = null
        setPanning(false)
      }

      // Wheel / pinch zoom is deliberately non-passive so the page itself never zooms.
      useEffect(() => {
        const element = stageRef.current
        if (!element || !loaded || !deskId || compactChat) return undefined
        const onWheel = (event) => {
          const current = viewRef.current
          if (!current || !current.deskId) return
          const target = event.target
          const closest = (selector) => (target && typeof target.closest === 'function' ? target.closest(selector) : null)
          if (closest('.omd-dialog, .omd-shade, .omd-zoomctl, .omd-playmenu, .omd-playmenu-scrim, .omd-tour, .omd-selclip')) return
          const zoomGesture = event.ctrlKey || event.metaKey
          if (!zoomGesture && closest('.omd-chatwin, .omd-dock')) return
          if (!zoomGesture) {
            const field = closest('textarea, input, select, [contenteditable="true"]')
            // Let a long note scroll its own text; a short one lets the wheel pan the canvas.
            if (field && (field.tagName !== 'TEXTAREA' || field.scrollHeight > field.clientHeight + 1)) return
          }
          const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1
          if (zoomGesture) {
            event.preventDefault()
            const rect = element.getBoundingClientRect()
            zoomTo(zoomAfterWheel(current.scale, event.deltaY * unit), event.clientX - rect.left, event.clientY - rect.top)
            return
          }
          event.preventDefault()
          let dx = event.deltaX * unit
          let dy = event.deltaY * unit
          if (event.shiftKey && dx === 0) { dx = dy; dy = 0 }
          setViewByDesk((prev) => ({
            ...prev,
            [current.deskId]: { cx: current.cx + dx / current.scale, cy: current.cy + dy / current.scale, k: current.scale },
          }))
        }
        element.addEventListener('wheel', onWheel, { passive: false })
        return () => element.removeEventListener('wheel', onWheel)
      }, [loaded, deskId, compactChat, zoomTo])

      useEffect(() => {
        if (!loaded || !deskId || compactChat) return undefined
        const onKey = (event) => {
          if (modal || (trayOpen && !assistantPinned) || handoffOpenId || iconPicker || workspaceMenu
            || playSheetOpen || playModal || tour || stackOpenId || paperMenuId || selectionClip || deskMenu) return
          const target = event.target
          if (target && typeof target.closest === 'function'
            && target.closest('input, textarea, select, [contenteditable="true"], [role="slider"]')) return
          const active = document.activeElement
          const inDesk = target instanceof Element && rootRef.current && rootRef.current.contains(target)
          const idle = !active || active === document.body || active === document.documentElement
          if (!inDesk && !idle) return
          const mod = event.metaKey || event.ctrlKey
          if (mod && (event.key === '+' || event.key === '=' || event.code === 'NumpadAdd')) {
            event.preventDefault()
            zoomStep(1)
            return
          }
          if (mod && (event.key === '-' || event.key === '_' || event.code === 'NumpadSubtract')) {
            event.preventDefault()
            zoomStep(-1)
            return
          }
          if (mod && (event.key === '0' || event.code === 'Numpad0')) {
            event.preventDefault()
            resetZoom()
            return
          }
          if (!mod && !event.altKey) {
            const horizontal = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
            const vertical = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
            if (horizontal !== 0 || vertical !== 0) {
              const current = viewRef.current
              if (!current) return
              event.preventDefault()
              const step = 80 / current.scale
              setViewByDesk((prev) => ({
                ...prev,
                [current.deskId]: {
                  cx: current.cx + horizontal * step,
                  cy: current.cy + vertical * step,
                  k: current.scale,
                },
              }))
              return
            }
          }
          if (!mod && event.shiftKey && event.code === 'Digit1') {
            event.preventDefault()
            fitView()
          }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [loaded, deskId, compactChat, modal, trayOpen, assistantPinned, handoffOpenId, iconPicker, workspaceMenu,
        playSheetOpen, playModal, tour, stackOpenId, paperMenuId, selectionClip, deskMenu, zoomStep, resetZoom, fitView])

      const doOp = useCallback(async (payload) => {
        try {
          const result = await api('op', {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
          })
          applyIncoming(result.state)
          return result.state
        } catch (error) {
          notify(tt('error.op', { message: String((error && error.message) || error) }))
          return null
        }
      }, [applyIncoming, notify])

      const openIconPicker = useCallback((item, trigger) => {
        if (iconPicker && iconPicker.workspaceId === item.id) {
          closeIconPicker(true)
          return
        }
        const root = rootRef.current
        if (!root || !trigger) return
        iconTriggerRef.current = trigger
        const rootRect = root.getBoundingClientRect()
        const buttonRect = trigger.getBoundingClientRect()
        const width = Math.min(408, Math.max(0, rootRect.width - 24))
        const desiredLeft = buttonRect.left - rootRect.left - 14
        const left = Math.max(12, Math.min(desiredLeft, rootRect.width - width - 12))
        setTrayOpen(false)
        setWorkspaceMenu(null)
        setIconPicker({
          workspaceId: item.id,
          left: Math.round(left),
          top: Math.round(buttonRect.bottom - rootRect.top + 8),
        })
      }, [iconPicker, closeIconPicker])

      const openWorkspaceMenu = useCallback((item, trigger) => {
        if (workspaceMenu && workspaceMenu.workspaceId === item.id) {
          closeWorkspaceMenu(true)
          return
        }
        const root = rootRef.current
        if (!root || !trigger) return
        menuTriggerRef.current = trigger
        const rootRect = root.getBoundingClientRect()
        const buttonRect = trigger.getBoundingClientRect()
        const width = Math.min(244, Math.max(0, rootRect.width - 24))
        const desiredLeft = buttonRect.right - rootRect.left - width
        const left = Math.max(12, Math.min(desiredLeft, rootRect.width - width - 12))
        setTrayOpen(false)
        if (iconPicker) closeIconPicker(false)
        setWorkspaceMenu({
          workspaceId: item.id,
          left: Math.round(left),
          top: Math.round(buttonRect.bottom - rootRect.top + 8),
        })
      }, [workspaceMenu, closeWorkspaceMenu, iconPicker, closeIconPicker])

      const chooseWorkspaceIcon = useCallback((workspaceId, iconId, colorId) => {
        const payload = { type: 'set-workspace-icon', workspaceId, iconId: iconId || 'default' }
        if (iconId && iconId.startsWith('glyph:') && colorId) payload.colorId = colorId
        void doOp(payload)
      }, [doOp])

      const requestWorkspaceRename = useCallback((workspaceId) => {
        closeWorkspaceMenu(false)
        setModal({ kind: 'workspace-rename', workspaceId })
      }, [closeWorkspaceMenu])

      const requestWorkspaceDelete = useCallback((workspaceId) => {
        closeWorkspaceMenu(false)
        setModal({ kind: 'workspace-delete', workspaceId })
      }, [closeWorkspaceMenu])

      const closeWorkspaceDialog = useCallback((restoreFocus = true) => {
        setModal(null)
        if (!restoreFocus) return
        window.requestAnimationFrame(() => {
          const trigger = menuTriggerRef.current
          if (trigger && trigger.isConnected && typeof trigger.focus === 'function') trigger.focus()
        })
      }, [])

      const renameWorkspaceAndSync = useCallback(async (workspaceId, title) => {
        if (!workspaces || typeof workspaces.rename !== 'function') throw new Error(tt('workspace.action.unavailable'))
        await workspaces.rename(workspaceId, title)
        closeWorkspaceDialog(true)
      }, [workspaces, closeWorkspaceDialog])

      const deleteWorkspaceAndSync = useCallback(async (workspaceId) => {
        if (!workspaces || typeof workspaces.delete !== 'function') throw new Error(tt('workspace.action.unavailable'))
        const target = desks.find((item) => item.id === workspaceId) || null
        const remaining = desks.filter((item) => item.id !== workspaceId)
        const wasCurrent = Boolean(desk && desk.id === workspaceId)
        await workspaces.delete(workspaceId)
        setIconPicker(null)
        setWorkspaceMenu(null)
        closeWorkspaceDialog(false)
        if (wasCurrent && remaining.length > 0) {
          await doOp({ type: 'set-active-workspace', workspaceId: remaining[0].id })
        } else {
          try { applyIncoming(await api('state')) } catch {}
        }
        if (target) notify(tt('workspace.delete.done', { name: target.name }))
      }, [workspaces, desks, desk, doOp, applyIncoming, notify, closeWorkspaceDialog])

      const patchNote = useCallback((noteId, patch) => {
        if (deskId) void doOp({ type: 'update-note', workspaceId: deskId, noteId, patch })
      }, [deskId, doOp])

      const toggleChecklist = useCallback((noteId, index) => {
        if (deskId) void doOp({ type: 'toggle-checklist', workspaceId: deskId, noteId, index })
      }, [deskId, doOp])

      const archiveNote = useCallback((noteId) => {
        if (deskId) void doOp({ type: 'archive-note', workspaceId: deskId, noteId })
      }, [deskId, doOp])

      const restoreArchivedNote = useCallback((noteId) => {
        if (deskId) void doOp({ type: 'restore-note', workspaceId: deskId, noteId })
      }, [deskId, doOp])

      const deleteArchivedNote = useCallback((noteId) => {
        if (deskId) void doOp({ type: 'delete-note', workspaceId: deskId, noteId })
      }, [deskId, doOp])

      const tidyDesk = useCallback(async () => {
        if (!deskId || !desk) return
        const count = deskCanvasNotes(desk).filter((note) => note.by === 'agent' && paperIsFolded(note)).length
        if (count === 0) { notify(tt('activity.tidyNone')); return }
        const state = await doOp({ type: 'tidy-desk', workspaceId: deskId })
        if (state) notify(tt('activity.tidied', { n: count }))
      }, [deskId, desk, doOp, notify])

      const removeNote = useCallback((noteId) => {
        if (deskId) void doOp({ type: 'delete-note', workspaceId: deskId, noteId })
      }, [deskId, doOp])

      const addNote = useCallback(async () => {
        if (!desk) return
        const before = new Set(desk.notes.map((n) => n.id))
        const state = await doOp({ type: 'create-note', workspaceId: desk.id, body: '', color: desk.notes.length % COLORS.length })
        if (!state) return
        const next = state.desks[desk.id]
        const added = next ? next.notes.find((n) => !before.has(n.id)) : null
        if (added) {
          markKnownNote(desk.id, added.id)
          revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
          setFocusNoteId(added.id)
        }
      }, [desk, doOp, revealRect, markKnownNote])

      const setRunning = useCallback((sessionId, running) => {
        setRunningBySession((prev) => (prev[sessionId] === running ? prev : { ...prev, [sessionId]: running }))
      }, [])

      const focusWindow = useCallback((sessionId) => {
        setActiveWindowId(sessionId)
        setWindows((current) => {
          const target = current.find((w) => w.sessionId === sessionId)
          if (!target) return current
          const top = current.reduce((max, w) => Math.max(max, Number(w.z) || 0), 0)
          if ((Number(target.z) || 0) === top) return current
          zCounterRef.current = Math.max(zCounterRef.current, top + 1)
          return current.map((w) => (w.sessionId === sessionId ? { ...w, z: top + 1 } : w))
        })
      }, [])

      const closeWindow = useCallback((sessionId) => {
        setWindows((current) => current.filter((w) => w.sessionId !== sessionId))
        setRunningBySession((prev) => {
          if (!(sessionId in prev)) return prev
          const next = { ...prev }
          delete next[sessionId]
          return next
        })
        setActiveWindowId((current) => (current === sessionId ? null : current))
      }, [])

      const openWindow = useCallback((sessionId, ownerDeskId) => {
        setWindows((current) => {
          const existing = current.find((w) => w.deskId === ownerDeskId)
          if (existing) {
            if (existing.sessionId === sessionId) return current
            return current.map((w) => (w === existing ? { ...w, sessionId, contentW: 0 } : w))
          }
          zCounterRef.current += 1
          return [...current, {
            sessionId, deskId: ownerDeskId, w: initialWindowWidth(boxRef.current),
            z: zCounterRef.current, wAuto: true, contentW: 0,
          }]
        })
        setActiveWindowId(sessionId)
        if (typeof markSessionRead === 'function') void markSessionRead(sessionId)
      }, [markSessionRead])

      const newChatWindow = useCallback(async () => {
        if (!desk) return
        try {
          const result = await api('session/new', {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ workspaceId: desk.id }),
          })
          applyIncoming(result.state)
          if (typeof result.sessionId === 'string' && result.sessionId !== '') openWindow(result.sessionId, desk.id)
        } catch (error) {
          notify(tt('error.chat', { message: String((error && error.message) || error) }))
        }
      }, [desk, applyIncoming, notify, openWindow])

      const startNewConversation = useCallback(() => {
        if (!desk) return
        const byId = (sessionList && sessionList.byId) || {}
        const blank = desk.sessionIds
          .filter((sessionId) => byId[sessionId] && byId[sessionId].blank)
          .sort((a, b) => (Number(byId[b]?.updatedAt) || 0) - (Number(byId[a]?.updatedAt) || 0))[0]
        if (blank) openWindow(blank, desk.id)
        else void newChatWindow()
      }, [desk, sessionList, openWindow, newChatWindow])

      const openChat = useCallback(() => {
        if (!desk) return
        const currentWindow = windows.find((w) => w.deskId === desk.id)
        if (currentWindow) { focusWindow(currentWindow.sessionId); return }
        const summaries = (sessionList && sessionList.byId) || {}
        const finished = desk.sessionIds
          .filter((sid) => summaries[sid] && !summaries[sid].blank)
          .sort((a, b) => (Number(summaries[b].updatedAt) || 0) - (Number(summaries[a].updatedAt) || 0))
        const target = finished[0]
          || desk.sessionIds.find((sid) => summaries[sid] && summaries[sid].blank)
          || desk.sessionIds[0]
          || null
        if (!target) { void newChatWindow(); return }
        openWindow(target, desk.id)
      }, [desk, windows, sessionList, openWindow, newChatWindow, focusWindow])

      const changeDesk = useCallback(async (nextDesk) => {
        if (!desk || nextDesk.id === desk.id) return
        setFocusNoteId(null)
        setTrayOpen(false)
        setDeskMenu(null)
        lastCanvasPointRef.current = null
        closeIconPicker(false)
        closeWorkspaceMenu(false)
        await doOp({ type: 'set-active-workspace', workspaceId: nextDesk.id })
      }, [desk, doOp, closeIconPicker, closeWorkspaceMenu])

      const submitLink = useCallback(async ({ title, url, app }) => {
        if (!desk) return
        const before = new Set(desk.notes.map((n) => n.id))
        const state = await doOp({ type: 'create-link', workspaceId: desk.id, title, url, app: Boolean(app) })
        if (state) {
          const added = state.desks[desk.id]?.notes.find((n) => !before.has(n.id))
          if (added) {
            markKnownNote(desk.id, added.id)
            revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
          }
          setModal(null)
        }
      }, [desk, doOp, revealRect, markKnownNote])

      const uploadImages = useCallback(async (files, options = {}) => {
        if (!desk || !files || files.length === 0) return false
        const workspaceId = desk.id
        const list = Array.from(files)
        const anchor = options.anchor && Number.isFinite(options.anchor.x) && Number.isFinite(options.anchor.y)
          ? options.anchor
          : null
        let placed = 0
        for (let index = 0; index < list.length; index += 1) {
          const file = list[index]
          if (!file) continue
          if (!IMAGE_TYPES.includes(file.type)) { notify(tt('image.unsupported')); continue }
          if (file.size > MAX_IMAGE_BYTES) { notify(tt('image.tooBig')); continue }
          try {
            const { dataUrl, width, height } = await readImageFile(file)
            const size = imageFrameSize(width, height)
            let name = file.name || tt('image.untitled')
            if (options.pasted) {
              const original = typeof file.name === 'string' ? file.name.trim() : ''
              const generic = original === '' || /^(image|blob|untitled|pasted image)(\.(png|jpe?g|webp|gif))?$/i.test(original)
              name = !generic
                ? original.slice(0, 120)
                : (list.length > 1 ? `${tt('image.pastedName')} ${index + 1}` : tt('image.pastedName'))
            }
            const payload = { workspaceId, name, data: dataUrl, width, height }
            if (anchor) {
              payload.x = Math.round(anchor.x - size.w / 2 + index * 24)
              payload.y = Math.round(anchor.y - size.h / 2 + index * 24)
            }
            const result = await api('image', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(payload),
            })
            applyIncoming(result.state)
            const added = (result.state.desks[workspaceId]?.notes || []).find((entry) => entry.id === result.objectId)
            if (added) {
              markKnownNote(workspaceId, added.id)
              revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
              placed += 1
            }
          } catch (error) {
            notify(tt('image.failed', { message: String((error && error.message) || error) }))
          }
        }
        return placed > 0
      }, [desk, applyIncoming, notify, revealRect, markKnownNote])

      const uploadImage = useCallback((file) => {
        void uploadImages(file ? [file] : [])
      }, [uploadImages])

      /** The right-click menu uses the Clipboard API; ⌘V never needs a permission call. */
      const readClipboardImages = useCallback(async () => {
        const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : null
        const shortcut = pasteShortcutLabel()
        if (!clipboard || typeof clipboard.read !== 'function') {
          notify(tt('image.pasteUnavailable', { shortcut }))
          return []
        }
        let items
        try {
          items = await clipboard.read()
        } catch (error) {
          const name = error && error.name
          if (name === 'NotAllowedError' || name === 'SecurityError') {
            notify(tt('image.pasteDenied', { shortcut }))
          } else {
            notify(tt('image.pasteFailed', { message: String((error && error.message) || error) }))
          }
          return []
        }
        const files = []
        for (const item of Array.isArray(items) ? items : []) {
          if (!item || !Array.isArray(item.types)) continue
          const type = item.types.find((entry) => typeof entry === 'string' && entry.startsWith('image/'))
          if (!type) continue
          try {
            const blob = await item.getType(type)
            if (blob) files.push(new File([blob], '', { type }))
          } catch {}
        }
        if (files.length === 0) notify(tt('image.pasteEmpty'))
        return files
      }, [notify])

      const pasteImageFromClipboard = useCallback(async (anchor) => {
        if (!desk) return
        const files = await readClipboardImages()
        if (files.length === 0) return
        const current = viewRef.current
        const target = anchor || (current ? pasteSceneAnchor(current, lastCanvasPointRef.current) : null)
        await uploadImages(files, { anchor: target, pasted: true })
      }, [desk, readClipboardImages, uploadImages])

      const rememberCanvasPoint = (event) => {
        if (!event || event.pointerType === 'touch') return
        const stage = stageRef.current
        if (!stage) return
        const target = event.target
        if (target && typeof target.closest === 'function'
          && target.closest('.omd-dock, .omd-chatwin, .omd-dialog, .omd-zoomctl, .omd-tray, .omd-shade, .omd-playmenu, .omd-playmenu-scrim, .omd-tour, .omd-empty, .omd-selclip, .omd-toast')) {
          lastCanvasPointRef.current = null
          return
        }
        const rect = stage.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        if (x < 0 || y < 0 || x > rect.width || y > rect.height) return
        lastCanvasPointRef.current = { x, y }
      }

      const openDeskMenu = (event) => {
        if (!desk || compactChat || event.defaultPrevented) return
        if (modal || (trayOpen && !assistantPinned) || handoffOpenId || iconPicker || workspaceMenu
          || playSheetOpen || playModal || tour || stackOpenId || paperMenuId || selectionClip || deskMenu) return
        if (!isBlankPanTarget(event.target)) return
        try {
          const selection = window.getSelection()
          if (selection && String(selection.toString() || '').trim() !== '') return
        } catch {}
        const stage = stageRef.current
        const current = viewRef.current
        if (!stage || !current) return
        event.preventDefault()
        const rect = stage.getBoundingClientRect()
        const width = 226
        const height = 92
        const left = Math.round(clamp(event.clientX - rect.left, 8, Math.max(8, rect.width - width - 8)))
        const top = Math.round(clamp(event.clientY - rect.top, 8, Math.max(8, rect.height - height - 8)))
        const anchor = scenePointFromStage(current, event.clientX - rect.left, event.clientY - rect.top)
        setDeskMenu({ left, top, anchor })
      }

      // Pasting a picture works wherever the desk has focus — it never steals a
      // text paste from an input, note edit or DSH's own composer.
      useEffect(() => {
        if (!loaded || !deskId || compactChat) return undefined
        if (modal || (trayOpen && !assistantPinned) || handoffOpenId || iconPicker || workspaceMenu
          || playSheetOpen || playModal || tour || stackOpenId || paperMenuId || selectionClip) return undefined
        const onPaste = (event) => {
          const target = event.target
          if (target && typeof target.closest === 'function'
            && target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]')) return
          if (target && target.isContentEditable) return
          const active = document.activeElement
          if (active && active.isContentEditable) return
          const root = rootRef.current
          if (!root) return
          const inside = Boolean((target && typeof root.contains === 'function' && root.contains(target))
            || (active && typeof root.contains === 'function' && root.contains(active)))
          const scoped = deskPasteScope === root
          let single = false
          try { single = document.querySelectorAll('.omd-root').length <= 1 } catch {}
          if (!inside && !scoped && !single) return
          const files = clipboardImageFiles(event.clipboardData)
          if (files.length === 0) return
          event.preventDefault()
          setDeskMenu(null)
          const current = viewRef.current
          const anchor = current ? pasteSceneAnchor(current, lastCanvasPointRef.current) : null
          void uploadImages(files, { anchor, pasted: true })
        }
        window.addEventListener('paste', onPaste, true)
        return () => window.removeEventListener('paste', onPaste, true)
      }, [loaded, deskId, compactChat, modal, trayOpen, assistantPinned, handoffOpenId, iconPicker, workspaceMenu,
        playSheetOpen, playModal, tour, stackOpenId, paperMenuId, selectionClip, uploadImages])

      const quoteNote = useCallback(async (noteId, sessionId) => {
        if (!desk) return
        const note = desk.notes.find((n) => n.id === noteId)
        await doOp({ type: 'add-ref', workspaceId: desk.id, sessionId, noteId })
        focusWindow(sessionId)
        notify(tt('chat.dropRef', { title: note ? noteLabel(note, tt('note.untitled')) : '' }))
      }, [desk, doOp, focusWindow, notify])

      const removeRef = useCallback((sessionId, noteId) => {
        if (deskId) void doOp({ type: 'remove-ref', workspaceId: deskId, sessionId, noteId })
      }, [deskId, doOp])

      const startWindowResize = useCallback((event, win) => {
        if (event.button !== 0 || boxRef.current.w + SESSION_RAIL_W < 1120) return
        event.preventDefault()
        event.stopPropagation()
        focusWindow(win.sessionId)
        winResizeRef.current = { sessionId: win.sessionId, sx: event.clientX, w: win.w }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
      }, [focusWindow])

      const moveWindowResize = useCallback((event) => {
        const resize = winResizeRef.current
        if (!resize) return
        const maxW = maxChatWidth(boxRef.current)
        const nextW = clamp(Math.round(resize.w - (event.clientX - resize.sx)), CHAT_WIN_MIN, maxW)
        setWindows((current) => current.map((win) => {
          if (win.sessionId !== resize.sessionId) return win
          return win.w === nextW && win.wAuto === false ? win : { ...win, w: nextW, wAuto: false }
        }))
      }, [])

      const endWindowResize = useCallback((event) => {
        if (!winResizeRef.current) return
        winResizeRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
      }, [])

      const resetWindowWidth = useCallback((sessionId) => {
        setWindows((current) => current.map((win) => (win.sessionId === sessionId ? { ...win, wAuto: true } : win)))
      }, [])

      const stepWindowWidth = useCallback((sessionId, direction) => {
        setWindows((current) => current.map((win) => {
          if (win.sessionId !== sessionId) return win
          const nextW = clamp(Math.round(win.w) + direction * 24, CHAT_WIN_MIN, maxChatWidth(boxRef.current))
          if (nextW === win.w && win.wAuto === false) return win
          return { ...win, w: nextW, wAuto: false }
        }))
      }, [])

      const adaptWindowContentWidth = useCallback((sessionId, measured) => {
        if (!Number.isFinite(measured)) return
        setWindows((current) => {
          let changed = false
          const next = current.map((win) => {
            if (win.sessionId !== sessionId || win.wAuto === false) return win
            const contentW = Math.max(Number(win.contentW) || 0, measured)
            const fitMax = maxChatWidth(boxRef.current)
            const wanted = Math.min(Math.max(win.w, contentW), fitMax)
            if (wanted === win.w && contentW === win.contentW) return win
            changed = true
            return { ...win, contentW, w: wanted }
          })
          return changed ? next : current
        })
      }, [])

      const openTask = useCallback(async (sessionId) => {
        setTrayOpen(false)
        if (!data) return
        const owner = desks.find((d) => d.sessionIds.includes(sessionId))
        if (!owner) { notify(tt('error.chat', { message: 'session not found' })); return }
        if (owner.id !== deskId) {
          const state = await doOp({ type: 'set-active-workspace', workspaceId: owner.id })
          if (!state) return
        }
        openWindow(sessionId, owner.id)
      }, [data, desks, deskId, doOp, notify, openWindow])

      const unarchiveConversation = useCallback(async (sessionId, title) => {
        if (!sessionId) return
        try {
          if (!workspaces || typeof workspaces.unarchiveSession !== 'function') {
            throw new Error(tt('session.archiveUnavailable'))
          }
          await workspaces.unarchiveSession(sessionId)
          notify(tt('session.unarchived', { title: title || tt('chat.untitled') }))
        } catch (error) {
          notify(tt('session.unarchiveFailed', { message: String((error && error.message) || error) }))
        }
      }, [workspaces, notify])

      /**
       * Archive the native Session from the desk. DSH owns the record and its
       * archive set; this only asks its own Workspace service. A running
       * Session needs the same explicit stop-and-archive confirmation as in
       * DSH's own sidebar.
       */
      const archiveConversation = useCallback(async (sessionId, title, stopActivity = false) => {
        if (!sessionId || archivingSessionId) return false
        if (typeof archiveNativeSession !== 'function') {
          notify(tt('session.archiveUnavailable'))
          return false
        }
        setArchivingSessionId(sessionId)
        try {
          await archiveNativeSession(sessionId, stopActivity ? { stopActivity: true } : undefined)
          setArchiveConfirm((current) => (current && current.sessionId === sessionId ? null : current))
          closeWindow(sessionId)
          const label = title || tt('chat.untitled')
          notify(tt(stopActivity ? 'session.stoppedArchived' : 'session.archived', { title: label }), {
            label: tt('session.unarchive'),
            run: () => { void unarchiveConversation(sessionId, label) },
          })
          return true
        } catch (error) {
          if (!stopActivity && isSessionActiveArchiveError(error)) {
            setArchiveConfirm({ sessionId, title: title || tt('chat.untitled') })
            return false
          }
          notify(tt('session.archiveFailed', { message: String((error && error.message) || error) }))
          return false
        } finally {
          setArchivingSessionId(null)
        }
      }, [archivingSessionId, archiveNativeSession, closeWindow, notify, unarchiveConversation])

      const requestArchiveConversation = useCallback((row) => {
        if (!row || archivingSessionId) return
        if (row.running) {
          setArchiveConfirm({ sessionId: row.sessionId, title: row.title })
          return
        }
        void archiveConversation(row.sessionId, row.title, false)
      }, [archivingSessionId, archiveConversation])

      const moveTaskPaper = useCallback((taskId, x, y) => {
        if (!deskId) return Promise.resolve(null)
        return doOp({ type: 'move-task-paper', workspaceId: deskId, taskId, x, y })
      }, [deskId, doOp])

      const hideTaskPaper = useCallback((taskId) => {
        if (deskId) void doOp({ type: 'hide-task-paper', workspaceId: deskId, taskId })
      }, [deskId, doOp])

      const removeTask = useCallback((ownerDeskId, taskId) => {
        if (ownerDeskId) void doOp({ type: 'delete-task', workspaceId: ownerDeskId, taskId })
      }, [doOp])

      /**
       * Ask the Host to wake the owning DSH Session and continue / retry a task.
       * The Session itself stays the worker; this button only sends its prompt.
       */
      const continueTask = useCallback(async (task, ownerDeskId) => {
        if (!task || !ownerDeskId || retryingTaskId) return
        setRetryingTaskId(task.id)
        try {
          const result = await api('task/retry', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: ownerDeskId, taskId: task.id }),
          })
          applyIncoming(result.state)
          await openTask(task.sessionId)
          notify(tt('task.retryStarted', { title: task.title }))
        } catch (error) {
          notify(tt('task.retryFailed', { message: String((error && error.message) || error) }))
        } finally {
          setRetryingTaskId(null)
        }
      }, [retryingTaskId, applyIncoming, openTask, notify])

      const restoreArchived = useCallback(async (archive) => {
        if (!archive || !archive.workspaceId || restoringArchiveId) return
        const title = archive.title || tt('archived.untitled')
        setRestoringArchiveId(archive.workspaceId)
        try {
          const result = await api('archive/restore', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: archive.workspaceId }),
          })
          applyIncoming(result.state)
          setTrayOpen(false)
          notify(tt('archived.restored', { title }))
        } catch (error) {
          notify(tt('archived.failed', { message: String((error && error.message) || error) }))
        } finally {
          setRestoringArchiveId(null)
        }
      }, [restoringArchiveId, applyIncoming, notify])

      const requestHandoff = useCallback(async (sessionId) => {
        if (!deskId || !sessionId || handoffBusyId) return
        setHandoffBusyId(sessionId)
        try {
          await api('handoff/request', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: deskId, sessionId }),
          })
          notify(tt('handoff.requested'))
        } catch (error) {
          notify(tt('handoff.requestFailed', { message: String((error && error.message) || error) }))
        } finally {
          setHandoffBusyId(null)
        }
      }, [deskId, handoffBusyId, notify])

      const resumeHandoff = useCallback(async (noteId) => {
        if (!deskId || !noteId || resumingHandoffId) return
        const note = desk && desk.notes.find((entry) => entry.id === noteId)
        if (!note || !note.handoff) return
        setResumingHandoffId(noteId)
        try {
          const result = await api('handoff/resume', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: deskId, noteId }),
          })
          applyIncoming(result.state)
          if (typeof result.sessionId === 'string' && result.sessionId !== '') {
            if (contextMode && typeof props.onOpenSession === 'function') props.onOpenSession(result.sessionId)
            else openWindow(result.sessionId, deskId)
          }
          setHandoffOpenId(null)
          notify(tt('handoff.resumed'))
        } catch (error) {
          notify(tt('handoff.resumeFailed', { message: String((error && error.message) || error) }))
        } finally {
          setResumingHandoffId(null)
        }
      }, [deskId, desk, resumingHandoffId, applyIncoming, openWindow, notify, contextMode, props.onOpenSession])

      const openDeliverable = useCallback((noteId) => {
        const note = desk && desk.notes.find((entry) => entry.id === noteId)
        if (note) revealRect({ x: note.x, y: note.y, w: note.w, h: note.h })
        setFocusNoteId(noteId)
      }, [desk, revealRect])

      // ------------------------------------------------ 新玩法：状态与动作

      deskLatestRef.current = desk
      const dueList = desk ? dueReminders(desk.notes, new Date(dueTick)) : []
      const dueIds = new Set(dueList.map((note) => note.id))
      const dueSignature = dueList.map((note) => note.id + '@' + (note.reminder && note.reminder.at)).join('|')
      const paperMenuNote = paperMenuId && desk
        ? (desk.notes.find((note) => note.id === paperMenuId) || null)
        : null
      const menuLeft = paperMenuNote
        ? clamp(Math.round(offsetX + (paperMenuNote.x + paperMenuNote.w) * scale - 232), 8, Math.max(8, box.w - 246))
        : 0
      const menuTop = paperMenuNote
        ? clamp(Math.round(offsetY + (paperMenuNote.y + 36) * scale), 54, Math.max(54, box.h - 336))
        : 0
      const tourSteps = tour && desk
        ? tour.ids.map((id) => desk.notes.find((note) => note.id === id)).filter((note) => Boolean(note) && isCanvasItem(note))
        : []
      const tourIndex = tour ? (Number.isInteger(tour.index) ? tour.index : 0) : -1
      const tourTargetId = tour && tourSteps.length > 0
        ? tourSteps[Math.min(Math.max(tourIndex, 0), tourSteps.length - 1)].id
        : null
      const tourIdsKey = tour ? tour.ids.join('|') : ''
      const highlightIds = new Set(highlight ? highlight.ids : [])
      const highlightKey = activity && activity.highlight && Array.isArray(activity.highlight.noteIds)
        ? String(activity.highlight.at || '') + '|' + activity.highlight.noteIds.join(',')
        : ''
      const stackSheet = stackOpenId && desk
        ? (desk.notes.find((note) => note.id === stackOpenId && objectKind(note) === 'stack') || null)
        : null
      const stackMembersForSheet = stackSheet ? stackMembers(desk, stackSheet) : []
      const paperNotes = canvasNotes.filter((note) => objectKind(note) === 'note')
      const stackablePapers = canvasNotes.filter((note) => {
        const kind = objectKind(note)
        return kind !== 'zone' && kind !== 'stack' && !note.stackedInto
      })
      const imageNotes = canvasNotes.filter((note) => objectKind(note) === 'image')
      const imagesById = {}
      for (const image of imageNotes) imagesById[image.id] = { id: image.id, name: image.name || tt('image.untitled') }
      const zoneCounts = new Map()
      for (const note of canvasNotes) {
        if (objectKind(note) === 'zone') zoneCounts.set(note.id, zoneMembers(canvasNotes, note).length)
      }
      const clipSessionOptions = desk
        ? desk.sessionIds.map((sessionId) => {
            const summary = summaries[sessionId]
            return { id: sessionId, title: (summary && summary.displayTitle) || tt('paper.sessionFallback'), available: true }
          })
        : []

      useEffect(() => {
        const timer = window.setInterval(() => setDueTick(Date.now()), 15000)
        return () => window.clearInterval(timer)
      }, [])
      useEffect(() => { setDueTick(Date.now()) }, [data])

      const ackReminder = useCallback(async (noteId) => {
        if (!deskId) return false
        const state = await doOp({ type: 'ack-reminder', workspaceId: deskId, noteId })
        if (state) notify(tt('reminder.acked'))
        return Boolean(state)
      }, [deskId, doOp, notify])

      const openPlaySheet = useCallback(() => {
        setTrayOpen(false)
        setStackOpenId(null)
        setPaperMenuId(null)
        setSelectionClip(null)
        closeIconPicker(false)
        closeWorkspaceMenu(false)
        setPlaySheetOpen(true)
      }, [closeIconPicker, closeWorkspaceMenu])

      useEffect(() => {
        if (!deskId) return
        if (dueList.length === 0) {
          try { window.localStorage.removeItem(REMINDER_SEEN_KEY) } catch {}
          return
        }
        let seen = {}
        try { seen = JSON.parse(window.localStorage.getItem(REMINDER_SEEN_KEY) || '{}') || {} } catch { seen = {} }
        if (!seen || typeof seen !== 'object') seen = {}
        const fresh = dueList.filter((note) => seen[note.id] !== note.reminder.at)
        const next = {}
        for (const note of dueList) next[note.id] = note.reminder.at
        try { window.localStorage.setItem(REMINDER_SEEN_KEY, JSON.stringify(next)) } catch {}
        if (fresh.length === 0) return
        const first = fresh[0]
        const title = noteTitleClient(first)
        const message = fresh.length > 1
          ? tt('reminder.dueToastMore', { title, n: fresh.length - 1 })
          : tt('reminder.dueToast', { title })
        notify('⏰ ' + message, {
          label: tt('reminder.ack'),
          run: () => { void ackReminder(first.id) },
        })
      }, [dueSignature, deskId, notify, ackReminder])

      useEffect(() => {
        if (highlightKey === '') {
          setHighlight((current) => (current ? null : current))
          return undefined
        }
        const raw = activity && activity.highlight ? activity.highlight : null
        if (!raw || !Array.isArray(raw.noteIds)) return undefined
        const ids = raw.noteIds.filter((id) => typeof id === 'string' && id !== '')
        if (ids.length === 0) return undefined
        const at = String(raw.at || '')
        const stamp = Date.parse(at)
        if (Number.isFinite(stamp) && Math.abs(Date.now() - stamp) > 20000) return undefined
        const key = at || ids.join('|')
        setHighlight({ ids, at: key })
        const currentDesk = deskLatestRef.current
        if (currentDesk) {
          const target = currentDesk.notes.find((note) => ids.includes(note.id))
          if (target) revealRect({ x: target.x, y: target.y, w: target.w, h: target.h })
        }
        const timer = window.setTimeout(() => {
          setHighlight((current) => (current && current.at === key ? null : current))
        }, 2400)
        return () => window.clearTimeout(timer)
      }, [highlightKey, revealRect])

      useEffect(() => {
        if (!tour) return
        const count = tourSteps.length
        if (count === 0) { setTour(null); return }
        if ((tour.index || 0) > count - 1) setTour((current) => (current ? { ...current, index: count - 1 } : current))
      }, [tour, tourSteps.length])

      useEffect(() => {
        if (!tourTargetId) return
        const currentDesk = deskLatestRef.current
        if (!currentDesk) return
        const target = currentDesk.notes.find((note) => note.id === tourTargetId)
        if (target) revealRect({ x: target.x, y: target.y, w: target.w, h: target.h })
      }, [tourTargetId, tourIndex, tourIdsKey, revealRect])

      useEffect(() => {
        if (playSheetOpen || playModal || tour || stackOpenId) {
          setPaperMenuId(null)
          setSelectionClip(null)
          setStackRenameId(null)
        }
      }, [playSheetOpen, playModal, tour, stackOpenId])

      useEffect(() => {
        if (paperMenuId && !(desk && desk.notes.some((note) => note.id === paperMenuId))) setPaperMenuId(null)
      }, [paperMenuId, desk])
      useEffect(() => {
        if (stackOpenId && !stackSheet) setStackOpenId(null)
      }, [stackOpenId, stackSheet])

      useEffect(() => {
        if (!paperMenuId || typeof document === 'undefined') return undefined
        const onDown = (event) => {
          const target = event.target
          if (target && typeof target.closest === 'function' && target.closest('.omd-playmenu, .omd-morebtn')) return
          setPaperMenuId(null)
        }
        document.addEventListener('pointerdown', onDown, true)
        return () => document.removeEventListener('pointerdown', onDown, true)
      }, [paperMenuId])

      useEffect(() => {
        if (!paperMenuId && !selectionClip) return undefined
        const onKey = (event) => {
          if (event.key !== 'Escape' || event.defaultPrevented) return
          if (paperMenuId) { setPaperMenuId(null); return }
          if (selectionClip) setSelectionClip(null)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [paperMenuId, selectionClip])

      // Scratch notes never survive a page leave; tell the Host before the tab goes.
      useEffect(() => {
        if (typeof window === 'undefined') return undefined
        const cleanup = () => {
          try {
            const current = deskLatestRef.current
            if (!current || !Array.isArray(current.notes)) return
            if (!current.notes.some((note) => note.scratch === true)) return
            const payload = JSON.stringify({ type: 'purge-scratch', workspaceId: current.id })
            const url = API_BASE + '/op'
            if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function'
              && typeof Blob === 'function') {
              const blob = new Blob([payload], { type: 'application/json' })
              if (navigator.sendBeacon(url, blob)) return
            }
            fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload, keepalive: true }).catch(() => {})
          } catch {}
        }
        window.addEventListener('pagehide', cleanup)
        window.addEventListener('beforeunload', cleanup)
        return () => {
          window.removeEventListener('pagehide', cleanup)
          window.removeEventListener('beforeunload', cleanup)
        }
      }, [])

      const copyPrompt = useCallback(async (text) => {
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(text)
            notify(tt('play.copied'))
            return
          }
          throw new Error('clipboard unavailable')
        } catch {
          try {
            if (typeof document === 'undefined') throw new Error('no document')
            const area = document.createElement('textarea')
            area.value = text
            area.setAttribute('readonly', '')
            area.style.position = 'fixed'
            area.style.opacity = '0'
            document.body.appendChild(area)
            area.select()
            const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false
            area.remove()
            if (ok) { notify(tt('play.copied')); return }
          } catch {}
          notify(tt('play.copyFailed'))
        }
      }, [notify])

      const runCreate = useCallback(async (payload, options = {}) => {
        if (!desk) return null
        const ownerId = desk.id
        const before = new Set(desk.notes.map((note) => note.id))
        const state = await doOp({ ...payload, workspaceId: ownerId })
        if (!state) return null
        const nextDesk = state.desks && state.desks[ownerId] ? state.desks[ownerId] : null
        const added = nextDesk ? (nextDesk.notes.find((note) => !before.has(note.id)) || null) : null
        if (added) {
          markKnownNote(ownerId, added.id)
          revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
          if (options.focus) setFocusNoteId(added.id)
        }
        return { state, added }
      }, [desk, doOp, markKnownNote, revealRect])

      const startTour = useCallback(() => {
        if (!desk) return
        const steps = tourOrder(canvasNotes)
        if (steps.length === 0) { notify(tt('tour.empty')); return }
        setPaperMenuId(null)
        setTour({ ids: steps.map((note) => note.id), index: 0 })
      }, [desk, canvasNotes, notify])

      const playAction = useCallback((action) => {
        setPlaySheetOpen(false)
        setPaperMenuId(null)
        if (!desk) return
        if (action === 'receipt-decision' || action === 'receipt-acceptance') {
          const decision = action === 'receipt-decision'
          const payload = decision
            ? {
                type: 'create-receipt', kind: 'decision',
                title: tt('play.receipt.sampleTitle'), prompt: tt('play.receipt.samplePrompt'),
                options: [tt('play.receipt.optionA'), tt('play.receipt.optionB')],
              }
            : {
                type: 'create-receipt', kind: 'acceptance',
                title: tt('play.receipt.acceptTitle'), prompt: tt('play.receipt.acceptPrompt'),
              }
          void runCreate(payload).then((result) => {
            if (result) notify(tt(decision ? 'play.placed.receipt' : 'play.placed.acceptance'))
          })
          return
        }
        if (action === 'live') {
          void runCreate({
            type: 'create-live', title: tt('play.live.sampleTitle'), prompt: tt('play.live.samplePrompt'),
            body: tt('play.live.sampleBody'), cadence: 'daily', time: '09:00', weekday: 1, auto: true,
          }).then((result) => { if (result) notify(tt('play.placed.live')) })
          return
        }
        if (action === 'zone') {
          void runCreate({ type: 'create-zone', title: tt('play.zone.sampleTitle'), color: 0 }).then((result) => {
            if (result) notify(tt('play.placed.zone'))
          })
          return
        }
        if (action === 'scratch') {
          void runCreate({ type: 'create-scratch', body: '' }, { focus: true }).then((result) => {
            if (result) notify(tt('play.placed.scratch'))
          })
          return
        }
        if (action === 'reminder') { setPlayModal({ kind: 'reminder', noteId: null }); return }
        if (action === 'stack') { setPlayModal({ kind: 'stack', noteIds: [] }); return }
        if (action === 'clip') {
          setPlayModal({ kind: 'clip', initial: { quote: '', sourceLabel: '', sessionId: '', sourceKind: 'manual' } })
          return
        }
        if (action === 'files') { setPlayModal({ kind: 'files' }); return }
        if (action === 'sketch') { setPlayModal({ kind: 'sketch' }); return }
        if (action === 'marks') { setPlayModal({ kind: 'marks', noteId: null }); return }
        if (action === 'compare') {
          setPlayModal({ kind: 'compare', initial: { mode: 'text', before: '', after: '' } })
          return
        }
        if (action === 'resurface') { setPlayModal({ kind: 'resurface' }); return }
        if (action === 'postcard') { setPlayModal({ kind: 'postcard' }); return }
        if (action === 'tour') startTour()
      }, [desk, runCreate, notify, startTour])

      const togglePaperMenu = useCallback((note) => {
        if (!note) return
        setSelectionClip(null)
        setPaperMenuId((current) => (current === note.id ? null : note.id))
      }, [])
      const closePaperMenu = useCallback(() => setPaperMenuId(null), [])

      const setMarksFor = useCallback(async (noteId, patch) => {
        if (!deskId) return false
        const state = await doOp({ type: 'set-marks', workspaceId: deskId, noteId, marks: patch })
        return Boolean(state)
      }, [deskId, doOp])

      const clearReminderFor = useCallback(async (noteId) => {
        if (!deskId) return false
        const state = await doOp({ type: 'clear-reminder', workspaceId: deskId, noteId })
        if (state) notify(tt('reminder.cleared'))
        return Boolean(state)
      }, [deskId, doOp, notify])

      const openReminderFor = useCallback((note) => {
        setPaperMenuId(null)
        setPlayModal({ kind: 'reminder', noteId: note ? note.id : null })
      }, [])

      const openStackFrom = useCallback((note) => {
        setPaperMenuId(null)
        setPlayModal({ kind: 'stack', noteIds: note ? [note.id] : [] })
      }, [])

      const openClipFrom = useCallback((note) => {
        setPaperMenuId(null)
        if (!note) {
          setPlayModal({ kind: 'clip', initial: { quote: '', sourceLabel: '', sessionId: '', sourceKind: 'manual' } })
          return
        }
        setPlayModal({
          kind: 'clip',
          initial: {
            quote: paperPreview(note, 120),
            sourceLabel: noteTitleClient(note, 60),
            sourceKind: 'note',
            noteId: note.id,
          },
        })
      }, [])

      const openCompareFrom = useCallback((note) => {
        setPaperMenuId(null)
        if (!note) {
          setPlayModal({ kind: 'compare', initial: { mode: 'text', before: '', after: '' } })
          return
        }
        if (objectKind(note) === 'image') {
          const others = canvasNotes.filter((entry) => objectKind(entry) === 'image' && entry.id !== note.id)
          setPlayModal({
            kind: 'compare',
            initial: { mode: 'image', beforeImageId: note.id, afterImageId: others[0] ? others[0].id : '' },
          })
          return
        }
        setPlayModal({ kind: 'compare', initial: { mode: 'text', before: paperPreview(note, 600), after: '' } })
      }, [canvasNotes])

      const submitClip = useCallback(async (payload) => {
        if (!desk) return false
        const ownerId = desk.id
        const before = new Set(desk.notes.map((note) => note.id))
        const state = await doOp({ type: 'create-clip', workspaceId: ownerId, ...payload })
        if (!state) return false
        const nextDesk = state.desks && state.desks[ownerId] ? state.desks[ownerId] : null
        const added = nextDesk ? nextDesk.notes.find((note) => !before.has(note.id)) : null
        if (added) {
          markKnownNote(ownerId, added.id)
          revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
        }
        setPlayModal(null)
        notify(tt('clip.created'))
        return true
      }, [desk, doOp, markKnownNote, revealRect, notify])

      const submitCompare = useCallback(async (payload) => {
        if (!desk) return false
        const ownerId = desk.id
        const before = new Set(desk.notes.map((note) => note.id))
        const state = await doOp({ type: 'create-compare', workspaceId: ownerId, ...payload })
        if (!state) return false
        const nextDesk = state.desks && state.desks[ownerId] ? state.desks[ownerId] : null
        const added = nextDesk ? nextDesk.notes.find((note) => !before.has(note.id)) : null
        if (added) {
          markKnownNote(ownerId, added.id)
          revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
        }
        setPlayModal(null)
        notify(tt('compare.created'))
        return true
      }, [desk, doOp, markKnownNote, revealRect, notify])

      const submitStack = useCallback(async ({ title, noteIds }) => {
        if (!desk) return false
        const ownerId = desk.id
        const before = new Set(desk.notes.map((note) => note.id))
        const state = await doOp({ type: 'create-stack', workspaceId: ownerId, title, noteIds })
        if (!state) return false
        const nextDesk = state.desks && state.desks[ownerId] ? state.desks[ownerId] : null
        const added = nextDesk ? nextDesk.notes.find((note) => !before.has(note.id)) : null
        if (added) {
          markKnownNote(ownerId, added.id)
          revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
        }
        setPlayModal(null)
        const count = Array.isArray(noteIds) ? noteIds.length : 0
        notify(count === 1 ? tt('stack.createdOne') : tt('stack.created', { n: count }))
        return true
      }, [desk, doOp, markKnownNote, revealRect, notify])

      const submitReminder = useCallback(async (payload) => {
        if (!deskId) return false
        const state = await doOp({ type: 'set-reminder', workspaceId: deskId, noteId: payload.noteId, at: payload.at, text: payload.text })
        if (!state) return false
        setPlayModal(null)
        setDueTick(Date.now())
        notify(tt('reminder.set', { time: reminderTimeLabel(payload.at) }))
        return true
      }, [deskId, doOp, notify])

      const submitMarks = useCallback(async (noteId, marks) => {
        if (!deskId) return false
        const state = await doOp({ type: 'set-marks', workspaceId: deskId, noteId, marks })
        if (!state) return false
        setPlayModal(null)
        notify(tt('marks.dialog.saved'))
        return true
      }, [deskId, doOp, notify])

      const restoreFromResurface = useCallback(async (noteId) => {
        if (!deskId || !desk) return false
        const note = desk.notes.find((entry) => entry.id === noteId) || null
        const state = await doOp({ type: 'restore-note', workspaceId: deskId, noteId })
        if (!state) return false
        const nextDesk = state.desks && state.desks[deskId] ? state.desks[deskId] : null
        const restored = nextDesk ? nextDesk.notes.find((entry) => entry.id === noteId) : null
        if (restored) {
          markKnownNote(deskId, restored.id)
          revealRect({ x: restored.x, y: restored.y, w: restored.w, h: restored.h })
          setFocusNoteId(restored.id)
        }
        setPlayModal(null)
        notify(tt('resurface.restored', { title: note ? noteTitleClient(note) : '' }))
        return true
      }, [deskId, desk, doOp, markKnownNote, revealRect, notify])

      const revealFromResurface = useCallback((noteId) => {
        if (!desk) return
        const note = desk.notes.find((entry) => entry.id === noteId)
        if (note) {
          revealRect({ x: note.x, y: note.y, w: note.w, h: note.h })
          setFocusNoteId(note.id)
        }
        setPlayModal(null)
      }, [desk, revealRect])

      const submitSketch = useCallback(async ({ dataUrl, width, height, name }) => {
        if (!desk) return false
        const ownerId = desk.id
        const before = new Set(desk.notes.map((note) => note.id))
        try {
          const result = await api('image', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: ownerId, name, data: dataUrl, width, height }),
          })
          applyIncoming(result.state)
          const nextDesk = result.state.desks && result.state.desks[ownerId] ? result.state.desks[ownerId] : null
          const added = nextDesk ? nextDesk.notes.find((note) => !before.has(note.id)) : null
          if (added) {
            markKnownNote(ownerId, added.id)
            revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
          }
          setPlayModal(null)
          notify(tt('sketch.saved'))
          return true
        } catch (error) {
          notify(tt('sketch.failed', { message: String((error && error.message) || error) }))
          return false
        }
      }, [desk, applyIncoming, markKnownNote, revealRect, notify])

      const revealFile = useCallback(async (note, mode = 'reveal') => {
        if (!deskId || !note) return 'failed'
        try {
          await api('file/reveal', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: deskId, objectId: note.id, mode: mode === 'open' ? 'open' : 'reveal' }),
          })
          return true
        } catch (error) {
          const message = String((error && error.message) || error)
          notify(tt('file.revealFailed', { message }))
          return /不存在|找不到|不在|missing|not found|ENOENT|丢失/i.test(message) ? 'missing' : 'failed'
        }
      }, [deskId, notify])

      const pickFile = useCallback(async (path) => {
        if (!desk) return false
        const ownerId = desk.id
        const before = new Set(desk.notes.map((note) => note.id))
        try {
          const result = await api('file/add', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: ownerId, path }),
          })
          applyIncoming(result.state)
          const nextDesk = result.state.desks && result.state.desks[ownerId] ? result.state.desks[ownerId] : null
          const added = nextDesk ? nextDesk.notes.find((note) => !before.has(note.id)) : null
          if (added) {
            markKnownNote(ownerId, added.id)
            revealRect({ x: added.x, y: added.y, w: added.w, h: added.h })
          }
          setPlayModal(null)
          notify(tt('file.added', { name: added ? (added.name || path) : path }))
          return true
        } catch (error) {
          notify(tt('file.addFailed', { message: String((error && error.message) || error) }))
          return false
        }
      }, [desk, applyIncoming, markKnownNote, revealRect, notify])

      const respondReceipt = useCallback(async (noteId, response) => {
        if (!deskId) return false
        try {
          const result = await api('receipt/respond', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: deskId, noteId, ...response }),
          })
          applyIncoming(result.state)
          notify(result.sent ? tt('receipt.sentToast') : tt('receipt.recordedToast'))
          return true
        } catch (error) {
          notify(tt('receipt.failedToast', { message: String((error && error.message) || error) }))
          return false
        }
      }, [deskId, applyIncoming, notify])

      const refreshLive = useCallback(async (noteId) => {
        if (!deskId) return false
        try {
          const result = await api('live/refresh', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: deskId, noteId }),
          })
          applyIncoming(result.state)
          setDueTick(Date.now())
          notify(tt('live.refreshSent'))
          return true
        } catch (error) {
          notify(tt('live.refreshFailed', { message: String((error && error.message) || error) }))
          return false
        }
      }, [deskId, applyIncoming, notify])

      const openClipSession = useCallback((sessionId) => {
        if (!desk || !sessionId || !desk.sessionIds.includes(sessionId)) return
        if (contextMode && typeof props.onOpenSession === 'function') { props.onOpenSession(sessionId); return }
        openWindow(sessionId, desk.id)
      }, [desk, contextMode, props.onOpenSession, openWindow])

      const revealNoteById = useCallback((noteId) => {
        if (!desk) return
        const note = desk.notes.find((entry) => entry.id === noteId)
        if (note) {
          revealRect({ x: note.x, y: note.y, w: note.w, h: note.h })
          setFocusNoteId(note.id)
        }
      }, [desk, revealRect])

      const quoteMany = useCallback(async (ids, sessionId) => {
        if (!desk) return
        const unique = Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === 'string' && id !== ''))] : []
        if (unique.length === 0) { notify(tt('stack.quoteEmpty')); return }
        const state = await doOp({ type: 'add-refs', workspaceId: desk.id, sessionId, noteIds: unique })
        if (!state) return
        focusWindow(sessionId)
        notify(tt('stack.quoted', { n: unique.length }))
      }, [desk, doOp, focusWindow, notify])

      const unstackNote = useCallback(async (stackId) => {
        if (!deskId || !desk) return
        const stack = desk.notes.find((entry) => entry.id === stackId) || null
        const title = stack ? noteTitleClient(stack) : ''
        const count = stack ? stackMembers(desk, stack).length : 0
        const state = await doOp({ type: 'unstack', workspaceId: deskId, noteId: stackId })
        if (!state) return
        setStackOpenId((current) => (current === stackId ? null : current))
        setPaperMenuId(null)
        notify(tt('stack.untied', { title, n: count }))
      }, [deskId, desk, doOp, notify])

      const openStackSheet = useCallback((stackId) => {
        setPaperMenuId(null)
        if (stackId) setStackOpenId(stackId)
      }, [])

      const startRenameStack = useCallback((stack) => {
        setPaperMenuId(null)
        if (stack && stack.id) setStackRenameId(stack.id)
      }, [])
      const endRenameStack = useCallback(() => setStackRenameId(null), [])

      const keepScratch = useCallback(async (noteId, body) => {
        if (!deskId || !desk) return
        const note = desk.notes.find((entry) => entry.id === noteId)
        if (!note || note.scratch !== true) return
        if (typeof body === 'string' && body !== note.body) {
          const patched = await doOp({ type: 'update-note', workspaceId: deskId, noteId, patch: { body } })
          if (!patched) return
        }
        const state = await doOp({ type: 'keep-scratch', workspaceId: deskId, noteId })
        if (state) notify(tt('scratch.kept'))
      }, [deskId, desk, doOp, notify])

      const handleRootMouseUp = (event) => {
        if (playModal || playSheetOpen || tour || stackOpenId || paperMenuId) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('.omd-selclip')) return
        const chat = target && typeof target.closest === 'function' ? target.closest('.omd-chatwin') : null
        if (!chat) { setSelectionClip((current) => (current ? null : current)); return }
        if (typeof window.getSelection !== 'function') return
        const selection = window.getSelection()
        if (!selection || selection.isCollapsed || !selection.rangeCount) {
          setSelectionClip((current) => (current ? null : current))
          return
        }
        const text = String(selection.toString() || '').trim()
        if (text === '') { setSelectionClip((current) => (current ? null : current)); return }
        if (text.length > 1200) {
          notify(tt('clip.selectionTooLong'))
          setSelectionClip(null)
          return
        }
        let rect = null
        try { rect = selection.getRangeAt(0).getBoundingClientRect() } catch {}
        const root = rootRef.current
        if (!root) return
        const rootRect = root.getBoundingClientRect()
        const hasRect = rect && (rect.width > 0 || rect.height > 0)
        const x = hasRect
          ? clamp(rect.left - rootRect.left + Math.min(rect.width, 220) / 2, 92, Math.max(92, rootRect.width - 92))
          : rootRect.width / 2
        const y = hasRect ? Math.max(10, rect.top - rootRect.top - 42) : 84
        setSelectionClip({
          quote: text.slice(0, 1200),
          sessionId: chat.getAttribute('data-session-id') || '',
          x: Math.round(x),
          y: Math.round(y),
        })
      }

      const openClipFromSelection = () => {
        const clip = selectionClip
        if (!clip) return
        const sessionId = clip.sessionId || ''
        const summary = sessionId && summaries[sessionId] ? summaries[sessionId] : null
        const sessionTitle = summary && summary.displayTitle ? summary.displayTitle : ''
        try {
          const selection = window.getSelection()
          if (selection && typeof selection.removeAllRanges === 'function') selection.removeAllRanges()
        } catch {}
        setSelectionClip(null)
        setPlayModal({
          kind: 'clip',
          initial: {
            quote: clip.quote,
            sourceLabel: sessionTitle,
            sourceKind: sessionId ? 'session' : 'manual',
            sessionId: sessionId || undefined,
          },
        })
      }

      const revealFocus = (event) => {
        const target = event.target
        if (!target || typeof target.closest !== 'function') return
        const noteEl = target.closest('[data-note-id]')
        if (noteEl) {
          const note = desk && desk.notes.find((entry) => entry.id === noteEl.getAttribute('data-note-id'))
          if (note) revealRect({ x: note.x, y: note.y, w: note.w, h: note.h })
          return
        }
      }

      const onDoubleClick = (event) => {
        if (contextMode) return
        if (Date.now() < suppressClickUntilRef.current) return
        const target = event.target
        if (target && typeof target.closest === 'function'
          && target.closest('button, input, textarea, a, .omd-note, .omd-taskpaper, .omd-sessioncard, .omd-chatwin, .omd-dock, .omd-dialog, .omd-shade, .omd-zoomctl, .omd-tray, .omd-assist, .omd-zone, .omd-tour, .omd-playmenu, .omd-playmenu-scrim, .omd-selclip')) return
        if (!desk) return
        void newChatWindow()
      }

      if (!data) {
        return h('div', { className: 'omd-root', ref: rootRef },
          h('style', null, CSS),
          h('div', { className: 'omd-ui omd-loading', role: 'status' },
            h('div', { className: 'omd-skeleton', 'aria-hidden': true },
              h('span', { className: 'omd-skeleton-note a' }),
              h('span', { className: 'omd-skeleton-note b' }),
              h('span', { className: 'omd-skeleton-note c' }),
            ),
            h('span', null, loadError ? tt('error.load', { message: loadError }) : tt('loading')),
          ),
        )
      }

      if (!desk) {
        if (contextMode) {
          return h('div', { className: 'omd-root is-context', ref: rootRef },
            h('style', null, CSS),
            h('div', { className: 'omd-ui omd-empty', role: 'status' },
              h('h2', { className: 'omd-empty-title' }, tt('context.missingTitle')),
              h('p', { className: 'omd-empty-lede' }, tt('context.missingBody')),
            ),
          )
        }
        return h('div', { className: 'omd-root', ref: rootRef },
          h('style', null, CSS),
          h('header', { className: 'omd-ui omd-top' },
            h('div', { className: 'omd-brand', role: 'img', 'aria-label': tt('brand.name'), title: tt('brand.name') },
              h(BrandMark, { size: 36 }),
            ),
          ),
          h('main', { className: 'omd-stage' },
            h('div', { className: 'omd-ui omd-empty', role: 'status' },
              h('h2', { className: 'omd-empty-title' },
                tt(!workspacesReady ? 'workspaces.loading' : 'workspaces.emptyTitle')),
              workspacesReady ? h('p', { className: 'omd-empty-lede' }, tt('workspaces.emptyBody')) : null,
            ),
          ),
        )
      }

      const memories = Array.isArray(data.memories) ? data.memories : []
      const deskMemory = Array.isArray(desk.memory)
        ? [...desk.memory].sort((a, b) => (Date.parse(b.updatedAt) || Date.parse(b.createdAt) || 0) - (Date.parse(a.updatedAt) || Date.parse(a.createdAt) || 0))
        : []
      // Task completion logs belong to 「最近做成」, not to the memory book.
      // Legacy logs stay in desk.memory for Agent search and progress details.
      const memoryBook = deskMemory.filter((entry) => entry?.source?.kind !== 'task')
      const legacyTaskMemories = new Map(deskMemory.filter((entry) => entry?.source?.kind === 'task' && entry.source.id).map((entry) => [entry.source.id, entry]))
      const taskViewMap = new Map((desk.tasks || []).map((task) => [task.id, task]))
      const progressDetailFor = (entry) => {
        const task = taskViewMap.get(entry.taskId) || null
        const legacy = legacyTaskMemories.get(entry.taskId) || null
        const deliverable = task && task.deliverableNoteId
          ? (desk.notes.find((item) => item.id === task.deliverableNoteId && !item.archivedAt && objectKind(item) === 'note') || null)
          : null
        return {
          summary: progressDetailText(entry, legacy, task),
          taskTitle: entry.title || (task && task.title) || '',
          deliverable: deliverable ? { id: deliverable.id, title: noteTitleClient(deliverable) } : null,
        }
      }
      const remembered = [...memories].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
      const memoryWords = memoryQuery.trim()
      const searchingMemory = memoryWords !== ''
      const matchedDeskMemory = searchingMemory ? filterMemories(memoryBook, memoryWords) : memoryBook
      const matchedRemembered = searchingMemory ? filterMemories(remembered, memoryWords) : remembered
      const shownDeskMemory = searchingMemory || showAllMemory
        ? matchedDeskMemory
        : matchedDeskMemory.slice(0, MEMORY_FIRST_PAGE)
      const shownRemembered = searchingMemory || showAllRemembered
        ? matchedRemembered
        : matchedRemembered.slice(0, MEMORY_FIRST_PAGE)
      const memoryMatchTotal = matchedDeskMemory.length + matchedRemembered.length
      const forgetDeskMemoryEntry = (entry) => {
        const workspaceId = desk.id
        void doOp({ type: 'forget-desk-memory', workspaceId, id: entry.id }).then((next) => {
          if (!next) return
          notify(tt('memory.forgotten'), {
            label: tt('memory.undo'),
            run: () => {
              void doOp({ type: 'restore-desk-memory', workspaceId, entry }).then((restored) => {
                if (restored) notify(tt('memory.restored'))
              })
            },
          })
        })
      }
      const forgetRememberedThing = (memory) => {
        void doOp({ type: 'forget-memory', id: memory.id }).then((next) => {
          if (!next) return
          notify(tt('memory.forgottenLong'), {
            label: tt('memory.undo'),
            run: () => {
              void doOp({ type: 'remember', text: memory.text }).then((restored) => {
                if (restored) notify(tt('memory.restored'))
              })
            },
          })
        })
      }
      const archivedDesks = Object.values(data.archivedDesks || {})
        .filter((entry) => entry && typeof entry.workspaceId === 'string')
        .sort((a, b) => (Date.parse(b.archivedAt) || 0) - (Date.parse(a.archivedAt) || 0))
      const refsOf = (sessionId) => (desk.refs?.[sessionId] ?? []).map((id) => desk.notes.find((n) => n.id === id)).filter(Boolean)
      const noteCount = canvasNotes.filter((note) => clientNoteRole(note) === 'note').length
      const countLabel = noteCount === canvasNotes.length
        ? tt('top.notes', { n: canvasNotes.length })
        : tt('top.objects', { n: canvasNotes.length })
      // A draft shows "writing" only while the conversation that owns it is running.
      // The sessions store is authoritative here: a closed window resets its local status
      // even though the DSH Session keeps running in the background.
      const writingFor = (note) => {
        if (!note.draft) return false
        const sid = note.draftSessionId
        if (!sid) return false
        return sessionRunning(sid)
      }

      return h('div', {
        className: 'omd-root' + (contextMode ? ' is-context' : '') + (trayOpen ? (assistantPinned ? ' is-assist-pinned' : ' is-assist-drawer') : ''),
        ref: rootRef,
        onMouseUp: handleRootMouseUp,
        onPointerDownCapture: (event) => {
          deskPasteScope = rootRef.current
          if (deskMenu && event.target && typeof event.target.closest === 'function'
            && !event.target.closest('.omd-deskmenu')) setDeskMenu(null)
        },
        onPointerEnter: () => { deskPasteScope = rootRef.current },
        onFocusCapture: () => { deskPasteScope = rootRef.current },
      },
        h('style', null, CSS),
        contextMode ? h('header', { className: 'omd-ui omd-ctxbar', 'aria-label': tt('context.aria') },
          h('div', { className: 'omd-ctxheading' },
            h('span', { className: 'omd-ctxglyph', 'aria-hidden': true }, h(DeskIcon, { size: 16 })),
            h('span', { className: 'omd-ctxtitle' }, tt('context.title')),
            h('span', { className: 'omd-ctxcount' }, countLabel),
          ),
          h('div', { className: 'omd-ctxactions' },
            h('button', {
              type: 'button', className: 'omd-ctxexpand omd-ctxplay', title: tt('play.hint'),
              'aria-haspopup': 'dialog', 'aria-expanded': playSheetOpen ? 'true' : 'false',
              'aria-label': tt('play.label'),
              onClick: openPlaySheet,
            }, h(SparkIcon, { size: 12 }), tt('play.label')),
            h('button', {
              type: 'button', className: 'omd-ctxexpand omd-ctxassistant', title: tt('tray.hint'),
              'aria-expanded': trayOpen ? 'true' : 'false', 'aria-controls': 'omd-assistant',
              'aria-label': tt('assist.aria'),
              onClick: () => {
                if (trayOpen) { setTrayOpen(false); return }
                setPlaySheetOpen(false)
                if (iconPicker) closeIconPicker(false)
                if (workspaceMenu) closeWorkspaceMenu(false)
                setTrayOpen(true)
              },
            }, h(BookmarkIcon, { size: 12 }), tt('tray.label'),
              attentionCount > 0 ? h('span', { className: 'omd-ctxbadge' }, String(attentionCount)) : null),
            h('button', {
              type: 'button', className: 'omd-handoff-btn', disabled: Boolean(contextSessionId && handoffBusyId === contextSessionId),
              title: tt('handoff.requestHint'),
              onClick: () => { if (contextSessionId) void requestHandoff(contextSessionId) },
            }, contextSessionId && handoffBusyId === contextSessionId ? tt('handoff.requesting') : tt('handoff.request')),
            h('button', {
              type: 'button', className: 'omd-ctxexpand', title: tt('context.openFullHint'),
              onClick: () => { if (typeof props.onOpenFullDesk === 'function') props.onOpenFullDesk(desk.id) },
            }, tt('context.openFull'), h(ArrowUpRightIcon, { size: 12 })),
          ),
        ) : h('header', { className: 'omd-ui omd-top' },
          h('div', { className: 'omd-brand', role: 'img', 'aria-label': tt('brand.name'), title: tt('brand.name') },
            h(BrandMark, { size: 36 }),
          ),
          h('nav', { className: 'omd-tabs', 'aria-label': tt('top.desks') },
            desks.map((item) => {
              const current = Boolean(desk && item.id === desk.id)
              const iconOpen = iconPickerWorkspaceId === item.id
              const menuOpen = workspaceMenuWorkspaceId === item.id
              return h('div', {
                key: item.id, className: 'omd-tabslot' + (current ? ' is-current' : ''),
              },
                h('button', {
                  type: 'button', className: 'omd-tabicon',
                  title: tt('workspace.icon.edit'),
                  'aria-label': tt('workspace.icon.aria', { name: item.name }),
                  'aria-haspopup': 'dialog', 'aria-expanded': iconOpen ? 'true' : 'false',
                  onClick: (event) => openIconPicker(item, event.currentTarget),
                }, h(WorkspaceIcon, { icon: item.icon || null, colorId: item.iconColor || null, size: 16 })),
                h('button', {
                  type: 'button', className: 'omd-tab',
                  'aria-current': current ? 'page' : undefined,
                  title: item.path ? `${item.name}\n${item.path}` : item.name,
                  onClick: () => { void changeDesk(item) },
                }, h('span', { className: 'omd-tabname' }, item.name)),
                current ? h('button', {
                  type: 'button', className: 'omd-tabmore', title: tt('workspace.menu.label'),
                  'aria-label': tt('workspace.menu.aria', { name: item.name }),
                  'aria-haspopup': 'menu', 'aria-expanded': menuOpen ? 'true' : 'false',
                  onClick: (event) => openWorkspaceMenu(item, event.currentTarget),
                }, h(MoreIcon, { size: 16 })) : null,
              )
            }),
          ),
          h('div', { className: 'omd-topright' },
            h('button', {
              type: 'button', className: 'omd-tasktoggle omd-playtoggle', 'aria-haspopup': 'dialog',
              'aria-expanded': playSheetOpen ? 'true' : 'false', title: tt('play.hint'),
              'aria-label': tt('play.hint'),
              onClick: openPlaySheet,
            },
              h(SparkIcon, { size: 15 }),
              h('span', { className: 'omd-taskbtn-label' }, tt('play.label')),
            ),
            h('button', {
              type: 'button', className: 'omd-tasktoggle omd-assisttoggle', 'aria-haspopup': 'dialog',
              'aria-expanded': trayOpen ? 'true' : 'false', 'aria-controls': 'omd-assistant', title: tt('tray.hint'),
              'aria-label': tt('assist.aria') + (attentionCount > 0 ? ' · ' + tt('assist.attentionAria', { n: attentionCount }) : ''),
              onClick: () => {
                if (trayOpen) { closeAssistant(); return }
                setPlaySheetOpen(false)
                if (iconPicker) closeIconPicker(false)
                if (workspaceMenu) closeWorkspaceMenu(false)
                setTrayOpen(true)
                rememberAssistantPref(true)
              },
            },
              h(BookmarkIcon, { size: 16 }),
              h('span', { className: 'omd-taskbtn-label' }, tt('tray.label')),
              attentionCount > 0 ? h('span', { className: 'omd-assistattention' }, String(attentionCount)) : null,
            ),
            h('span', { className: 'omd-topinfo' }, countLabel),
          ),
        ),
        iconPickerOwner ? h(WorkspaceIconPicker, {
          key: iconPickerOwner.id,
          name: iconPickerOwner.name,
          icon: iconPickerOwner.icon || null,
          colorId: iconPickerOwner.iconColor || null,
          left: iconPicker.left,
          top: iconPicker.top,
          onSelect: (iconId, colorId) => chooseWorkspaceIcon(iconPickerOwner.id, iconId, colorId),
          onClose: closeIconPicker,
        }) : null,
        workspaceMenuOwner ? h(WorkspaceMenu, {
          key: workspaceMenuOwner.id,
          workspace: workspaceMenuOwner,
          icon: workspaceMenuOwner.icon || null,
          colorId: workspaceMenuOwner.iconColor || null,
          left: workspaceMenu.left,
          top: workspaceMenu.top,
          onClose: closeWorkspaceMenu,
          onRename: () => requestWorkspaceRename(workspaceMenuOwner.id),
          onDelete: () => requestWorkspaceDelete(workspaceMenuOwner.id),
        }) : null,
        !contextMode && desk ? h('section', {
          className: 'omd-ui omd-sessionrail', 'aria-label': tt('session.railAria'),
        },
          h('div', { className: 'omd-sessionrail-head' },
            h('span', null, tt('tasks.title')),
            railSessionRows.length > 0 ? h('span', { className: 'omd-sessionrail-count' }, String(railSessionRows.length)) : null,
          ),
          h('div', { className: 'omd-sessionrail-track' },
            h('button', { type: 'button', className: 'omd-sessionnew', onClick: startNewConversation },
              h('span', { className: 'omd-sessionnewicon', 'aria-hidden': true }, h(PlusIcon, { size: 16 })),
              h('span', { className: 'omd-sessionnewtext' },
                h('span', { className: 'omd-sessionnewtitle' }, tt('session.new')),
                h('span', { className: 'omd-sessionnewhint' }, tt('session.newHint')),
              ),
            ),
            railSessionRows.map((row) => {
              const handoff = handoffBySession.get(row.sessionId) || null
              return h(SessionCard, {
                key: row.sessionId, row, retryingTaskId, active: activeWindowId === row.sessionId,
                onOpen: () => { void openTask(row.sessionId) },
                onArchive: () => { requestArchiveConversation(row) },
                archiving: archivingSessionId === row.sessionId,
                archiveLocked: Boolean(archivingSessionId),
                handoff,
                onOpenHandoff: (note) => { setHandoffOpenId(note.id) },
                onRetry: (taskId) => {
                  const current = (desk.tasks ?? []).find((entry) => entry.id === taskId)
                  if (current) void continueTask(current, desk.id)
                },
              })
            }),
          ),
        ) : null,
        h('main', {
          className: 'omd-stage' + (panning ? ' is-panning' : '') + (tour ? ' is-touring' : ''),
          style: railInset ? { marginLeft: railInset } : undefined,
          ref: stageRef, onDoubleClick,
          onPointerDown: startPan, onPointerMove: movePan, onPointerUp: endPan, onPointerCancel: endPan,
          onPointerMoveCapture: rememberCanvasPoint, onContextMenu: openDeskMenu,
          onPointerLeave: () => { lastCanvasPointRef.current = null },
          onLostPointerCapture: cancelPan, onFocusCapture: revealFocus,
        },
          h('div', {
            className: 'omd-scene' + (tour ? ' is-touring' : ''),
            'data-tour-active': tour ? 'true' : undefined,
            'data-tour-id': tourTargetId || undefined,
            style: {
              transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
              display: compactChat ? 'none' : undefined,
              transition: manual ? 'none' : undefined,
            },
          },
            canvasNotes.map((note) => {
              const kind = objectKind(note)
              const role = clientNoteRole(note)
              const tourTarget = Boolean(tourTargetId && tourTargetId === note.id)
              const pointed = highlightIds.has(note.id)
              const common = {
                note, scale, onPatch: patchNote, onDelete: removeNote, onQuote: quoteNote,
                onPlay: togglePaperMenu, menuOpen: paperMenuId === note.id, pointed, tourTarget,
              }
              if (kind === 'zone') {
                return h(ZoneCard, {
                  key: note.id, zone: note, scale,
                  memberCount: zoneCounts.get(note.id) || 0,
                  onPatch: patchNote, onDelete: removeNote, pointed, tourTarget,
                })
              }
              if (kind === 'stack') {
                const members = stackMembers(desk, note)
                const memberIds = members.map((member) => member.id)
                const stackPointed = pointed || memberIds.some((id) => highlightIds.has(id))
                return h(StackCard, {
                  key: note.id, stack: note, scale, members,
                  onPatch: patchNote, onDelete: removeNote,
                  onOpen: openStackSheet,
                  onUnstack: (stackId) => { void unstackNote(stackId) },
                  onQuoteMany: (ids, sessionId) => { void quoteMany(ids, sessionId) },
                  onPlay: togglePaperMenu, menuOpen: paperMenuId === note.id,
                  renaming: stackRenameId === note.id, onRenameStack: startRenameStack, onRenameEnd: endRenameStack,
                  pointed: stackPointed, tourTarget,
                })
              }
              if (kind !== 'note') {
                return h(ObjectCard, { ...common, key: note.id, onRevealFile: revealFile })
              }
              if (PLAY_PAPER_ROLES.includes(role)) {
                return h(PlayPaper, {
                  ...common,
                  key: note.id,
                  due: dueIds.has(note.id), onAckReminder: ackReminder,
                  onRespondReceipt: respondReceipt, onRefreshLive: refreshLive,
                  onOpenClipSession: openClipSession, onRevealNote: revealNoteById,
                  sessionIds: desk.sessionIds, sessionTitleFor, imagesById, nowTick: dueTick,
                })
              }
              if (note.by === 'agent') {
                return h(AgentPaper, {
                  ...common,
                  key: note.id,
                  onArchive: archiveNote,
                  writing: writingFor(note),
                  sourceTitle: sessionTitleFor(note.origin?.sessionId),
                  sourceKnown: Boolean(note.origin?.sessionId),
                  onToggleChecklist: toggleChecklist,
                  due: dueIds.has(note.id), onAckReminder: ackReminder,
                })
              }
              return h(NoteCard, {
                ...common,
                key: note.id,
                autofocus: focusNoteId === note.id,
                writing: writingFor(note),
                due: dueIds.has(note.id), onAckReminder: ackReminder,
                onKeepScratch: (noteId, body) => { void keepScratch(noteId, body) },
              })
            }),
          ),
          paperMenuNote ? h(PlayMenu, {
            note: paperMenuNote, left: menuLeft, top: menuTop,
            onClose: closePaperMenu,
            onSetMarks: (noteId, patch) => { void setMarksFor(noteId, patch) },
            onOpenReminder: openReminderFor,
            onClearReminder: (noteId) => { setPaperMenuId(null); void clearReminderFor(noteId) },
            onOpenStack: openStackFrom,
            onOpenClip: openClipFrom,
            onOpenCompare: openCompareFrom,
            onOpenStackSheet: (stack) => { openStackSheet(stack.id) },
            onRenameStack: startRenameStack,
            onUnstack: (stackId) => { setPaperMenuId(null); void unstackNote(stackId) },
          }) : null,
          deskMenu ? h(DeskContextMenu, {
            left: deskMenu.left, top: deskMenu.top, shortcut: pasteShortcutLabel(),
            onClose: () => setDeskMenu(null),
            onPasteImage: () => { void pasteImageFromClipboard(deskMenu.anchor) },
            onPickImage: () => { if (imageInputRef.current) imageInputRef.current.click() },
          }) : null,
          compactChat ? null : h('div', {
            className: 'omd-ui omd-zoomctl', role: 'group',
            'aria-label': tt('view.controls'), title: tt('view.hint'),
          },
            h('button', {
              type: 'button', className: 'omd-zoomb', title: `${tt('view.zoomOut')} (Ctrl/⌘ −)`, 'aria-label': tt('view.zoomOut'),
              disabled: scale <= MIN_ZOOM + 0.0001, onClick: () => zoomStep(-1),
            }, h(MinusIcon, { size: 14 })),
            h('button', {
              type: 'button', className: 'omd-zoompct', title: `${tt('view.reset')} (Ctrl/⌘ 0)`,
              'aria-label': `${tt('view.reset')} · ${Math.round(scale * 100)}%`, onClick: resetZoom,
            }, Math.round(scale * 100) + '%'),
            h('button', {
              type: 'button', className: 'omd-zoomb', title: `${tt('view.zoomIn')} (Ctrl/⌘ +)`, 'aria-label': tt('view.zoomIn'),
              disabled: scale >= MAX_ZOOM - 0.0001, onClick: () => zoomStep(1),
            }, h(PlusIcon, { size: 14 })),
            h('span', { className: 'omd-zoomsep', 'aria-hidden': true }),
            h('button', {
              type: 'button', className: 'omd-zoomb' + (!manual ? ' is-active' : ''),
              title: `${fit.clipped ? tt('view.fitClipped') : tt('view.fit')} (Shift 1)`,
              'aria-label': fit.clipped ? tt('view.fitClipped') : tt('view.fit'),
              'aria-pressed': !manual,
              onClick: fitView,
            }, h(FitIcon, { size: 15 })),
            h('span', {
              className: 'omd-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
            }, tt('view.zoomStatus', { percent: Math.round(scale * 100) })),
          ),
          contextMode
            ? (canvasNotes.length === 0 ? h(ContextEmpty, { onAddNote: () => { void addNote() } }) : null)
            : (canvasNotes.length === 0 && deskSessionRows.length === 0 && !showChat ? h(EmptyDesk, { onOpenChat: openChat, onAddNote: () => { void addNote() } }) : null),
          orderedWindows.map((win, index) => {
            const summary = summaries[win.sessionId]
            const running = runningBySession[win.sessionId] ?? Boolean(summary && summary.running)
            const act = activity && activity.deskId === desk.id && (!activity.sessionId || activity.sessionId === win.sessionId) ? activity.text : ''
            const title = summary && !summary.blank ? (summary.displayTitle || tt('chat.title')) : tt('chat.untitled')
            return h(DeskWindow, {
              key: win.sessionId,
              win: compactChat
                ? { ...win, z: index }
                : { ...win, w: clamp(win.w, CHAT_WIN_MIN, maxChatWidth(box)), z: index },
              compact: compactChat,
              title, running,
              stateText: act || tt('chat.working'),
              refs: refsOf(win.sessionId),
              active: activeWindowId === win.sessionId,
              sessions, SessionProvider, renderSlot, openWorkspace,
              onStatus: setRunning,
              onClose: () => closeWindow(win.sessionId),
              onNewChat: startNewConversation,
              onRemoveRef: (noteId) => removeRef(win.sessionId, noteId),
              onFocus: focusWindow,
              resizeEnabled: !compactChat,
              resizeMax: maxChatWidth(box),
              onResizeStart: startWindowResize, onResizeMove: moveWindowResize, onResizeEnd: endWindowResize,
              onResizeStep: stepWindowWidth, onResizeReset: resetWindowWidth, onAdaptWidth: adaptWindowContentWidth,
              canHandoff: Boolean(summary && !summary.blank),
              handoffBusy: handoffBusyId === win.sessionId,
              onHandoff: (sessionId) => { void requestHandoff(sessionId) },
            })
          }),
          h('div', {
            className: 'omd-ui omd-dock' + (contextMode ? ' is-context' : ''), role: 'toolbar',
            ref: dockRef,
            style: {
              left: overlayLeft, display: compactChat ? 'none' : undefined,
              maxWidth: Math.max(240, fit.availW - 24),
            },
          },
            contextMode ? null : h('button', {
              type: 'button', className: 'omd-dockbtn omd-primary', title: tt('dock.chatHint'),
              onClick: openChat,
            }, h(SparkIcon, { size: 22 }), tt('dock.chat')),
            h('button', {
              type: 'button', className: 'omd-dockbtn', title: tt('dock.noteHint'),
              onClick: () => { void addNote() },
            }, h(DockGlyph, { kind: 'note', size: 25 }), tt('dock.note')),
            h('button', {
              type: 'button', className: 'omd-dockbtn', title: tt('dock.imageHint'),
              onClick: () => { if (imageInputRef.current) imageInputRef.current.click() },
            }, h(DockGlyph, { kind: 'image', size: 25 }), tt('dock.image')),
            h('button', {
              type: 'button', className: 'omd-dockbtn', title: tt('dock.linkHint'),
              onClick: () => setModal({ kind: 'link', app: false }),
            }, h(DockGlyph, { kind: 'link', size: 25 }), tt('dock.link')),
            h('button', {
              type: 'button', className: 'omd-dockbtn', title: tt('dock.appHint'),
              onClick: () => setModal({ kind: 'link', app: true }),
            }, h(DockGlyph, { kind: 'app', size: 25 }), tt('dock.app')),
          ),
          h('input', {
            ref: imageInputRef, type: 'file', accept: IMAGE_TYPES.join(','), style: { display: 'none' },
            'aria-hidden': true, tabIndex: -1,
            onChange: (event) => {
              const file = event.target.files && event.target.files[0]
              event.target.value = ''
              if (file) void uploadImage(file)
            },
          }),
          modal && modal.kind === 'link' ? h(LinkDialog, {
            app: Boolean(modal.app),
            onCancel: () => setModal(null),
            onSubmit: (value) => { void submitLink({ ...value, app: Boolean(modal.app) }) },
          }) : null,
          modal && modal.kind === 'workspace-rename' && workspaceDialogOwner ? h(WorkspaceRenameDialog, {
            name: workspaceDialogOwner.name,
            storedTitle: workspaceDialogOwner.storedTitle || '',
            otherStoredTitles: desks.filter((item) => item.id !== workspaceDialogOwner.id).map((item) => item.storedTitle || ''),
            onCancel: () => closeWorkspaceDialog(true),
            onSubmit: (title) => renameWorkspaceAndSync(workspaceDialogOwner.id, title),
          }) : null,
          modal && modal.kind === 'workspace-delete' && workspaceDialogOwner ? h(WorkspaceDeleteDialog, {
            name: workspaceDialogOwner.name,
            onCancel: () => closeWorkspaceDialog(true),
            onConfirm: () => deleteWorkspaceAndSync(workspaceDialogOwner.id),
          }) : null,
        ),
        archiveConfirm ? h(ArchiveDialog, {
          title: archiveConfirm.title,
          busy: archivingSessionId === archiveConfirm.sessionId,
          onCancel: () => { if (!archivingSessionId) setArchiveConfirm(null) },
          onConfirm: () => { void archiveConversation(archiveConfirm.sessionId, archiveConfirm.title, true) },
        }) : null,
        trayOpen ? h(React.Fragment, null,
          !assistantPinned ? h('div', { className: 'omd-ui omd-assist-shade', onClick: closeAssistant }) : null,
          h(AssistantRail, {
            variant: assistantPinned ? 'pinned' : 'drawer',
            onClose: closeAssistant,
            scrollRef: trayScrollRef,
            tasks: desk.tasks || [],
            progressEntries,
            progressDetailFor,
            handoffs: handoffNoteList,
            sessionTitleFor,
            onOpenHandoff: (note) => {
              if (!assistantPinned) setTrayOpen(false)
              setHandoffOpenId(note.id)
            },
            memory: {
              entries: memoryBook,
              remembered,
              query: memoryQuery,
              setQuery: setMemoryQuery,
              searchRef: memorySearchRef,
              searching: searchingMemory,
              matchedDesk: matchedDeskMemory,
              matchedRemembered,
              shownDesk: shownDeskMemory,
              shownRemembered,
              matchTotal: memoryMatchTotal,
              onShowAllDesk: () => setShowAllMemory(true),
              onShowAllRemembered: () => setShowAllRemembered(true),
              onForgetDesk: forgetDeskMemoryEntry,
              onForgetRemembered: forgetRememberedThing,
            },
            archivedNotes,
            archivedDesks,
            restoringArchiveId,
            onRestoreArchivedNote: restoreArchivedNote,
            onDeleteArchivedNote: deleteArchivedNote,
            onRestoreArchivedDesk: (entry) => { void restoreArchived(entry) },
            onTidy: () => { void tidyDesk() },
            tidyCount: canvasNotes.filter((note) => note.by === 'agent' && paperIsFolded(note)).length,
            onOpenDeliverable: (noteId) => {
              openDeliverable(noteId)
              if (!assistantPinned) setTrayOpen(false)
            },
            retryingTaskId,
            onOpenTask: (sessionId) => { void openTask(sessionId) },
            onContinueTask: (task) => { void continueTask(task, desk.id) },
            assistantPref: assistantPref !== false,
            onAssistantPref: (checked) => {
              rememberAssistantPref(checked)
              setTrayOpen(checked)
            },
          }),
        ) : null,
        handoffOpenNote ? h(HandoffDialog, {
          note: handoffOpenNote,
          sessionTitle: sessionTitleFor(handoffOpenNote.handoff?.sessionId),
          timeLabel: sessionTimeLabel(handoffOpenNote.handoff?.generatedAt),
          resumeBusy: resumingHandoffId === handoffOpenNote.id,
          onClose: () => { if (!resumingHandoffId) setHandoffOpenId(null) },
          onResume: (noteId) => { void resumeHandoff(noteId) },
        }) : null,
        playSheetOpen ? h(PlaySheet, {
          onAction: (action) => { playAction(action) },
          onCopyPrompt: (text) => { void copyPrompt(text) },
          onClose: () => setPlaySheetOpen(false),
        }) : null,
        playModal && playModal.kind === 'clip' ? h(ClipDialog, {
          initial: playModal.initial || {},
          sessionOptions: clipSessionOptions,
          onCancel: () => setPlayModal(null),
          onSubmit: submitClip,
        }) : null,
        playModal && playModal.kind === 'files' ? h(FilePickerDialog, {
          workspaceId: desk.id,
          onCancel: () => setPlayModal(null),
          onPick: pickFile,
        }) : null,
        playModal && playModal.kind === 'compare' ? h(CompareDialog, {
          initial: playModal.initial || {},
          images: imageNotes.map((image) => ({ id: image.id, name: image.name || tt('image.untitled') })),
          onCancel: () => setPlayModal(null),
          onSubmit: submitCompare,
        }) : null,
        playModal && playModal.kind === 'stack' ? h(StackDialog, {
          initialNoteIds: playModal.noteIds || [],
          papers: stackablePapers,
          defaultTitle: tt('stack.defaultTitle'),
          onCancel: () => setPlayModal(null),
          onSubmit: submitStack,
        }) : null,
        playModal && playModal.kind === 'reminder' ? h(ReminderDialog, {
          initialNoteId: playModal.noteId || null,
          papers: paperNotes,
          onCancel: () => setPlayModal(null),
          onSubmit: submitReminder,
          onClear: clearReminderFor,
        }) : null,
        playModal && playModal.kind === 'marks' ? h(MarksDialog, {
          initialNoteId: playModal.noteId || null,
          papers: paperNotes,
          onCancel: () => setPlayModal(null),
          onSubmit: submitMarks,
        }) : null,
        playModal && playModal.kind === 'resurface' ? h(ResurfaceDialog, {
          archivedNotes,
          memories: deskMemory,
          canvasNotes,
          onCancel: () => setPlayModal(null),
          onRestore: restoreFromResurface,
          onReveal: revealFromResurface,
        }) : null,
        playModal && playModal.kind === 'sketch' ? h(SketchPad, {
          onCancel: () => setPlayModal(null),
          onSave: submitSketch,
        }) : null,
        playModal && playModal.kind === 'postcard' ? h(PostcardDialog, {
          workspaceName: desk.name || '',
          notes: canvasNotes,
          memoryCount: deskMemory.length,
          onClose: () => setPlayModal(null),
        }) : null,
        stackSheet ? h(StackSheet, {
          stack: stackSheet,
          members: stackMembersForSheet,
          onClose: () => setStackOpenId(null),
          onUnstack: (stackId) => { void unstackNote(stackId) },
        }) : null,
        tour && tourSteps.length > 0 ? h(TourOverlay, {
          steps: tourSteps,
          index: tourIndex,
          onIndex: (index) => setTour((current) => (current
            ? { ...current, index: clamp(index, 0, Math.max(0, tourSteps.length - 1)) }
            : current)),
          onClose: () => setTour(null),
          sessionTitleFor,
        }) : null,
        selectionClip ? h('button', {
          type: 'button', className: 'omd-ui omd-selclip',
          style: { left: selectionClip.x, top: selectionClip.y },
          onMouseDown: (event) => { event.preventDefault(); event.stopPropagation() },
          onClick: openClipFromSelection,
        }, h(ScissorsIcon, { size: 13 }), h('span', null, tt('clip.selectionButton'))) : null,
        toast ? h('div', {
          className: 'omd-ui omd-toast', role: 'status', style: { left: railInset + overlayLeft },
          onKeyDown: (event) => { if (event.key === 'Escape') setToast(null) },
        },
          typeof toast === 'string'
            ? h('span', { className: 'omd-toasttext' }, toast)
            : h(React.Fragment, null,
                h('span', { className: 'omd-toasttext' }, toast.message),
                toast.action ? h('button', {
                  type: 'button', className: 'omd-toastaction',
                  onClick: () => {
                    setToast(null)
                    if (typeof toast.action.run === 'function') toast.action.run()
                  },
                }, toast.action.label) : null,
                h('button', {
                  type: 'button', className: 'omd-toastclose',
                  title: tt('common.close'), 'aria-label': tt('common.close'),
                  onClick: () => setToast(null),
                }, h(XIcon, { size: 10 })),
              ),
        ) : null,
      )
    }

    /**
     * Right-sidebar entry point: the same desk, scoped to the workspace of the
     * session the user is already in. No session rail and no floating window.
     */
    function DeskContextTab(props) {
      useLocaleRevision()
      const { sessionId, useWorkspaces } = props
      const workspaceId = useWorkspaces
        ? useWorkspaces((state) => {
            const items = state && Array.isArray(state.items) ? state.items : []
            return workspaceIdForSession(items, sessionId)
          })
        : null
      if (!workspaceId) {
        return h('div', { className: 'omd-root is-context' },
          h('style', null, CSS),
          h('div', { className: 'omd-ui omd-empty', role: 'status' },
            h('h2', { className: 'omd-empty-title' }, tt('context.missingTitle')),
            h('p', { className: 'omd-empty-lede' }, tt('context.missingBody')),
          ),
        )
      }
      return h(DeskBoard, {
        ...props,
        mode: 'context',
        workspaceId,
        workspaces: props.deskWorkspaces,
        onOpenFullDesk: props.onOpenFullDesk,
        onOpenSession: props.onOpenSession,
      })
    }

    /**
     * The Session header's compact entry. It uses the same real brand artwork
     * as the guide card and opens the existing right-sidebar context tab.
     */
    function DeskHeaderButton(props) {
      useLocaleRevision()
      return h('button', {
        type: 'button',
        className: 'omd-headbtn',
        title: tt('context.headerHint'),
        'aria-label': tt('context.title'),
        onClick: () => { if (typeof props.open === 'function') props.open() },
      }, h(PanelIcon, { size: 18 }))
    }

    // ------------------------------------------------------------- 注册

    return {
      inject: ['slots', 'locale', 'sessions', 'workspaces', 'sidebarRight', 'layout', 'uiWorkspace', 'uiSession', 'uiSession.sessionStatus'],
      // Exposed for the dependency-free viewport math test (not a Cordis field).
      __view: {
        fitDesk, manualView, zoomAtPoint, zoomAfterWheel, nextZoomStop, clampZoom, readStoredViews, pickContentAnchor,
        MIN_ZOOM, MAX_ZOOM, ZOOM_STOPS, SCENE_LIMIT, VIEW_STORE_KEY, VIEW_TOP, VIEW_BOTTOM,
        WHEEL_ZOOM_RATE, WHEEL_ZOOM_DELTA_LIMIT,
        preferredChatWidth, preferredChatContentWidth, maxChatWidth, CHAT_WIN_MIN, CHAT_WIN_MAX,
        sessionStatusFor, sessionIndicatorFor, sessionToneFor, acknowledgeSessionRead, sessionTimeLabel,
        workspaceIdForSession, keepOneWindowPerDesk,
        withoutArchivedSessions, shouldFoldNativeSidebar, watchDeskEntry, isSessionActiveArchiveError,
        clientNoteRole, isCanvasItem, deskCanvasNotes, paperIsFolded, outcomeHasDetail,
        checklistItemsOf, bodyWithoutTitle, paperPreview, noteTitleClient, outcomeDetail,
        noteLabel, paperTag, paperRoleLabel,
        OBJECT_KINDS, NOTE_ROLES, PLAY_PAPER_ROLES, STAMP_IDS, CORNER_IDS, LIVE_CADENCES,
        RECEIPT_KINDS, RECEIPT_STATUSES,
        truncateText, stackMembers, zoneMembers, marksOf, reminderIsDue, dueReminders,
        reminderTimeLabel, clockLabel, liveCadenceLabel, liveIsPending, clipSourceOf,
        tourOrder, paperSummary, compareModeOf, formatFileSize,
        imageFrameSize, scenePointFromStage, pasteSceneAnchor, clipboardImageFiles,
        memoryCard, filterMemories, memoryDateLabel, parseTaskMemory, splitMemoryLead, memoryUnits, progressDetailText,
        workspaceGlyphIds: WORKSPACE_GLYPH_IDS,
        workspaceGlyphs: WORKSPACE_GLYPHS.map(({ id, tone }) => ({ id, tone })),
        workspaceToneIds: WORKSPACE_TONE_IDS,
        workspaceTones: WORKSPACE_TONES,
        workspaceEmojiCommon: WORKSPACE_EMOJI_COMMON,
        workspaceEmojiGroups: WORKSPACE_EMOJI_LIBRARY.map(({ id, items }) => ({ id, count: items.length })),
        parseWorkspaceIcon, workspaceGlyphCode, workspaceEmojiCode, workspaceToneFor,
        isValidWorkspaceEmoji, workspaceEmojiLookup, workspaceEmojiKey,
        workspaceEmojiGroupItems, searchWorkspaceEmoji,
      },
      apply(ctx) {
        const service = ctx.locale || ctx.get('locale')
        if (service) {
          localeService = service
          try {
            const dispose = service.register(NS, { zh: ZH, en: EN })
            ctx.effect(() => dispose, 'on-my-desk: locale dictionaries')
          } catch {}
          try {
            const bound = service.bind(NS)
            translate = (key, params) => {
              let value = key
              try { value = bound(key) } catch {}
              if (typeof value !== 'string' || value === '' || value === key) return fallbackTranslate(key, params)
              return fill(value, params)
            }
          } catch {}
        }

        const sessions = ctx.sessions || ctx.get('sessions')
        const workspaces = ctx.workspaces
        const layout = ctx.layout || ctx.get('layout')
        const uiSession = ctx.uiSession || ctx.get('uiSession')
        const sessionStatus = uiSession && uiSession.sessionStatus
        const markSessionRead = (sessionId) => acknowledgeSessionRead(sessionStatus, sessionId)
        const deskEntry = watchDeskEntry(layout, nativeSidebarCollapsed)
        ctx.effect(() => () => deskEntry.dispose(), 'on-my-desk: fold native sidebar on entry')
        const archiveNativeSession = async (sessionId, options) => {
          const uiWorkspace = ctx.uiWorkspace || ctx.get('uiWorkspace')
          if (!uiWorkspace || typeof uiWorkspace.archiveSession !== 'function') {
            throw new Error(tt('session.archiveUnavailable'))
          }
          // uiWorkspace.archiveSession can clear DSH's current main Session
          // when it is the one archived; the watcher keeps the desk selected.
          return deskEntry.holdForArchive(() => uiWorkspace.archiveSession(sessionId, options))
        }
        const openWorkspace = (workspaceId, adopt) => {
          const uiWorkspace = ctx.get('uiWorkspace')
          if (!uiWorkspace || typeof uiWorkspace.openWorkspace !== 'function') return undefined
          return uiWorkspace.openWorkspace(workspaceId, adopt)
        }
        const openFullDesk = async (workspaceId) => {
          try {
            await api('op', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ type: 'set-active-workspace', workspaceId }),
            })
            const layout = ctx.get('layout')
            if (layout && typeof layout.selectPanel === 'function') layout.selectPanel(PANEL_ID)
            if (layout && typeof layout.closeRightbar === 'function') layout.closeRightbar()
          } catch {}
        }
        const openDeskSession = (sessionId) => {
          const uiWorkspace = ctx.get('uiWorkspace')
          if (!uiWorkspace || typeof uiWorkspace.openSession !== 'function') return false
          try {
            uiWorkspace.openSession(sessionId)
            return true
          } catch { return false }
        }
        const openContextTab = () => {
          const sidebarRight = ctx.sidebarRight || ctx.get('sidebarRight')
          if (!sidebarRight || typeof sidebarRight.openTab !== 'function') return false
          try {
            sidebarRight.openTab(CONTEXT_TAB_KIND)
            return true
          } catch { return false }
        }

        ctx.effect(() => {
          if (typeof document === 'undefined' || !document.head) return undefined
          const style = document.createElement('style')
          style.setAttribute('data-on-my-desk', 'session-header')
          style.textContent = HEADER_CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'on-my-desk: session header styles')

        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 48, label: () => tt('panel.title'),
        }, PanelIcon)), 'on-my-desk: sidebar entry')

        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID,
          children: { 'on-my-desk.chat': { kind: 'single', scope: 'session' } },
          inject: () => ({
            sessions, openWorkspace, workspaces, archiveSession: archiveNativeSession, markSessionRead,
          }),
        }, DeskBoard)), 'on-my-desk: desk panel')

        ctx.effect(() => ctx.slots.inject('on-my-desk.chat', () => ctx.slots.register({
          name: 'on-my-desk.chat',
        }, DeskChat)), 'on-my-desk: embedded conversation')

        ctx.effect(() => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'dsh-on-my-desk',
          order: -9,
          locale: NS,
          inject: () => ({ open: openContextTab }),
        }, DeskHeaderButton)), 'on-my-desk: session header entry')

        if (typeof ctx.inject === 'function') {
          ctx.effect(() => {
            const disposeInject = ctx.inject(['sidebarRightTabs'], (scoped) => {
              const tabs = scoped.sidebarRightTabs
              if (!tabs || typeof tabs.register !== 'function') return undefined
              const disposers = []
              const keep = (handle) => { if (typeof handle === 'function') disposers.push(handle) }
              try {
                keep(tabs.register({
                  id: CONTEXT_TAB_ID,
                  kind: CONTEXT_TAB_KIND,
                  title: () => tt('context.title'),
                  guide: [{
                    id: 'desk',
                    order: 45,
                    title: () => tt('context.title'),
                    description: () => tt('context.description'),
                    icon: PanelIcon,
                  }],
                }))
                keep(scoped.slots.inject('sidebar.right.pane.tab', () => scoped.slots.register({
                  name: 'sidebar.right.pane.tab',
                  key: CONTEXT_TAB_ID,
                  inject: () => ({ deskWorkspaces: workspaces, onOpenFullDesk: openFullDesk, onOpenSession: openDeskSession }),
                }, DeskContextTab)))
              } catch {
                for (const dispose of disposers) dispose()
                return undefined
              }
              return () => { for (const dispose of disposers) dispose() }
            })
            return () => {
              if (typeof disposeInject === 'function') disposeInject()
              else if (disposeInject !== undefined && disposeInject !== null) disposeInject.dispose?.()
            }
          }, 'on-my-desk: right-sidebar context tab')
        }

      },
    }
  },
})
