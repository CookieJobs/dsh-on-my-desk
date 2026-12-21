window.__ModuleLoader__.load({
  id: 'dsh-on-my-desk',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React

    const NS = 'on-my-desk'
    const PANEL_ID = 'on-my-desk'
    const API_BASE = '/on-my-desk/api'

    // ------------------------------------------------------------- 文案

    const ZH = {
      'panel.title': '桌上',
      'brand.name': '桌上',
      'top.notes': '{n} 张便签',
      'top.objects': '{n} 件物品',
      'top.desks': 'DSH 工作区',
      'workspace.untitled': '未命名工作区',
      'workspace.default': '默认工作区',
      'workspaces.emptyTitle': '还没有 DSH 工作区',
      'workspaces.emptyBody': '先在 DSH 里添加一个工作区。这里会为每个工作区留一张桌子。',
      'workspaces.loading': '正在找到你的工作区…',
      'dock.chat': '对话',
      'dock.note': '写便签',
      'dock.chatHint': '开始一段新的桌上对话',
      'dock.noteHint': '往桌上放一张新便签',
      'dock.image': '图片',
      'dock.imageHint': '选一张本机图片放到桌上',
      'dock.link': '链接',
      'dock.linkHint': '贴一个网址',
      'dock.app': '应用入口',
      'dock.appHint': '把常用网页应用放在桌边',
      'chat.title': '桌上的对话',
      'chat.working': '正在工作…',
      'chat.untitled': '新对话',
      'chat.opening': '正在打开对话…',
      'chat.refs': '引用',
      'chat.removeRef': '不再引用',
      'chat.dropRef': '已引用《{title}》',
      'chat.refHint': '也可以把便签拖进这个窗口，作为引用。',
      'tasks.label': '任务',
      'tasks.title': '所有工作区的任务',
      'tasks.real': '任务',
      'tasks.conversations': '对话',
      'tasks.empty': '还没有对话。双击桌子空白处，或点下面的「新对话」开始。',
      'tasks.emptyReal': '还没有任务。把要分几步做的事交给桌上的 Agent；它建了任务，就会带着步骤出现在这里。',
      'tasks.moreChats': '还有 {n} 段更早的对话',
      'tasks.newChat': '新对话',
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
      'task.moreOpen': '还有 {n} 个未结束的任务',
      'task.moreDone': '还有 {n} 个已完成的任务没有列出',
      'memories.title': '记住的事',
      'memories.empty': '还没有记住的事。对桌上的对话说「记住…」就会出现在这里。',
      'memories.remove': '忘掉这条',
      'archived.title': '归档的桌 · {n}',
      'archived.hint': '工作区被移出 DSH 后，它的便签、任务和记忆会留在这里。',
      'archived.untitled': '已移除的工作区',
      'archived.meta': '{objects} 件物品 · {tasks} 个任务',
      'archived.restore': '找回这张桌',
      'archived.restoring': '正在放回…',
      'archived.restored': '已把「{title}」和它的桌子找回 DSH',
      'archived.failed': '没能找回这张桌：{message}',
      'common.close': '关闭',
      'chat.new': '新开一个对话窗口',
      'chat.close': '关闭窗口',
      'chat.failed': '打不开这段对话：{message}',
      'chat.hintTitle': '和这张桌子说点什么',
      'chat.hintBody': '试试：「看看桌上有什么，帮我整理成一张便签。」',
      'note.placeholder': '写点什么…',
      'note.aria': '便签内容',
      'note.untitled': '空白便签',
      'note.color': '换纸色',
      'note.delete': '拿走这张便签',
      'note.agent': 'Agent',
      'note.writing': 'Agent 正在写…',
      'note.draftPlaceholder': '正在起笔…',
      'handoff.badge': '收工纸',
      'handoff.request': '收工',
      'handoff.requesting': '收工中…',
      'handoff.requestHint': '请这段对话把结果写成一张收工纸，留给下一次',
      'handoff.requested': '已请这段对话写一张收工纸。写好会在桌上出现。',
      'handoff.requestFailed': '没能请它收工：{message}',
      'handoff.resume': '从这张纸接着做',
      'handoff.resumeHint': '开一段新对话，从「下一步」开始',
      'handoff.resumed': '已接着这张收工纸开了新对话',
      'handoff.resumeFailed': '没能接着做：{message}',
      'image.untitled': '图片',
      'image.loading': '正在显影…',
      'image.unavailable': '图片暂时显示不出来',
      'image.failed': '没能把图片放上桌：{message}',
      'image.tooBig': '这张图片太大了（最多 8 MB）',
      'image.unsupported': '目前支持 PNG、JPEG、WebP 和 GIF 图片',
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
    }

    const EN = {
      'panel.title': 'On my desk',
      'brand.name': 'On my desk',
      'top.notes': '{n} notes',
      'top.objects': '{n} items',
      'top.desks': 'DSH workspaces',
      'workspace.untitled': 'Untitled workspace',
      'workspace.default': 'Default workspace',
      'workspaces.emptyTitle': 'No DSH workspaces yet',
      'workspaces.emptyBody': 'Add a workspace in DSH first. Every workspace gets a desk here.',
      'workspaces.loading': 'Finding your workspaces…',
      'dock.chat': 'Chat',
      'dock.note': 'New note',
      'dock.chatHint': 'Start a new desk conversation',
      'dock.noteHint': 'Put a new note on the desk',
      'dock.image': 'Image',
      'dock.imageHint': 'Choose an image from this Mac',
      'dock.link': 'Link',
      'dock.linkHint': 'Pin a web address',
      'dock.app': 'App entry',
      'dock.appHint': 'Keep a web app within reach',
      'chat.title': 'Desk conversation',
      'chat.working': 'Working…',
      'chat.untitled': 'New conversation',
      'chat.opening': 'Opening the conversation…',
      'chat.refs': 'Referenced',
      'chat.removeRef': 'Remove reference',
      'chat.dropRef': 'Referenced “{title}”',
      'chat.refHint': 'You can also drag a note into this window to quote it.',
      'tasks.label': 'Tasks',
      'tasks.title': 'Tasks across workspaces',
      'tasks.real': 'Tasks',
      'tasks.conversations': 'Conversations',
      'tasks.empty': 'No conversations yet. Double-click an empty spot on the desk, or start a new one below.',
      'tasks.emptyReal': 'No tasks yet. Hand the desk agent something that takes a few steps; once it starts a task, its steps and status show up here.',
      'tasks.moreChats': '{n} older conversations',
      'tasks.newChat': 'New conversation',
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
      'task.moreOpen': '{n} more open tasks',
      'task.moreDone': '{n} more completed tasks',
      'memories.title': 'Remembered',
      'memories.empty': 'Nothing remembered yet. Say “remember…” in a desk conversation and it will appear here.',
      'memories.remove': 'Forget this',
      'archived.title': 'Archived desks · {n}',
      'archived.hint': 'When a workspace leaves DSH, its notes, tasks and memory wait here.',
      'archived.untitled': 'Removed workspace',
      'archived.meta': '{objects} items · {tasks} tasks',
      'archived.restore': 'Bring this desk back',
      'archived.restoring': 'Putting it back…',
      'archived.restored': 'Brought “{title}” and its desk back to DSH',
      'archived.failed': 'Could not bring this desk back: {message}',
      'common.close': 'Close',
      'chat.new': 'Open another conversation',
      'chat.close': 'Close window',
      'chat.failed': 'Could not open this conversation: {message}',
      'chat.hintTitle': 'Say something to this desk',
      'chat.hintBody': 'Try: “Look at what’s on the desk and turn it into a note.”',
      'note.placeholder': 'Write something…',
      'note.aria': 'Note text',
      'note.untitled': 'Blank note',
      'note.color': 'Change paper colour',
      'note.delete': 'Remove this note',
      'note.agent': 'Agent',
      'note.writing': 'Agent writing…',
      'note.draftPlaceholder': 'Starting the page…',
      'handoff.badge': 'Handoff',
      'handoff.request': 'Wrap up',
      'handoff.requesting': 'Wrapping up…',
      'handoff.requestHint': 'Ask this conversation to leave a handoff paper for next time',
      'handoff.requested': 'Asked this conversation for a handoff paper. It will appear on the desk.',
      'handoff.requestFailed': 'Could not wrap up: {message}',
      'handoff.resume': 'Continue from this paper',
      'handoff.resumeHint': 'Start a new conversation from “Next step”',
      'handoff.resumed': 'Opened a new conversation from this handoff',
      'handoff.resumeFailed': 'Could not continue: {message}',
      'image.untitled': 'Image',
      'image.loading': 'Loading image…',
      'image.unavailable': 'The image cannot be shown right now',
      'image.failed': 'Could not put the image on the desk: {message}',
      'image.tooBig': 'That image is too large (8 MB max)',
      'image.unsupported': 'PNG, JPEG, WebP and GIF images are supported',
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
    }

    let localeService = null
    let translate = (key, params) => fallbackTranslate(key, params)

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

    const SCENE_W = 1120
    const SCENE_H = 760
    const CHAT_WIN_W = 448
    const COLORS = ['#fff0b8', '#def3e7', '#d7ecff', '#ffe4de', '#fffef8']
    const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
    const MAX_IMAGE_BYTES = 8 * 1024 * 1024
    const OBJECT_KINDS = ['note', 'link', 'app', 'image']
    const TASK_PAPER_WIDTH = 292
    const TASK_ORDER = { running: 0, waiting: 1, failed: 2, interrupted: 3, done: 4 }
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
    const objectKind = (object) => (object && OBJECT_KINDS.includes(object.kind) ? object.kind : 'note')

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

    // The desk's working area in scene coordinates. Fitting this (rather than
    // the whole 1120x760 canvas) keeps notes at a readable size when the
    // conversation is open: 737px available minus a small gutter still fits it.
    const DESK_FRAME = { x: 30, y: 70, w: 720, h: 680 }

    function fitDesk(box, notes, showChat, extras = []) {
      const availW = Math.max(320, box.w - (showChat ? CHAT_WIN_W + 40 : 0))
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
      const top = 16
      const bottom = 78
      const availH = Math.max(180, box.h - top - bottom)
      const scale = Math.max(0.38, Math.min(1.04, Math.min((availW - 48) / w, availH / h)))
      const offsetX = (availW - w * scale) / 2 - minX * scale
      const offsetY = top + (availH - h * scale) / 2 - minY * scale
      return { scale, offsetX, offsetY, availW }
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
      if (!src) return h('span', {
        'aria-hidden': true,
        style: { display: 'block', flex: 'none', width: size, height: size, borderRadius: '23%' },
      })
      return h('img', {
        src, width: size, height: size, alt: '', draggable: false,
        'aria-hidden': true,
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
.omd-ui, .omd-ui *, .omd-note, .omd-note *, .omd-taskpaper, .omd-taskpaper *, .omd-dialog, .omd-dialog *, .omd-chathead, .omd-chathead *, .omd-chatwin { box-sizing: border-box; }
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
.omd-tab { position: relative; display: flex; align-items: center; gap: 8px; flex: none; max-width: 230px; height: 37px; padding: 0 14px; border-radius: 11px; color: #60636b; font-size: 15px; font-weight: 400; letter-spacing: 0; white-space: nowrap; transition: background .16s ease, color .16s ease, box-shadow .16s ease; }
.omd-tab > svg { flex: none; width: 16px; height: 16px; color: #667c91; }
.omd-tab > span { overflow: hidden; text-overflow: ellipsis; }
.omd-tab:hover { background: #e2f1fd; color: var(--omd-ink); }
.omd-tab:active { background: #d6eafb; color: #1c2632; transform: translateY(1px); }
.omd-tab[aria-current="page"] { background: #fff; color: var(--omd-ink); font-weight: 550; box-shadow: 0 1px 3px rgba(41, 80, 121, .13), 0 3px 10px rgba(41, 80, 121, .03); }
.omd-tab[aria-current="page"] > svg { color: var(--omd-blue); }
.omd-tab[aria-current="page"]:hover { background: #fff; color: var(--omd-ink); }
.omd-topright { display: flex; align-items: center; gap: 8px; flex: none; margin-left: auto; padding-left: 16px; color: #53677c; }
.omd-tasktoggle { display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 9px; border-radius: 11px; color: #3a5268; font-size: 14px; font-weight: 500; white-space: nowrap; transition: background .16s ease, color .16s ease; }
.omd-tasktoggle:hover { background: #e2f1fd; color: #1f5f90; }
.omd-tasktoggle:active { transform: translateY(1px); }
.omd-tasktoggle[aria-expanded="true"] { background: #e0f2ff; color: var(--omd-blue); }
.omd-tasktoggle > svg { width: 16px; height: 16px; }
.omd-taskcount { display: grid; place-items: center; min-width: 19px; height: 19px; padding: 0 4px; border-radius: 999px; background: var(--omd-blue); color: #fff; font-family: system-ui, -apple-system, sans-serif; font-size: 12px; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums; }
.omd-topinfo { flex: none; margin-left: 6px; padding-left: 14px; border-left: 1px solid var(--omd-border); font-size: 12.5px; color: var(--omd-faint); line-height: 1; letter-spacing: .02em; white-space: nowrap; font-variant-numeric: tabular-nums; }

/* ------------------------------------------------------------------ stage */

.omd-stage { position: relative; z-index: 1; flex: 1; min-height: 0; overflow: hidden; }
.omd-scene { position: absolute; left: 0; top: 0; width: 1120px; height: 760px; transform-origin: 0 0; transition: transform .26s cubic-bezier(.22, .8, .3, 1); }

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

/* ------------------------------------------------------------------- dock */

.omd-dock { position: absolute; bottom: 24px; transform: translateX(-50%); z-index: 30; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 3px; width: max-content; max-width: calc(100% - 24px); padding: 7px; border: 1px solid rgba(49, 92, 129, .10); border-radius: 22px; background: rgba(255, 255, 255, .86); backdrop-filter: blur(18px); box-shadow: var(--omd-lift); }
.omd-dockbtn { display: flex; align-items: center; gap: 9px; height: 46px; padding: 0 15px; border-radius: 15px; font-size: 14px; font-weight: 500; color: #2d4257; white-space: nowrap; transition: background .14s ease, color .14s ease, transform .14s ease; }
.omd-dockbtn:hover { background: #e2f1fd; color: #213b54; transform: translateY(-2px); }
.omd-dockbtn:active { background: #d6eafb; transform: translateY(1px); }
.omd-dockbtn svg { flex: none; width: 25px; height: 25px; overflow: visible; }
.omd-dockbtn.omd-primary { color: #185d96; background: #e4f3ff; font-weight: 550; }
.omd-dockbtn.omd-primary:hover { background: #d9efff; color: #124f83; }
.omd-dockbtn.omd-primary:active { background: #cde8fb; }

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

.omd-chatwin { position: absolute; z-index: 40; display: flex; flex-direction: column; overflow: hidden; border: 1px solid rgba(52, 85, 116, .08); border-radius: 21px; background: #fff; box-shadow: var(--omd-lift); animation: omd-chat-in .26s cubic-bezier(.2, .75, .25, 1) both; }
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

.omd-toast { position: absolute; bottom: 98px; transform: translateX(-50%); z-index: 70; max-width: min(78%, 620px); padding: 11px 16px; border-radius: 14px; background: #232732; color: #fff; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: var(--omd-lift); animation: omd-toast-in .18s ease both; }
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
.omd-tray-head { display: flex; align-items: center; justify-content: space-between; flex: none; padding: 15px 8px 8px 15px; }
.omd-tray-title { font-size: 17px; font-weight: 600; letter-spacing: 0; color: var(--omd-ink); }
.omd-tray-close { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; color: #5c7187; }
.omd-tray-close:hover { background: #edf6fe; color: var(--omd-ink); }
.omd-tray-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 0 8px 4px; scrollbar-width: thin; }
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
.omd-memory { display: flex; align-items: flex-start; gap: 8px; padding: 6px 5px; font-size: 13px; line-height: 1.65; color: #33485e; }
.omd-memory > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.omd-memory button { display: grid; place-items: center; flex: none; width: 22px; height: 22px; margin-top: 0; border-radius: 6px; color: var(--omd-faint); opacity: .68; }
.omd-memory button:hover, .omd-memory button:focus-visible { background: #edf6fe; opacity: 1; color: var(--omd-ink); }
.omd-archive-item { margin: 6px 5px 9px; padding: 11px 12px 10px; border: 1px solid #dae6ef; border-radius: 16px; background: #f8fbfe; }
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

.omd-chatwin.is-active { box-shadow: 0 0 0 1.5px rgba(33, 118, 183, .24), 0 1px 3px rgba(36, 77, 117, .07), 0 10px 26px -8px rgba(49, 88, 129, .14), 0 26px 54px -22px rgba(54, 84, 118, .2); }
.omd-chathead { cursor: grab; touch-action: none; user-select: none; }
.omd-chathead:active { cursor: grabbing; }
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

.omd-linkdialog { width: min(400px, 90%); }
.omd-dialog .omd-field { display: flex; flex-direction: column; gap: 6px; margin: 0 0 14px; font-size: 13px; font-weight: 500; letter-spacing: .01em; color: #4e6278; }
.omd-dialog .omd-field input { font-weight: 400; letter-spacing: 0; }
.omd-field-error { margin: -4px 0 11px; font-size: 12.5px; line-height: 1.55; color: #ad4028; }
.omd-linktip { margin: 1px 0 0; font-size: 12.5px; line-height: 1.7; color: var(--omd-faint); }
.omd-linkdialog .omd-dialog-actions { margin-top: 20px; }

@keyframes omd-drop { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-chat-in { from { opacity: 0; translate: 14px 0; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-toast-in { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
@keyframes omd-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes omd-pulse { 0%,100% { opacity: .32; } 50% { opacity: 1; } }
@keyframes omd-skeleton { from { background-position: 100% 0; } to { background-position: -120% 0; } }

@media (max-width: 820px) {
  .omd-top { min-height: 62px; padding: 12px 12px 8px; gap: 4px; }
  .omd-brand { margin-right: 0; }
  .omd-mark { width: 32px; height: 32px; }
  .omd-tabs { gap: 2px; padding: 4px 2px; }
  .omd-tab { height: 34px; padding: 0 10px; gap: 6px; font-size: 14px; }
  .omd-topright { gap: 4px; padding-left: 4px; }
  .omd-tasktoggle { padding: 0 7px; gap: 5px; }
  .omd-taskbtn-label, .omd-topinfo { display: none; }
  .omd-dock { bottom: max(12px, env(safe-area-inset-bottom)); padding: 5px; gap: 0; max-width: calc(100% - 16px); }
  .omd-dockbtn { flex-direction: column; justify-content: center; gap: 2px; height: 55px; padding: 3px 8px; border-radius: 13px; font-size: 12px; }
  .omd-dockbtn svg { width: 22px; height: 22px; }
  .omd-toast { bottom: 88px; }
  .omd-tray { top: 62px; right: 12px; max-height: calc(100% - 82px); }
  .omd-empty { padding-bottom: 88px; }
}

@media (prefers-reduced-motion: reduce) {
  .omd-note, .omd-taskpaper, .omd-chatwin, .omd-toast, .omd-shade, .omd-dockbtn, .omd-btn, .omd-tab, .omd-x, .omd-dot, .omd-tray, .omd-tray-new, .omd-tasktoggle, .omd-taskbtn, .omd-taskrow, .omd-memory button, .omd-taskaction, .omd-taskremove, .omd-taskdeliverable { animation: none; transition: none; }
  .omd-chatdot.is-live, .omd-taskdot.is-running, .omd-by.is-writing::before, .omd-taskstatus.is-running .omd-taskstatus-dot, .omd-taskstep.is-active .omd-taskstep-mark::after { animation: none; }
  .omd-note:hover, .omd-note.is-live, .omd-taskpaper:hover, .omd-taskpaper.is-live, .omd-dockbtn:hover, .omd-dockbtn:active, .omd-btn:active, .omd-tab:active, .omd-tasktoggle:active, .omd-taskbtn:active { translate: none; transform: none; }
  .omd-linkgo { transition: none; }
  .omd-scene { transition: none; }
  .omd-skeleton-note { animation: none; }
}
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

    // ------------------------------------------------------------- 便签

    function NoteCard(props) {
      const { note, scale, onPatch, onDelete, autofocus, onQuote, writing = false, onResumeHandoff, resumeBusy = false } = props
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
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, 0, SCENE_W - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, 0, SCENE_H - drag.frame.h)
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
          onPatch(note.id, { w: current.w, h: current.h })
        }
        setFrame({ ...current })
      }

      const commit = () => {
        if (writing) return
        if (draft !== note.body) onPatch(note.id, { body: draft })
      }

      return h('article', {
        className: 'omd-note' + (note.handoff ? ' is-handoff' : '') + (live !== null ? ' is-live' : '') + (focused ? ' is-focused' : '') + (writing ? ' is-writing' : ''),
        'data-note-id': note.id,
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
          note.handoff ? h('span', { className: 'omd-handoff-tag' }, tt('handoff.badge')) : (note.by === 'agent' ? h('span', {
            className: 'omd-by' + (writing ? ' is-writing' : ''),
            title: writing ? tt('note.writing') : tt('note.agent'),
          }, writing ? tt('note.writing') : 'Agent') : null),
          h('button', {
            type: 'button', className: 'omd-x', title: tt('note.delete'), 'aria-label': tt('note.delete'),
            onClick: () => onDelete(note.id),
          }, h(XIcon, { size: 12 })),
        ),
        h('textarea', {
          ref: textareaRef,
          className: 'omd-note-text',
          value: draft,
          readOnly: writing,
          placeholder: writing ? tt('note.draftPlaceholder') : tt('note.placeholder'),
          spellCheck: false,
          'aria-label': tt('note.aria'),
          onChange: (event) => { if (!writing) setDraft(event.target.value) },
          onFocus: () => setFocused(true),
          onBlur: () => { setFocused(false); commit() },
        }),
        note.handoff && typeof onResumeHandoff === 'function' ? h('div', { className: 'omd-handoff-foot' },
          h('button', {
            type: 'button', className: 'omd-handoff-resume', disabled: resumeBusy,
            title: tt('handoff.resumeHint'),
            onClick: () => onResumeHandoff(note.id),
          }, resumeBusy ? tt('handoff.resuming') : tt('handoff.resume')),
        ) : null,
        h('span', {
          className: 'omd-resize', 'aria-hidden': true,
          onPointerDown: startResize, onPointerMove: moveResize, onPointerUp: endResize, onPointerCancel: endResize,
        }),
      )
    }

    // -------------------------------------------------- 链接 / 应用 / 图片

    /**
     * Links, app entries and pictures share the paper shell and pointer
     * framing of a note. Their bar drags (and can drop into a chat as a
     * reference); the body itself is the real link or the loaded picture.
     */
    function ObjectCard(props) {
      const { note, scale, onPatch, onDelete, onQuote } = props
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
        const x = clamp(drag.frame.x + (event.clientX - drag.sx) / scale, 0, SCENE_W - drag.frame.w)
        const y = clamp(drag.frame.y + (event.clientY - drag.sy) / scale, 0, SCENE_H - drag.frame.h)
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
          type: 'button', className: 'omd-x', title: tt('note.delete'), 'aria-label': tt('note.delete'),
          onClick: () => onDelete(note.id),
        }, h(XIcon, { size: 12 })),
      )
      const resize = h('span', {
        className: 'omd-resize', 'aria-hidden': true,
        onPointerDown: startResize, onPointerMove: moveResize, onPointerUp: endResize, onPointerCancel: endResize,
      })

      if (isPicture) {
        return h('article', {
          className: 'omd-note omd-object omd-picturecard' + (live !== null ? ' is-live' : ''),
          'data-note-id': note.id,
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
        className: 'omd-note omd-object omd-linkcard' + (kind === 'app' ? ' is-app' : '') + (live !== null ? ' is-live' : ''),
        'data-note-id': note.id,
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
        const x = clamp(drag.x + (event.clientX - drag.sx) / scale, 0, SCENE_W - TASK_PAPER_WIDTH)
        const y = clamp(drag.y + (event.clientY - drag.sy) / scale, 0, Math.max(0, SCENE_H - 64))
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
        onStatus, onClose, onNewChat, onRemoveRef, onFocus, onDragStart, onDragMove, onDragEnd,
        canHandoff, handoffBusy, onHandoff,
      } = props
      const [sessionRef, setSessionRef] = useState(null)
      const [error, setError] = useState(null)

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

      return h('section', {
        className: 'omd-chatwin' + (active ? ' is-active' : ''),
        'data-session-id': win.sessionId,
        'aria-label': title,
        style: { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: 20 + (win.z || 0) },
        onPointerDownCapture: () => onFocus(win.sessionId),
      },
        h('div', {
          className: 'omd-chathead',
          onPointerDown: (event) => onDragStart(event, win),
          onPointerMove: onDragMove,
          onPointerUp: onDragEnd,
          onPointerCancel: onDragEnd,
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
        h('div', { className: 'omd-chatslot' },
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
          const x = Number(item.x), y = Number(item.y), w = Number(item.w), h = Number(item.h)
          if (![x, y, w, h].every(Number.isFinite)) continue
          seen.add(item.sessionId)
          out.push({
            sessionId: item.sessionId, deskId: item.deskId,
            x, y, w: Math.max(260, w), h: Math.max(220, h), z: Number.isFinite(Number(item.z)) ? Number(item.z) : 0,
          })
        }
        return out
      } catch {
        return null
      }
    }

    function initialWindowRect(index, box) {
      // Saved furniture uses the wide-desk arrangement; compact mode lays windows out at render time.
      const w = Math.min(CHAT_WIN_W, Math.max(280, box.w - 24))
      const x = Math.max(12, box.w - w - 22 - (index % 4) * 26)
      const y = Math.max(8, 14 + (index % 5) * 22)
      const h = Math.max(300, box.h - 22 - y)
      return { x, y, w, h }
    }

    /** Keep saved windows inside a resized stage without ever leaving them wider than a sheet. */
    function settleWindowRects(list, box) {
      if (!Array.isArray(list) || list.length === 0 || box.w < 1120) return list
      let changed = false
      const out = list.map((w) => {
        const x = clamp(w.x, 0, Math.max(0, box.w - 160))
        const y = clamp(w.y, 0, Math.max(0, box.h - 64))
        const width = Math.min(Math.max(280, w.w), Math.max(280, box.w - 24))
        const height = Math.max(260, Math.min(w.h, box.h - y - 12))
        if (x !== w.x || y !== w.y || width !== w.w || height !== w.h) {
          changed = true
          return { ...w, x, y, w: width, h: height }
        }
        return w
      })
      return changed ? out : list
    }

    function noteLabel(note, emptyLabel) {
      const kind = objectKind(note)
      if (kind === 'link' || kind === 'app') {
        const title = String(note.title || linkHostname(note.url) || emptyLabel || '').trim()
        return title.length > 18 ? `${title.slice(0, 18)}…` : title
      }
      if (kind === 'image') {
        const name = String(note.name || emptyLabel || '').trim()
        return name.length > 18 ? `${name.slice(0, 18)}…` : name
      }
      const line = String(note.body ?? '').split('\n').map((s) => s.trim()).find((s) => s !== '')
      if (!line) return emptyLabel
      const plain = line.replace(/^#{1,6}\s*/, '').replace(/^[《「【]\s*/, '').replace(/\s*[》」】]$/, '')
      return plain.length > 18 ? `${plain.slice(0, 18)}…` : plain
    }

    function clockLabel(epoch) {
      const date = new Date(epoch)
      if (Number.isNaN(date.getTime())) return ''
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }

    function DeskBoard(props) {
      const { renderSlot, SessionProvider, sessions, openWorkspace, workspaces } = props
      const useSessionsHook = props.useSessions
      useLocaleRevision()
      const sessionList = useSessionsHook ? useSessionsHook((state) => state) : null

      const [storedInit] = useState(readStoredWindows)
      const [data, setData] = useState(null)
      const [loadError, setLoadError] = useState(null)
      const [windows, setWindows] = useState(() => storedInit ?? [])
      const [windowsHydrated, setWindowsHydrated] = useState(false)
      const [activeWindowId, setActiveWindowId] = useState(null)
      const [runningBySession, setRunningBySession] = useState({})
      const [trayOpen, setTrayOpen] = useState(false)
      const [retryingTaskId, setRetryingTaskId] = useState(null)
      const [restoringArchiveId, setRestoringArchiveId] = useState(null)
      const [handoffBusyId, setHandoffBusyId] = useState(null)
      const [resumingHandoffId, setResumingHandoffId] = useState(null)
      const [modal, setModal] = useState(null)
      const [toast, setToast] = useState(null)
      const [focusNoteId, setFocusNoteId] = useState(null)
      const [box, setBox] = useState({ w: 1120, h: 760 })
      const [, setWorkspaceRevision] = useState(0)

      const stageRef = useRef(null)
      const imageInputRef = useRef(null)
      const stateTextRef = useRef('')
      const toastTimerRef = useRef(0)
      const boxRef = useRef({ w: 1120, h: 760 })
      const zCounterRef = useRef(0)
      const winDragRef = useRef(null)

      const notify = useCallback((message) => {
        setToast(message)
        window.clearTimeout(toastTimerRef.current)
        toastTimerRef.current = window.setTimeout(() => setToast(null), 3400)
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
        if (!trayOpen) return undefined
        const onKey = (event) => { if (event.key === 'Escape') setTrayOpen(false) }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [trayOpen])

      const workspaceSnapshot = workspaces && workspaces.list && typeof workspaces.list.getSnapshot === 'function'
        ? workspaces.list.getSnapshot()
        : null
      const nativeWorkspaces = workspaceSnapshot && Array.isArray(workspaceSnapshot.items)
        ? workspaceSnapshot.items
        : []
      const workspacesReady = !workspaceSnapshot || workspaceSnapshot.phase !== 'pending'
      const slots = data && data.desks && typeof data.desks === 'object' ? data.desks : {}
      const desks = nativeWorkspaces.map((item) => {
        const slot = slots[item.workspaceId] || { notes: [], refs: {}, tasks: [], memory: [] }
        return {
          ...slot,
          id: item.workspaceId,
          workspaceId: item.workspaceId,
          name: !item.title ? tt('workspace.untitled')
            : (item.title === 'default-workspace' ? tt('workspace.default') : item.title),
          path: item.path || '',
          sessionIds: Array.isArray(item.sessionIds) ? [...item.sessionIds] : [],
        }
      })
      const desk = data ? (desks.find((d) => d.id === data.activeWorkspaceId) || desks[0] || null) : null
      const deskId = desk ? desk.id : null

      // Restore the open windows once the first state arrives. A fresh desk stays
      // quiet: conversations open from the dock or the task tray, never forced.
      useEffect(() => {
        if (!data || !workspacesReady || windowsHydrated) return
        let next = windows.filter((w) => {
          const owner = desks.find((d) => d.id === w.deskId)
          return Boolean(owner && owner.sessionIds.includes(w.sessionId))
        })
        next = settleWindowRects(next, boxRef.current)
        if (next.length > 0) {
          zCounterRef.current = Math.max(zCounterRef.current, ...next.map((w) => Number(w.z) || 0))
          const mine = next.filter((w) => w.deskId === desk?.id).sort((a, b) => (a.z || 0) - (b.z || 0))
          if (mine.length > 0) setActiveWindowId(mine[mine.length - 1].sessionId)
        }
        setWindows(next)
        setWindowsHydrated(true)
      }, [data, windows, windowsHydrated, workspacesReady])

      useEffect(() => {
        if (!windowsHydrated) return
        setWindows((current) => {
          const next = settleWindowRects(current, boxRef.current)
          return next === current ? current : next
        })
      }, [box.w, box.h, windowsHydrated])

      // Window positions are client-side furniture; keep them per profile.
      useEffect(() => {
        if (!windowsHydrated) return
        try { window.localStorage.setItem(WINDOW_STORE_KEY, JSON.stringify(windows)) } catch {}
      }, [windows, windowsHydrated])

      const deskWindows = desk ? windows.filter((w) => w.deskId === desk.id) : []
      const orderedWindows = [...deskWindows].sort((a, b) => (a.z || 0) - (b.z || 0))
      const showChat = deskWindows.length > 0
      const compactChat = showChat && box.w < 1120
      const visibleTaskPapers = desk ? (desk.tasks ?? []).filter((task) => taskPaperVisible(task, desk)) : []
      const view = fitDesk(
        box,
        desk ? desk.notes : [],
        showChat && !compactChat,
        visibleTaskPapers.map((task) => ({
          x: task.paper?.x ?? 0, y: task.paper?.y ?? 0, w: TASK_PAPER_WIDTH, h: taskPaperHeight(task),
        })),
      )
      const { scale, offsetX, offsetY } = view
      const overlayLeft = compactChat ? box.w / 2 : view.availW / 2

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

      const patchNote = useCallback((noteId, patch) => {
        if (deskId) void doOp({ type: 'update-note', workspaceId: deskId, noteId, patch })
      }, [deskId, doOp])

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
        if (added) setFocusNoteId(added.id)
      }, [desk, doOp])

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
          if (current.some((w) => w.sessionId === sessionId)) {
            const top = current.reduce((max, w) => Math.max(max, Number(w.z) || 0), 0)
            zCounterRef.current = Math.max(zCounterRef.current, top + 1)
            return current.map((w) => (w.sessionId === sessionId ? { ...w, z: top + 1 } : w))
          }
          const count = current.filter((w) => w.deskId === ownerDeskId).length
          const rect = initialWindowRect(count, boxRef.current)
          zCounterRef.current += 1
          return [...current, { sessionId, deskId: ownerDeskId, ...rect, z: zCounterRef.current }]
        })
        setActiveWindowId(sessionId)
      }, [])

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

      const openChat = useCallback(() => {
        if (!desk) return
        const hasWindow = windows.some((w) => w.deskId === desk.id)
        if (hasWindow) { void newChatWindow(); return }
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
      }, [desk, windows, sessionList, openWindow, newChatWindow])

      const changeDesk = useCallback(async (nextDesk) => {
        if (!desk || nextDesk.id === desk.id) return
        setFocusNoteId(null)
        setTrayOpen(false)
        await doOp({ type: 'set-active-workspace', workspaceId: nextDesk.id })
      }, [desk, doOp])

      const submitLink = useCallback(async ({ title, url, app }) => {
        if (!desk) return
        const state = await doOp({ type: 'create-link', workspaceId: desk.id, title, url, app: Boolean(app) })
        if (state) setModal(null)
      }, [desk, doOp])

      const uploadImage = useCallback(async (file) => {
        if (!desk || !file) return
        if (!IMAGE_TYPES.includes(file.type)) { notify(tt('image.unsupported')); return }
        if (file.size > MAX_IMAGE_BYTES) { notify(tt('image.tooBig')); return }
        try {
          const { dataUrl, width, height } = await readImageFile(file)
          const result = await api('image', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ workspaceId: desk.id, name: file.name || tt('image.untitled'), data: dataUrl, width, height }),
          })
          applyIncoming(result.state)
        } catch (error) {
          notify(tt('image.failed', { message: String((error && error.message) || error) }))
        }
      }, [desk, applyIncoming, notify])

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

      const startWindowDrag = useCallback((event, win) => {
        if (event.button !== 0 || boxRef.current.w < 1120) return
        const target = event.target
        if (target && typeof target.closest === 'function' && target.closest('button, a, input, textarea')) return
        event.preventDefault()
        focusWindow(win.sessionId)
        winDragRef.current = { sessionId: win.sessionId, sx: event.clientX, sy: event.clientY, x: win.x, y: win.y }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch {}
      }, [focusWindow])

      const moveWindowDrag = useCallback((event) => {
        const drag = winDragRef.current
        if (!drag) return
        const maxX = Math.max(0, boxRef.current.w - 160)
        const maxY = Math.max(0, boxRef.current.h - 64)
        const x = clamp(drag.x + event.clientX - drag.sx, 0, maxX)
        const y = clamp(drag.y + event.clientY - drag.sy, 0, maxY)
        setWindows((current) => current.map((w) => (w.sessionId === drag.sessionId ? { ...w, x, y } : w)))
      }, [])

      const endWindowDrag = useCallback((event) => {
        if (!winDragRef.current) return
        winDragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch {}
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
          if (typeof result.sessionId === 'string' && result.sessionId !== '') openWindow(result.sessionId, deskId)
          notify(tt('handoff.resumed'))
        } catch (error) {
          notify(tt('handoff.resumeFailed', { message: String((error && error.message) || error) }))
        } finally {
          setResumingHandoffId(null)
        }
      }, [deskId, desk, resumingHandoffId, applyIncoming, openWindow, notify])

      const openDeliverable = useCallback((noteId) => {
        setFocusNoteId(noteId)
      }, [])

      const onDoubleClick = (event) => {
        const target = event.target
        if (target && typeof target.closest === 'function'
          && target.closest('button, input, textarea, a, .omd-note, .omd-taskpaper, .omd-chatwin, .omd-dock, .omd-dialog, .omd-tray')) return
        if (!desk) return
        void newChatWindow()
      }

      if (!data) {
        return h('div', { className: 'omd-root' },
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
        return h('div', { className: 'omd-root' },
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

      const activity = data.activity
      const summaries = sessionList && sessionList.byId ? sessionList.byId : {}
      const sessionRunning = (sessionId) => {
        const summary = summaries[sessionId]
        if (summary && typeof summary.running === 'boolean') return summary.running
        return typeof runningBySession[sessionId] === 'boolean' ? runningBySession[sessionId] : false
      }
      const chatRows = []
      for (const item of desks) {
        for (const sid of item.sessionIds) {
          const summary = summaries[sid]
          const blank = summary ? Boolean(summary.blank) : false
          if (blank) continue
          chatRows.push({
            sessionId: sid,
            deskId: item.id,
            deskName: item.name,
            title: blank ? tt('chat.untitled') : ((summary && summary.displayTitle) || tt('chat.untitled')),
            running: Boolean(summary && summary.running),
            blank,
            updatedAt: Number(summary && summary.updatedAt) || 0,
          })
        }
      }
      chatRows.sort((a, b) => (Number(b.running) - Number(a.running)) || (b.updatedAt - a.updatedAt))
      const runningChats = chatRows.filter((chat) => chat.running)
      const recentChats = chatRows.filter((chat) => !chat.running)
      const shownChats = [...runningChats, ...recentChats].slice(0, 10)
      const taskItems = []
      for (const owner of desks) {
        for (const task of owner.tasks ?? []) {
          const running = sessionRunning(task.sessionId)
          const status = effectiveTaskStatus(task, running)
          taskItems.push({
            task, owner, running, status,
            deliverable: task.deliverableNoteId ? ((owner.notes ?? []).find((note) => note.id === task.deliverableNoteId) ?? null) : null,
            updatedMs: Date.parse(task.updatedAt) || 0,
          })
        }
      }
      taskItems.sort((a, b) => (TASK_ORDER[a.status] - TASK_ORDER[b.status]) || (b.updatedMs - a.updatedMs))
      const openTaskItems = taskItems.filter((item) => item.status !== 'done')
      const doneTaskItems = taskItems.filter((item) => item.status === 'done')
      const shownOpenTasks = openTaskItems.slice(0, 10)
      const shownDoneTasks = doneTaskItems.slice(0, 6)
      const attentionTaskCount = openTaskItems.length
      const memories = Array.isArray(data.memories) ? data.memories : []
      const deskMemory = Array.isArray(desk.memory)
        ? [...desk.memory].sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0))
        : []
      const shownDeskMemory = deskMemory.slice(0, 8)
      const archivedDesks = Object.values(data.archivedDesks || {})
        .filter((entry) => entry && typeof entry.workspaceId === 'string')
        .sort((a, b) => (Date.parse(b.archivedAt) || 0) - (Date.parse(a.archivedAt) || 0))
      const refsOf = (sessionId) => (desk.refs?.[sessionId] ?? []).map((id) => desk.notes.find((n) => n.id === id)).filter(Boolean)
      const noteCount = desk.notes.filter((note) => objectKind(note) === 'note').length
      const countLabel = noteCount === desk.notes.length
        ? tt('top.notes', { n: desk.notes.length })
        : tt('top.objects', { n: desk.notes.length })
      // A draft shows "writing" only while the conversation that owns it is running.
      // The sessions store is authoritative here: a closed window resets its local status
      // even though the DSH Session keeps running in the background.
      const writingFor = (note) => {
        if (!note.draft) return false
        const sid = note.draftSessionId
        if (!sid) return false
        return sessionRunning(sid)
      }

      const renderChatRow = (chat) => h('button', {
        key: chat.sessionId, type: 'button',
        className: 'omd-taskrow' + (chat.running ? ' is-running' : ''),
        title: chat.title,
        onClick: () => { void openTask(chat.sessionId) },
      },
        h('span', { className: 'omd-taskdot' + (chat.running ? ' is-running' : (chat.blank ? ' is-blank' : '')) }),
        h('span', { className: 'omd-tasktext' },
          h('span', { className: 'omd-tasktitle' }, chat.title),
          h('span', { className: 'omd-tasksub' }, chat.deskName + (chat.updatedAt ? ` · ${clockLabel(chat.updatedAt)}` : '')),
        ),
      )

      const renderTaskItem = (item) => {
        const { task, owner, status } = item
        const steps = Array.isArray(task.steps) ? task.steps : []
        const sub = [owner.name]
        if (steps.length > 0) sub.push(tt('task.stepsProgress', { done: steps.filter((step) => step.status === 'done').length, total: steps.length }))
        if (task.attempts > 1) sub.push(tt('task.attempt', { n: task.attempts }))
        if (status === 'waiting' || status === 'failed' || status === 'interrupted') sub.push(tt('task.status.' + status))
        if (item.updatedMs) sub.push(clockLabel(item.updatedMs))
        const canRetry = status === 'failed' || status === 'interrupted'
        // A waiting task is idle on the user, so it can also be dismissed from the tray.
        const canRemove = status !== 'running'
        return h('div', { key: task.id, className: 'omd-taskitem is-' + status, 'data-task-id': task.id },
          h('button', {
            type: 'button', className: 'omd-taskrow omd-taskitem-main', title: task.title,
            onClick: () => { void openTask(task.sessionId) },
          },
            h('span', { className: 'omd-taskdot is-' + status, 'aria-hidden': true }),
            h('span', { className: 'omd-tasktext' },
              h('span', { className: 'omd-tasktitle' }, task.title),
              h('span', { className: 'omd-tasksub' }, sub.join(' · ')),
            ),
          ),
          canRetry ? h('button', {
            type: 'button', className: 'omd-taskaction' + (status === 'failed' ? ' is-retry' : ''),
            disabled: retryingTaskId === task.id,
            title: status === 'failed' ? tt('task.retry') : tt('task.continue'),
            onClick: () => { void continueTask(task, owner.id) },
          }, retryingTaskId === task.id ? tt('task.continuingShort') : status === 'failed' ? tt('task.retry') : tt('task.continue')) : null,
          status === 'waiting' ? h('button', {
            type: 'button', className: 'omd-taskaction',
            onClick: () => { void openTask(task.sessionId) },
          }, tt('task.reply')) : null,
          canRemove ? h('button', {
            type: 'button', className: 'omd-taskremove', title: tt('task.remove'), 'aria-label': tt('task.remove'),
            onClick: () => removeTask(owner.id, task.id),
          }, h(XIcon, { size: 10 })) : null,
        )
      }

      return h('div', { className: 'omd-root' },
        h('style', null, CSS),
        h('header', { className: 'omd-ui omd-top' },
          h('div', { className: 'omd-brand', role: 'img', 'aria-label': tt('brand.name'), title: tt('brand.name') },
            h(BrandMark, { size: 36 }),
          ),
          h('nav', { className: 'omd-tabs', 'aria-label': tt('top.desks') },
            desks.map((item) => h('button', {
              key: item.id, type: 'button', className: 'omd-tab',
              'aria-current': item.id === desk.id ? 'page' : undefined,
              title: item.path ? `${item.name}\n${item.path}` : item.name,
              onClick: () => { void changeDesk(item) },
            }, h(DeskIcon, { size: 16 }), h('span', null, item.name))),
          ),
          h('div', { className: 'omd-topright' },
            h('button', {
              type: 'button', className: 'omd-tasktoggle', 'aria-haspopup': 'dialog',
              'aria-expanded': trayOpen ? 'true' : 'false', title: tt('tasks.title'), 'aria-label': tt('tasks.title'),
              onClick: () => setTrayOpen((value) => !value),
            },
              h(TaskIcon, { size: 16 }),
              h('span', { className: 'omd-taskbtn-label' }, tt('tasks.label')),
              attentionTaskCount > 0 ? h('span', { className: 'omd-taskcount' }, String(attentionTaskCount)) : null,
            ),
            h('span', { className: 'omd-topinfo' }, countLabel),
          ),
        ),
        h('main', { className: 'omd-stage', ref: stageRef, onDoubleClick },
          h('div', {
            className: 'omd-scene',
            style: { transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`, display: compactChat ? 'none' : undefined },
          },
            desk.notes.map((note) => {
              if (objectKind(note) !== 'note') {
                return h(ObjectCard, { key: note.id, note, scale, onPatch: patchNote, onDelete: removeNote, onQuote: quoteNote })
              }
              return h(NoteCard, {
                key: note.id, note, scale,
                onPatch: patchNote, onDelete: removeNote, onQuote: quoteNote,
                autofocus: focusNoteId === note.id,
                writing: writingFor(note),
                onResumeHandoff: (noteId) => { void resumeHandoff(noteId) },
                resumeBusy: resumingHandoffId === note.id,
              })
            }),
            visibleTaskPapers.map((task) => {
              const status = effectiveTaskStatus(task, sessionRunning(task.sessionId))
              const deliverable = task.deliverableNoteId
                ? ((desk.notes ?? []).find((note) => note.id === task.deliverableNoteId) ?? null)
                : null
              return h(TaskPaper, {
                key: task.id, task, scale, status, deliverable,
                retrying: retryingTaskId === task.id,
                onMove: moveTaskPaper,
                onHide: hideTaskPaper,
                onRetry: (taskId) => { const current = (desk.tasks ?? []).find((entry) => entry.id === taskId); if (current) void continueTask(current, desk.id) },
                onOpenConversation: () => { void openTask(task.sessionId) },
                onOpenDeliverable: openDeliverable,
              })
            }),
          ),
          desk.notes.length === 0 && visibleTaskPapers.length === 0 && !showChat ? h(EmptyDesk, { onOpenChat: openChat, onAddNote: () => { void addNote() } }) : null,
          orderedWindows.map((win, index) => {
            const summary = summaries[win.sessionId]
            const running = runningBySession[win.sessionId] ?? Boolean(summary && summary.running)
            const act = activity && activity.deskId === desk.id && (!activity.sessionId || activity.sessionId === win.sessionId) ? activity.text : ''
            const title = summary && !summary.blank ? (summary.displayTitle || tt('chat.title')) : tt('chat.untitled')
            return h(DeskWindow, {
              key: win.sessionId,
              win: compactChat
                ? { ...win, x: 12, y: 12, w: Math.max(260, box.w - 24), h: Math.max(300, box.h - 24), z: index }
                : { ...win, z: index },
              title, running,
              stateText: act || tt('chat.working'),
              refs: refsOf(win.sessionId),
              active: activeWindowId === win.sessionId,
              sessions, SessionProvider, renderSlot, openWorkspace,
              onStatus: setRunning,
              onClose: () => closeWindow(win.sessionId),
              onNewChat: () => { void newChatWindow() },
              onRemoveRef: (noteId) => removeRef(win.sessionId, noteId),
              onFocus: focusWindow,
              onDragStart: startWindowDrag, onDragMove: moveWindowDrag, onDragEnd: endWindowDrag,
              canHandoff: Boolean(summary && !summary.blank),
              handoffBusy: handoffBusyId === win.sessionId,
              onHandoff: (sessionId) => { void requestHandoff(sessionId) },
            })
          }),
          h('div', { className: 'omd-ui omd-dock', role: 'toolbar', style: { left: overlayLeft, display: compactChat ? 'none' : undefined } },
            h('button', {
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
          toast ? h('div', { className: 'omd-ui omd-toast', role: 'status', style: { left: overlayLeft } }, toast) : null,
          modal && modal.kind === 'link' ? h(LinkDialog, {
            app: Boolean(modal.app),
            onCancel: () => setModal(null),
            onSubmit: (value) => { void submitLink({ ...value, app: Boolean(modal.app) }) },
          }) : null,
        ),
        trayOpen ? h(React.Fragment, null,
          h('div', { className: 'omd-ui omd-tray-shade', onClick: () => setTrayOpen(false) }),
          h('aside', { className: 'omd-ui omd-tray', role: 'dialog', 'aria-label': tt('tasks.title') },
            h('div', { className: 'omd-tray-head' },
              h('div', { className: 'omd-tray-title' }, tt('tasks.title')),
              h('button', {
                type: 'button', className: 'omd-tray-close', 'aria-label': tt('common.close'), title: tt('common.close'),
                onClick: () => setTrayOpen(false),
              }, h(XIcon, { size: 13 })),
            ),
            h('div', { className: 'omd-tray-scroll' },
              h('section', { className: 'omd-tray-section omd-tray-tasks' },
                h('div', { className: 'omd-tray-heading' }, tt('tasks.real')),
                openTaskItems.length === 0 && doneTaskItems.length === 0
                  ? h('p', { className: 'omd-tray-empty' }, tt('tasks.emptyReal'))
                  : null,
                shownOpenTasks.map(renderTaskItem),
                openTaskItems.length > shownOpenTasks.length
                  ? h('p', { className: 'omd-tray-more' }, tt('task.moreOpen', { n: openTaskItems.length - shownOpenTasks.length }))
                  : null,
                shownDoneTasks.length > 0
                  ? h('div', { className: 'omd-tray-subheading' }, tt('task.doneGroup'))
                  : null,
                shownDoneTasks.map(renderTaskItem),
                doneTaskItems.length > shownDoneTasks.length
                  ? h('p', { className: 'omd-tray-more' }, tt('task.moreDone', { n: doneTaskItems.length - shownDoneTasks.length }))
                  : null,
              ),
              h('section', { className: 'omd-tray-section' },
                h('div', { className: 'omd-tray-heading' }, tt('tasks.conversations')),
                shownChats.length > 0
                  ? shownChats.map(renderChatRow)
                  : h('p', { className: 'omd-tray-empty' }, tt('tasks.empty')),
                chatRows.length > shownChats.length
                  ? h('p', { className: 'omd-tray-more' }, tt('tasks.moreChats', { n: chatRows.length - shownChats.length }))
                  : null,
              ),
              h('section', { className: 'omd-tray-section omd-tray-desk-memory' },
                h('div', { className: 'omd-tray-heading' }, tt('deskMemory.title', { n: deskMemory.length })),
                shownDeskMemory.length > 0
                  ? shownDeskMemory.map((entry) => h('div', { key: entry.id, className: 'omd-memory' },
                      h('span', null, entry.text),
                      h('button', {
                        type: 'button', title: tt('deskMemory.remove'), 'aria-label': tt('deskMemory.remove'),
                        onClick: () => { void doOp({ type: 'forget-desk-memory', workspaceId: desk.id, id: entry.id }) },
                      }, h(XIcon, { size: 10 })),
                    ))
                  : h('p', { className: 'omd-tray-empty' }, tt('deskMemory.empty')),
                deskMemory.length > shownDeskMemory.length
                  ? h('p', { className: 'omd-tray-more' }, tt('deskMemory.more', { n: deskMemory.length - shownDeskMemory.length }))
                  : null,
              ),
              archivedDesks.length > 0 ? h('section', { className: 'omd-tray-section omd-tray-archived' },
                h('div', { className: 'omd-tray-heading' }, tt('archived.title', { n: archivedDesks.length })),
                h('p', { className: 'omd-tray-empty' }, tt('archived.hint')),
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
                    type: 'button', className: 'omd-archive-restore',
                    disabled: restoringArchiveId === entry.workspaceId,
                    onClick: () => { void restoreArchived(entry) },
                  }, restoringArchiveId === entry.workspaceId ? tt('archived.restoring') : tt('archived.restore')),
                )),
              ) : null,
              h('section', { className: 'omd-tray-section' },
                h('div', { className: 'omd-tray-heading' }, tt('memories.title')),
                memories.length > 0
                  ? memories.map((memory) => h('div', { key: memory.id, className: 'omd-memory' },
                      h('span', null, memory.text),
                      h('button', {
                        type: 'button', title: tt('memories.remove'), 'aria-label': tt('memories.remove'),
                        onClick: () => { void doOp({ type: 'forget-memory', id: memory.id }) },
                      }, h(XIcon, { size: 10 })),
                    ))
                  : h('p', { className: 'omd-tray-empty' }, tt('memories.empty')),
              ),
            ),
            h('div', { className: 'omd-tray-foot' },
              h('button', {
                type: 'button', className: 'omd-tray-new',
                onClick: () => { setTrayOpen(false); void newChatWindow() },
              }, h(PlusIcon, { size: 14 }), tt('tasks.newChat')),
            ),
          ),
        ) : null,
      )
    }

    // ------------------------------------------------------------- 注册

    return {
      inject: ['slots', 'locale', 'sessions', 'workspaces'],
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
        const openWorkspace = (workspaceId, adopt) => {
          const uiWorkspace = ctx.get('uiWorkspace')
          if (!uiWorkspace || typeof uiWorkspace.openWorkspace !== 'function') return undefined
          return uiWorkspace.openWorkspace(workspaceId, adopt)
        }

        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 48, label: () => tt('panel.title'),
        }, PanelIcon)), 'on-my-desk: sidebar entry')

        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID,
          children: { 'on-my-desk.chat': { kind: 'single', scope: 'session' } },
          inject: () => ({ sessions, openWorkspace, workspaces }),
        }, DeskBoard)), 'on-my-desk: desk panel')

        ctx.effect(() => ctx.slots.inject('on-my-desk.chat', () => ctx.slots.register({
          name: 'on-my-desk.chat',
        }, DeskChat)), 'on-my-desk: embedded conversation')

      },
    }
  },
})
