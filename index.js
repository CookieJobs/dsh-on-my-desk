/**
 * dsh-on-my-desk — Host half.
 *
 * Owns desks and the objects on them, gives a desk conversation its DSH Session,
 * exposes a small authenticated HTTP API to the Client half, and registers
 * the desk tools an Agent uses to read and write the same desk.
 */
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { extname, isAbsolute, join, resolve, sep } from 'node:path'

import {
  IMAGE_MIMES, MAX_DRAFT_APPEND, MAX_IMAGE_BYTES, MAX_MEMORY_TEXT, MAX_MEMORIES, MAX_NOTE_BODY, MAX_UNDERSTANDING, NOTE_COLORS,
  addDeskMemory, applyOp, archiveDesk, createChecklist, createCompare, createFile, createImage, createLive, createNote, createOutcome,
  createReceipt, createTask, createZone, deskById, ensureDesk, failTask, finishTask, fitNoteSize, handoffNotes, isCanvasNote, isFoldedNote,
  liveIsDue, makeRoomForNote, noteById, noteExcerpt, noteRole, noteTitle, normalizeState, nowIso, objectKind, progressEntries,
  purgeScratchNotes, recordProgressMilestone, respondReceipt, restoreArchivedDesk, retryTask, searchDeskMemory, seedAutoWidths,
  seedProgressPapers, taskById, taskQualifiesForProgress, uid, updateLive, updateTaskStep, visibleNotes, waitTask, writeHandoff,
  zoneMembers,
} from './lib/store.js'

export const name = 'on-my-desk'
export const inject = ['tools']

const ROUTE_PREFIX = '/on-my-desk/api'
const BRAND_ICON_FILE = new URL('./icon.png', import.meta.url)
const MAX_HTTP_BODY = 512 * 1024
const MAX_IMAGE_JSON_BODY = Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 64 * 1024
const SCENE_WIDTH = 1120
const MIME_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }
const IMAGE_LABEL = { note: '便签', link: '链接', app: '应用入口', image: '图片', file: '文件', zone: '桌区', stack: '一叠' }
const KIND_ORDER = ['note', 'link', 'app', 'image', 'file', 'zone', 'stack']
const STAMP_LABEL = { agreed: '已定', accepted: '已验收', void: '作废' }
const CORNER_LABEL = { focus: '重点', later: '待再看' }
const RECEIPT_STATUS_LABEL = { open: '待拍板', chosen: '已定', accepted: '已验收', rework: '待再改' }
const WEEKDAY_LABEL = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const errorMessage = (error) => (error instanceof Error ? error.message : String(error))

// Workspace files the desk may list or turn into a file card.
const FILE_LIST_LIMIT = 300
const FILE_LIST_MAX_DEPTH = 4
const FILE_LIST_MAX_BYTES = 5 * 1024 * 1024
const FILE_PREVIEW_MAX_BYTES = 2 * 1024 * 1024
const FILE_PREVIEW_CHARS = 800
const FILE_SKIP_DIRS = new Set([
  '.git', '.hg', '.svn', 'node_modules', 'dist', 'build', 'coverage', '.next', '.nuxt', '.cache',
  '.turbo', 'browser-screenshots', 'out', 'target', 'vendor', 'tmp', 'temp', '__pycache__',
])
const FILE_EXTENSIONS = new Set([
  'md', 'txt', 'json', 'yaml', 'yml', 'js', 'mjs', 'cjs', 'ts', 'tsx', 'jsx', 'css', 'html', 'py', 'rs', 'go',
  'sh', 'toml', 'csv', 'pdf', 'doc', 'docx', 'xlsx', 'pptx', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'log',
])
const FILE_TEXT_EXTENSIONS = new Set([
  'md', 'txt', 'json', 'yaml', 'yml', 'js', 'mjs', 'cjs', 'ts', 'tsx', 'jsx', 'css', 'html', 'py', 'rs', 'go',
  'sh', 'toml', 'csv', 'svg', 'log',
])

/** Identify the bytes rather than trusting a filename or a client MIME string. */
function sniffImageMime(bytes) {
  if (!bytes || bytes.length < 12) return null
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
    && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return 'image/png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  const ascii = (start, end) => bytes.subarray(start, end).toString('ascii')
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return 'image/gif'
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp'
  return null
}

const LINK_FETCH_TIMEOUT_MS = 12000

/** One-line clip used in prompts and tool results. */
function clip(value, max) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max)}…` : text
}

const HTML_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'",
  mdash: '—', ndash: '–', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', middot: '·',
}

function decodeHtml(value) {
  return String(value ?? '').replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g, (whole, entity) => {
    const key = entity.toLowerCase()
    if (key.startsWith('#')) {
      const code = key.startsWith('#x') ? parseInt(key.slice(2), 16) : parseInt(key.slice(1), 10)
      try { return Number.isFinite(code) ? String.fromCodePoint(code) : whole } catch { return whole }
    }
    return Object.prototype.hasOwnProperty.call(HTML_ENTITIES, key) ? HTML_ENTITIES[key] : whole
  })
}

function htmlToText(html) {
  const stripped = String(html ?? '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template|iframe|object)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article|blockquote|pre|table|ul|ol)\s*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  return decodeHtml(stripped)
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function metaContent(html, names) {
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const forward = new RegExp(`<meta\\b[^>]*(?:property|name|itemprop)\\s*=\\s*["']${escaped}["'][^>]*content\\s*=\\s*["']([^"']+)["'][^>]*>`, 'i')
    const backward = new RegExp(`<meta\\b[^>]*content\\s*=\\s*["']([^"']+)["'][^>]*(?:property|name|itemprop)\\s*=\\s*["']${escaped}["'][^>]*>`, 'i')
    const match = html.match(forward) || html.match(backward)
    if (match) return decodeHtml(match[1]).replace(/\s+/g, ' ').trim()
  }
  return ''
}

/**
 * Pull a page title, description and readable text excerpt from whatever the
 * configured web fetch provider returns. No model is involved here; this is
 * the cached first look that the Agent (and later conversations) can build on.
 */
function extractPageInfo(body, fallbackTitle = '') {
  const kind = body && body.kind === 'html' ? 'html' : 'text'
  const content = String(body?.content ?? '')
  let title = ''
  let description = ''
  let excerpt = ''
  if (kind === 'html') {
    const titleMatch = content.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
    if (titleMatch) title = decodeHtml(titleMatch[1]).replace(/\s+/g, ' ').trim()
    if (!title) title = metaContent(content, ['og:title', 'twitter:title'])
    description = metaContent(content, ['og:description', 'description', 'twitter:description'])
    const cleaned = content.replace(/<(script|style|noscript|svg|template|iframe|object|nav|footer|header|aside)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    const main = cleaned.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
      || cleaned.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)
      || cleaned.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)
    const text = htmlToText(main ? main[1] : cleaned).replace(/\s+/g, ' ').trim()
    if (!description) description = text.slice(0, 260)
    excerpt = text.slice(0, 600)
  } else {
    const text = content.replace(/\r\n/g, '\n').trim()
    title = text.split('\n').map((line) => line.trim()).find(Boolean) || ''
    description = text.replace(/\s+/g, ' ').slice(0, 260)
    excerpt = text.replace(/\s+/g, ' ').slice(0, 600)
  }
  title = clip(title || fallbackTitle, 180)
  description = clip(description, 500)
  excerpt = clip(excerpt, 600)
  return { title, description, excerpt }
}

function retryPromptText(task, previousError) {
  return `[桌上任务 · ${task.attempts > 1 ? '重试' : '继续'}] 请继续你负责的任务 [${task.id}]《${task.title}》。${previousError ? `上次没有完成：${previousError}。` : '上一轮执行中断了，任务还没有收尾。'}请先核对现有步骤和已经产出的东西，从未完成的部分接着做，不要重复已完成的工作；用 desk_task_step 更新步骤，需要用户拍板就用 desk_task_wait，完成后用 desk_task_finish（可指向桌上的交付便签），确实做不下去用 desk_task_fail 写清原因。`
}

function handoffRequestText(workspaceTitle) {
  return `[收工] 用户在工作区「${workspaceTitle}」的桌上点了「收工」。请只依据这次对话里真实发生的事，调用 desk_write_handoff 写一张给下一次对话看的简短交接卡：title 用几个字概括这一轮；done 只写 1–3 件用户能看懂的结果，decided 最多 2 条真正的决定，open 最多 2 条，每项都只写一句短话，不写测试数量、版本号、文件名、命令、内部步骤或过程日志；next 只写一项下一段对话立刻能做的具体动作。没有的项目就留空数组，不要编造；如果这次对话几乎没有产出，也如实写明并给一个诚实的下一步。写完只回一句「收工已经放在会话旁了」，不要重复整张卡。`
}

function handoffResumeText(noteId, title) {
  return `[接着做] 用户从会话旁的交接卡 [${noteId}]《${title}》按下了「接着做」。请先用 desk_read_note 读这张卡，再按需核对桌上的相关材料，从其中「下一步」开始推进；已经做成的事不要重做。如果下一步需要用户拍板，直接问。只有值得留在桌上的新东西才写上桌。`
}

export function apply(ctx) {
  // ------------------------------------------------------------------ storage

  const dshHome = (process.env.DSH_HOME ?? '').trim() || join(homedir(), '.dsh')
  const dataDir = join(dshHome, 'on-my-desk')
  const stateFile = join(dataDir, 'state.json')
  const assetDir = join(dataDir, 'assets')
  mkdirSync(dataDir, { recursive: true })
  mkdirSync(assetDir, { recursive: true })

  let state
  try {
    const parsed = JSON.parse(readFileSync(stateFile, 'utf8'))
    state = normalizeState(parsed)
    if (state === null) throw new Error('stored state has an unexpected shape')
  } catch (error) {
    if (existsSync(stateFile)) {
      // Keep the unreadable file beside the new state rather than deleting it.
      try {
        renameSync(stateFile, `${stateFile}.broken-${Date.now()}`)
      } catch {}
    }
    state = seedState()
    writeState()
  }

  function writeState() {
    const temporary = `${stateFile}.tmp`
    writeFileSync(temporary, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
    renameSync(temporary, stateFile)
  }

  // ------------------------------------------------ native workspace bridge

  /**
   * Workspaces are owned by DSH, never by this plugin. The Registry is optional
   * at composition time, so look it up lazily and degrade to an empty list
   * rather than inventing a parallel registry.
   */
  function workspaceRegistry() {
    const service = ctx.get('workspaceRegistry')
    return service && typeof service.list === 'function' ? service : null
  }

  function nativeWorkspaces() {
    const registry = workspaceRegistry()
    if (!registry) return []
    try {
      const list = registry.list()
      return Array.isArray(list) ? list : []
    } catch {
      return []
    }
  }

  function nativeWorkspace(workspaceId) {
    return nativeWorkspaces().find((workspace) => workspace.id === workspaceId)
  }

  function workspaceOfSession(sessionId) {
    if (typeof sessionId !== 'string' || sessionId === '') return undefined
    return nativeWorkspaces().find((workspace) => Array.isArray(workspace.sessionIds) && workspace.sessionIds.includes(sessionId))
  }

  function workspaceTitle(workspaceId) {
    return nativeWorkspace(workspaceId)?.title
      || state.workspaceMeta?.[workspaceId]?.title
      || '工作区'
  }

  /**
   * The directory a Workspace's new Sessions start in. Since DSH 0.4 a
   * Workspace has no `path` of its own: its default environment owns the
   * directories, and `mainDirectory` gives the primary one.
   */
  function workspaceDirectory(workspace) {
    if (!workspace) return ''
    const environments = workspaceRegistry()?.environments
    const environmentId = workspace.defaultEnvironmentId
    if (!environments || typeof environments.mainDirectory !== 'function') return ''
    if (typeof environmentId !== 'string' || environmentId === '') return ''
    try {
      const directory = environments.mainDirectory(environmentId)
      return typeof directory === 'string' ? directory : ''
    } catch {
      return ''
    }
  }

  function deskTitle(desk) {
    return workspaceTitle(desk.workspaceId)
  }

  /**
   * Keep sidecar data safe when a workspace is removed in DSH, and remember
   * the last seen title/path for archive metadata. Removal never deletes the
   * desk, its notes, tasks, memory or image files.
   */
  function reconcileNativeWorkspaces() {
    const registry = workspaceRegistry()
    if (!registry) return false
    let list
    try { list = registry.list() } catch { return false }
    if (!Array.isArray(list)) return false
    let changed = false
    for (const workspace of list) {
      const title = typeof workspace.title === 'string' ? workspace.title.slice(0, 240) : ''
      const path = workspaceDirectory(workspace).slice(0, 4000)
      const sessionIds = Array.isArray(workspace.sessionIds) ? [...workspace.sessionIds] : []
      const previous = state.workspaceMeta?.[workspace.id]
      const previousIds = Array.isArray(previous?.sessionIds) ? previous.sessionIds : []
      const sessionsChanged = sessionIds.length !== previousIds.length
        || sessionIds.some((id, index) => id !== previousIds[index])
      if (!previous || previous.title !== title || previous.path !== path || sessionsChanged) {
        if (!state.workspaceMeta) state.workspaceMeta = {}
        state.workspaceMeta[workspace.id] = { title, path, sessionIds }
        changed = true
      }
    }
    const liveIds = new Set(list.map((workspace) => workspace.id))
    for (const workspaceId of Object.keys(state.desks)) {
      if (liveIds.has(workspaceId)) continue
      if (archiveDesk(state, workspaceId)) changed = true
    }
    if (state.activeWorkspaceId && !liveIds.has(state.activeWorkspaceId)) {
      state.activeWorkspaceId = null
      changed = true
    }
    if (changed) writeState()
    return changed
  }

  reconcileNativeWorkspaces()
  const seededWidths = seedAutoWidths(state)
  const seededProgress = seedProgressPapers(state)
  // Scratch papers never outlive the page that wrote them: clear any left over
  // from a crash or a closed tab when the Host starts.
  const purgedScratch = purgeScratchNotes(state)
  if (seededWidths || seededProgress || purgedScratch) writeState()

  /** Last thing the Agent did on a desk, shown while that conversation is still working. */
  let activity = null

  function touchActivity(deskId, text, sessionId, highlightIds) {
    const at = nowIso()
    const highlighted = Array.isArray(highlightIds)
      ? [...new Set(highlightIds.filter((id) => typeof id === 'string' && id !== ''))].slice(0, 8)
      : []
    activity = {
      deskId, sessionId: sessionId ?? null, text, at,
      ...(highlighted.length > 0 ? { highlight: { noteIds: highlighted, at } } : {}),
    }
  }

  function sessionOf(exec) {
    return exec?.agent?.session?.id
  }

  function publicState() {
    return { ...state, activity }
  }

  const assetFile = (object) => join(assetDir, `${object.id}.${MIME_EXT[object.mime] ?? 'bin'}`)
  function removeAsset(object) {
    if (!object || objectKind(object) !== 'image') return
    try { unlinkSync(assetFile(object)) } catch {}
  }

  function shortTime(value) {
    const parsed = typeof value === 'number' ? value : Date.parse(String(value ?? ''))
    if (!Number.isFinite(parsed)) return clip(value, 24)
    const date = new Date(parsed)
    const pad = (n) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  function formatBytes(size) {
    const n = Number(size)
    if (!Number.isFinite(n) || n < 0) return ''
    if (n < 1024) return `${n} B`
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`
    return `${(n / 1024 / 1024).toFixed(1)} MB`
  }

  /** Stamps, folded corners and reminders shown next to any note-like paper. */
  function marksReminderText(note) {
    const bits = []
    const marks = note?.marks
    if (marks && typeof marks === 'object') {
      if (marks.stamp && STAMP_LABEL[marks.stamp]) bits.push(`盖章：${STAMP_LABEL[marks.stamp]}`)
      if (marks.corner && CORNER_LABEL[marks.corner]) bits.push(`折角：${CORNER_LABEL[marks.corner]}`)
    }
    const reminder = note?.reminder
    if (reminder && typeof reminder.at === 'string' && reminder.at !== '') {
      const due = Date.parse(reminder.at)
      const parts = [`约定：${shortTime(reminder.at)}`]
      if (reminder.done) parts.push('已完成')
      else if (Number.isFinite(due) && due <= Date.now()) parts.push('到期')
      if (reminder.text) parts.push(clip(reminder.text, 40))
      bits.push(parts.join(' · '))
    }
    return bits.join(' · ')
  }

  function receiptStatusLabel(receipt) {
    if (receipt?.status === 'open' && receipt?.kind === 'acceptance') return '待验收'
    return RECEIPT_STATUS_LABEL[receipt?.status] ?? '待拍板'
  }

  /** One-line state of a receipt: status, options, what was chosen or said. */
  function receiptDetail(note, long = false) {
    const receipt = note?.receipt ?? {}
    const bits = [receiptStatusLabel(receipt)]
    const options = Array.isArray(receipt.options) ? receipt.options : []
    if (options.length > 0) {
      bits.push(`选项：${options.map((option) => `${option.id}.${clip(option.label, long ? 60 : 26)}`).join(' / ')}`)
    }
    const chosen = options.find((option) => option.id === receipt.choiceId)
    if (chosen) bits.push(`已选：${clip(chosen.label, long ? 80 : 36)}`)
    if (receipt.response) bits.push(`${receipt.kind === 'acceptance' ? '反馈' : '另说'}：${clip(receipt.response, long ? 200 : 72)}`)
    return bits.join(' · ')
  }

  function cadenceText(live) {
    const cadence = live?.cadence
    if (cadence === 'daily' || cadence === 'weekly') {
      const time = typeof live?.time === 'string' && live.time ? live.time : '09:00'
      if (cadence === 'daily') return `每天 ${time}`
      const weekday = Number.isInteger(live?.weekday) ? live.weekday : 1
      return `每${WEEKDAY_LABEL[weekday] ?? '周一'} ${time}`
    }
    return '手动刷新'
  }

  /** Refresh cadence, last update and whether a refresh is pending. */
  function liveDetail(note, long = false) {
    const live = note?.live ?? {}
    const bits = [cadenceText(live)]
    if (live.cadence && live.cadence !== 'manual' && live.auto === false) bits.push('自动刷新已关')
    bits.push(`上次更新 ${shortTime(live.updatedAt || note?.updatedAt)}`)
    if (live.pendingAt) bits.push('正在等待刷新')
    if (long && live.prompt) bits.push(`刷新要求：${clip(live.prompt, 200)}`)
    const history = Array.isArray(live.history) ? live.history : []
    if (long && history.length > 0) bits.push(`旧版 ${history.length} 份`)
    return bits.join(' · ')
  }

  function clipDetail(note, long = false) {
    const meta = note?.clip ?? {}
    const bits = []
    if (meta.sourceLabel) bits.push(`来自：${clip(meta.sourceLabel, long ? 120 : 44)}`)
    else if (meta.sourceKind === 'link' || meta.url) bits.push('来自：链接')
    else if (meta.sourceKind === 'session') bits.push('来自：对话')
    else if (meta.sourceKind === 'note') bits.push('来自：桌上的纸')
    if (long && meta.url) bits.push(meta.url)
    bits.push(`引文：${clip(note?.body, long ? 600 : 120)}`)
    return bits.join(' · ')
  }

  function compareDetail(desk, note, long = false) {
    const compare = note?.compare ?? {}
    const beforeLabel = compare.beforeLabel || '改前'
    const afterLabel = compare.afterLabel || '改后'
    const bits = [`${beforeLabel} / ${afterLabel}`]
    if (compare.mode === 'image') {
      const before = compare.beforeImageId ? noteById(desk, compare.beforeImageId) : null
      const after = compare.afterImageId ? noteById(desk, compare.afterImageId) : null
      bits.push(`改前图：${before ? `《${noteTitle(before, 24)}》` : '（缺图）'}；改后图：${after ? `《${noteTitle(after, 24)}》` : '（缺图）'}`)
    } else {
      bits.push(`改前：${clip(compare.before, long ? 160 : 60)}`)
      bits.push(`改后：${clip(compare.after, long ? 160 : 60)}`)
    }
    return bits.join(' · ')
  }

  function fileDetail(object, long = false) {
    const bits = [object.path || object.name || '（未知路径）']
    if (Number.isFinite(object.size)) bits.push(formatBytes(object.size) || `${object.size} B`)
    if (object.mtime) bits.push(`修改于 ${shortTime(object.mtime)}`)
    if (object.preview) bits.push(`预览：${clip(object.preview, long ? 800 : 100)}`)
    else bits.push('（没有文本预览）')
    return bits.join(' · ')
  }

  function centreInsideZone(zone, object) {
    const zx = Number(zone.x)
    const zy = Number(zone.y)
    const zw = Number(zone.w)
    const zh = Number(zone.h)
    const cx = Number(object.x) + Number(object.w) / 2
    const cy = Number(object.y) + Number(object.h) / 2
    return Number.isFinite(zx) && Number.isFinite(zy) && Number.isFinite(zw) && Number.isFinite(zh)
      && Number.isFinite(cx) && Number.isFinite(cy)
      && cx >= zx && cx <= zx + zw && cy >= zy && cy <= zy + zh
  }

  function zoneMemberList(desk, zone) {
    try {
      return zoneMembers(desk, zone.id) ?? []
    } catch {
      // Same paper-only geometry as the store helper: a stack card is a
      // container, not one of the "sheets inside" the zone.
      return (desk.notes ?? []).filter((item) => {
        const kind = objectKind(item)
        if (kind === 'zone' || kind === 'stack') return false
        return isCanvasNote(item) && centreInsideZone(zone, item)
      })
    }
  }

  function zoneDetail(desk, zone, long = false) {
    const members = zoneMemberList(desk, zone)
    const bits = [`${Math.round(Number(zone.w) || 0)}×${Math.round(Number(zone.h) || 0)}`, `里面 ${members.length} 张`]
    if (long && members.length > 0) {
      bits.push(members.map((member) => `[${member.id}]${paperLabel(member)}《${noteTitle(member, 24)}》`).join('、'))
    }
    return bits.join(' · ')
  }

  function stackMemberNotes(desk, stack) {
    const ids = Array.isArray(stack.noteIds) ? stack.noteIds : []
    return ids.map((id) => noteById(desk, id)).filter(Boolean)
  }

  function stackDetail(desk, stack, long = false) {
    const members = stackMemberNotes(desk, stack)
    const titles = members.map((member) => `[${member.id}]《${noteTitle(member, long ? 40 : 24)}》`).join('、')
    return `${members.length} 张${titles ? `：${titles}` : ''}`
  }

  function objectCounts(desk) {
    const counts = {
      note: 0, outcome: 0, doc: 0, checklist: 0, receipt: 0, live: 0, clip: 0, compare: 0,
      link: 0, app: 0, image: 0, file: 0, zone: 0, stack: 0,
    }
    for (const object of desk.notes) {
      if (objectKind(object) === 'note' && !isCanvasNote(object)) continue
      const key = objectKind(object) === 'note' ? noteRole(object) : objectKind(object)
      if (Object.prototype.hasOwnProperty.call(counts, key)) counts[key] += 1
    }
    const labels = {
      note: ['张', '便签'], outcome: ['张', '成果卡'], doc: ['篇', '文档'], checklist: ['张', '清单'],
      link: ['个', '链接'], app: ['个', '应用入口'], image: ['张', '图片'],
      receipt: ['张', '回执'], live: ['张', '活页'], clip: ['张', '剪报'], compare: ['张', '对照'],
      file: ['张', '文件卡'], zone: ['个', '桌区'], stack: ['个', '一叠'],
    }
    const parts = ['note', 'outcome', 'doc', 'checklist', 'link', 'app', 'image', 'receipt', 'live', 'clip', 'compare', 'file', 'zone', 'stack']
      .filter((kind) => counts[kind] > 0)
      .map((kind) => `${counts[kind]} ${labels[kind][0]}${labels[kind][1]}`)
    const handoffs = handoffNotes(desk).length
    const progress = progressEntries(desk).length
    const archived = desk.notes.filter((note) => objectKind(note) === 'note' && note.archivedAt
      && !['handoff', 'progress'].includes(noteRole(note))).length
    if (handoffs > 0) parts.push(`交接卡 ${handoffs} 张（在会话旁）`)
    if (progress > 0) parts.push(`进展 ${progress} 条（在「本桌」的「最近做成」里）`)
    if (archived > 0) parts.push(`已收起 ${archived} 张`)
    return parts.join('、')
  }

  function paperLabel(object) {
    if (objectKind(object) !== 'note') return IMAGE_LABEL[objectKind(object)] ?? '物件'
    const role = noteRole(object)
    if (role === 'outcome') return '成果卡'
    if (role === 'doc') return '文档'
    if (role === 'checklist') return '清单'
    if (role === 'receipt') return '回执'
    if (role === 'live') return '活页'
    if (role === 'clip') return '剪报'
    if (role === 'compare') return '对照'
    if (role === 'handoff') return '交接卡'
    if (role === 'progress') return '进展时间线'
    return '便签'
  }

  function objectAuthor(object) {
    return object.by === 'agent' ? 'Agent 放的' : '用户放的'
  }

  /** Cached fetched-page summary for a link / app entry, written for the model. */
  function linkMetaText(object, long = false) {
    const meta = object.linkMeta
    if (!meta) return ''
    if (meta.status === 'pending') return '页面读取中'
    if (meta.status === 'failed') return `页面读取失败${meta.error ? `（${clip(meta.error, 120)}）` : ''}`
    const bits = []
    if (meta.title) bits.push(`页面《${clip(meta.title, long ? 90 : 60)}》`)
    const gist = meta.description || meta.excerpt
    if (gist) bits.push(clip(gist, long ? 260 : 120))
    return bits.join('：')
  }

  /** Text mirrored into shared desk memory for an understood link/app entry. */
  function linkMemoryText(object) {
    const label = IMAGE_LABEL[objectKind(object)]
    const title = noteTitle(object, 60)
    if (object.understanding) return `${label}《${title}》：${object.understanding}`.slice(0, 1600)
    const meta = object.linkMeta
    const bits = []
    if (meta?.status === 'ready') {
      if (meta.title && meta.title !== title) bits.push(`页面标题《${clip(meta.title, 90)}》`)
      const gist = meta.description || meta.excerpt
      if (gist) bits.push(clip(gist, 360))
    }
    return `${label}《${title}》${bits.length > 0 ? `：${bits.join('；')}` : `：${object.url}`}`.slice(0, 1600)
  }

  function memoryTextForObject(object) {
    return `${IMAGE_LABEL[objectKind(object)]}《${noteTitle(object, 60)}》：${object.understanding ?? ''}`.slice(0, 1600)
  }

  function taskProgressText(task) {
    const steps = Array.isArray(task.steps) ? task.steps : []
    if (steps.length === 0) return '无步骤'
    return `步骤 ${steps.filter((step) => step.status === 'done').length}/${steps.length}`
  }

  function taskOneLine(task, desk) {
    const parts = [`[${task.id}]《${task.title}》`, task.status, taskProgressText(task)]
    if (task.status === 'waiting' && task.waitingQuestion) parts.push(`等用户确认：${clip(task.waitingQuestion, 120)}`)
    if (task.status === 'failed' && task.error) parts.push(`原因：${clip(task.error, 140)}`)
    if (task.deliverableNoteId) {
      const note = noteById(desk, task.deliverableNoteId)
      parts.push(`交付物：[${task.deliverableNoteId}]《${note ? noteTitle(note, 30) : '便签'}》`)
    }
    return parts.join(' · ')
  }

  function taskDetail(task, desk) {
    const lines = [taskOneLine(task, desk)]
    if (task.brief) lines.push(`  说明：${clip(task.brief, 300)}`)
    if (Array.isArray(task.steps) && task.steps.length > 0) {
      lines.push(`  步骤：${task.steps.map((step, index) => `${index + 1}.[${step.status}]${step.title}${step.note ? `（${clip(step.note, 80)}）` : ''}`).join('；')}`)
    }
    if (task.summary) lines.push(`  结果：${clip(task.summary, 300)}`)
    return lines.join('\n')
  }

  /** A compact, always-present index of the current desk so the Agent can choose what to read. */
  function manifestLines(desk) {
    const lines = []
    let chars = 0
    let shown = 0
    for (const object of desk.notes) {
      const kind = objectKind(object)
      // Members of a stack live inside their stack, not as separate canvas papers.
      if (kind === 'note' && object.stackedInto) continue
      let text
      if (kind === 'note') {
        const author = objectAuthor(object)
        const role = noteRole(object)
        const originText = object.origin?.sessionId ? ` · 来自会话 ${object.origin.sessionId}` : ''
        if (object.archivedAt) {
          text = `- 已收起 · ${paperLabel(object)} [${object.id}]《${noteTitle(object, 30)}》${author}（不在画布，在「本桌」的「收起与归档」里；需要时用 desk_read_note 读）`
        } else if (role === 'progress') {
          text = `- 进展时间线 [${object.id}] · ${progressEntries({ notes: [object] }).length} 条成果（不在画布，在「本桌」的「最近做成」里；用 desk_read_note 看全文）`
        } else if (role === 'handoff') {
          const next = clip(object.handoff?.next || '', 80)
          text = `- 交接卡 [${object.id}]《${noteTitle(object, 30)}》${author}（在会话旁，不在画布） · 完成 ${object.handoff?.done?.length ?? 0} 项${next ? ` · 下一步：${next}` : ''}`
        } else if (role === 'outcome') {
          text = `- 成果卡 [${object.id}]《${noteTitle(object, 30)}》${author}${originText} · ${isFoldedNote(object) ? '默认折叠' : '已展开'} · 结果：${clip(object.outcome?.result || noteExcerpt(object, 90), 110)}`
        } else if (role === 'checklist') {
          const items = Array.isArray(object.checklist?.items) ? object.checklist.items : []
          const done = items.filter((item) => item.done).length
          text = `- 清单 [${object.id}]《${noteTitle(object, 30)}》${author}${originText} · ${done}/${items.length} 完成 · ${clip(items.map((item) => item.text).join('、'), 100)}`
        } else if (role === 'doc') {
          text = `- 文档 [${object.id}]《${noteTitle(object, 30)}》${author}${originText} · ${object.body.length} 字${object.draft ? ' · 逐段写作中' : ''} · ${isFoldedNote(object) ? '封面折叠' : '已展开'}`
        } else if (role === 'receipt') {
          text = `- 回执 [${object.id}]《${noteTitle(object, 30)}》${author}${originText} · ${receiptDetail(object)}`
        } else if (role === 'live') {
          text = `- 活页 [${object.id}]《${noteTitle(object, 30)}》${author}${originText} · ${liveDetail(object)}`
        } else if (role === 'clip') {
          text = `- 剪报 [${object.id}]《${noteTitle(object, 30)}》${author}${originText} · ${clipDetail(object)}`
        } else if (role === 'compare') {
          text = `- 对照 [${object.id}]《${noteTitle(object, 30)}》${author}${originText} · ${compareDetail(desk, object)}`
        } else {
          const extra = noteExcerpt(object, 72)
          const folded = object.by === 'agent' ? ` · ${isFoldedNote(object) ? '默认折叠' : '已展开'}` : ''
          text = `- 便签 [${object.id}]《${noteTitle(object, 30)}》${author}${originText}${object.draft ? '（逐段写作中）' : ''}${folded} · ${object.body.length} 字${extra ? `：${extra}` : ''}`
        }
        const extra = marksReminderText(object)
        if (extra) text += ` · ${extra}`
      } else if (kind === 'image') {
        const bits = [`${object.naturalW}×${object.naturalH}`, `文件 ${assetFile(object)}`]
        if (object.understanding) bits.push(`理解：${clip(object.understanding, 180)}`)
        else bits.push('画面尚未看过（可 read_image）')
        text = `- 图片 [${object.id}]《${noteTitle(object, 40)}》${objectAuthor(object)} · ${bits.join(' · ')}`
      } else if (kind === 'file') {
        text = `- 文件 [${object.id}]《${noteTitle(object, 40)}》${objectAuthor(object)} · ${fileDetail(object)}`
      } else if (kind === 'zone') {
        text = `- 桌区 [${object.id}]《${noteTitle(object, 30)}》${objectAuthor(object)} · ${zoneDetail(desk, object)}`
      } else if (kind === 'stack') {
        text = `- 一叠 [${object.id}]《${noteTitle(object, 30)}》${objectAuthor(object)} · ${stackDetail(desk, object)}`
      } else {
        const bits = [object.url]
        const metaText = linkMetaText(object)
        if (metaText) bits.push(metaText)
        if (object.understanding) bits.push(`理解：${clip(object.understanding, 180)}`)
        text = `- ${IMAGE_LABEL[kind]} [${object.id}]《${noteTitle(object, 30)}》${objectAuthor(object)} · ${bits.join(' · ')}`
      }
      if (shown >= 30 || chars + text.length > 3800) {
        lines.push(`- （还有 ${desk.notes.length - shown} 件物品没有列出；用 desk_look 看全部。）`)
        break
      }
      lines.push(text)
      chars += text.length + 1
      shown += 1
    }
    return lines
  }

  // ------------------------------------------------------------- Agent tools

  function boundDesk(exec) {
    const sessionId = exec?.agent?.session?.id
    const workspace = workspaceOfSession(sessionId)
    if (!workspace) return undefined
    return ensureDesk(state, workspace.id)
  }

  function isDeskScope(scope) {
    return workspaceOfSession(scope?.session?.id) !== undefined
  }

  const TOOL_OUTPUT = (description) => ({
    schema: { type: 'string' },
    render: (_args, value) => [{ type: 'text', text: String(value) }],
  })

  function lookText(desk, full, sessionId) {
    const count = visibleNotes(desk).length
    const summary = objectCounts(desk)
    const lines = [`你在「${deskTitle(desk)}」这张桌子上。${count === 0 ? '画布上暂时没有纸张' : `画布上摊着 ${count} 件物品`}${summary ? `；整张桌：${summary}` : ''}。`, '']
    if (count === 0) {
      lines.push('画布上还没有纸。要写一句短结论用 desk_create_note；要摊开一张成果卡用 desk_create_outcome；要写较长的文稿用 desk_start_note 铺开文档纸逐段写；要做清单用 desk_create_checklist。要用户拍板/验收用 desk_create_receipt；会自己更新的纸用 desk_create_live；前后对照用 desk_create_compare；把工作区里的文件放上桌用 desk_place_file；摆桌/圈重点用 desk_arrange 或 desk_point。', '')
    }
    let budget = 14000
    for (const object of desk.notes) {
      const kind = objectKind(object)
      // Stacked members are read through their stack, not as separate papers.
      if (kind === 'note' && object.stackedInto) continue
      if (kind === 'note') {
        const author = objectAuthor(object)
        const role = noteRole(object)
        const originText = object.origin?.sessionId ? ` · 来自会话 ${object.origin.sessionId}` : ''
        let head
        if (object.archivedAt) {
          head = `[${object.id}] 已收起 · ${paperLabel(object)}《${noteTitle(object)}》 ${author}${originText} · 不在画布，在「本桌」的「收起与归档」里`
        } else if (role === 'outcome') {
          head = `[${object.id}] 成果卡《${noteTitle(object)}》 ${author}${originText} · ${isFoldedNote(object) ? '默认折叠' : '已展开'} · 结果：${clip(object.outcome?.result || noteExcerpt(object, 90), 140)}`
        } else if (role === 'doc') {
          head = `[${object.id}] 文档《${noteTitle(object)}》 ${author}${originText} · ${object.body.length} 字${object.draft ? ' · 逐段写作中，尚未收尾' : ''} · ${isFoldedNote(object) ? '封面折叠' : '已展开'}`
        } else if (role === 'checklist') {
          const items = Array.isArray(object.checklist?.items) ? object.checklist.items : []
          head = `[${object.id}] 清单《${noteTitle(object)}》 ${author}${originText} · ${items.filter((item) => item.done).length}/${items.length} 完成 · ${clip(items.map((item) => `${item.done ? '☑' : '☐'}${item.text}`).join(' '), 160)}`
        } else if (role === 'handoff') {
          head = `[${object.id}] 交接卡《${noteTitle(object)}》 ${author}${originText} · 在会话旁，不在画布 · 完成 ${object.handoff?.done?.length ?? 0} 项 · 下一步：${clip(object.handoff?.next || '', 100)}`
        } else if (role === 'progress') {
          head = `[${object.id}] 进展时间线 · ${progressEntries({ notes: [object] }).length} 条成果（不在画布，在「本桌」的「最近做成」里）`
        } else if (role === 'receipt') {
          head = `[${object.id}] 回执《${noteTitle(object)}》 ${author}${originText} · ${receiptDetail(object)}`
        } else if (role === 'live') {
          head = `[${object.id}] 活页《${noteTitle(object)}》 ${author}${originText} · ${liveDetail(object)}`
        } else if (role === 'clip') {
          head = `[${object.id}] 剪报《${noteTitle(object)}》 ${author}${originText} · ${clipDetail(object)}`
        } else if (role === 'compare') {
          head = `[${object.id}] 对照《${noteTitle(object)}》 ${author}${originText} · ${compareDetail(desk, object)}`
        } else {
          head = `[${object.id}] 便签《${noteTitle(object)}》 ${author}${originText} · ${object.body.length} 字${object.draft ? ' · 逐段写作中，尚未收尾' : ''}${object.by === 'agent' ? ` · ${isFoldedNote(object) ? '默认折叠' : '已展开'}` : ''}`
        }
        const extraMark = marksReminderText(object)
        if (extraMark) head += ` · ${extraMark}`
        if (!full) {
          lines.push(head)
          if (object.archivedAt) lines.push('   需要全文时用 desk_read_note；用户可以在「本桌」的「收起与归档」里放回。')
          else if (role === 'outcome') lines.push(`   展开：${clip(object.outcome?.result || '', 140) || noteExcerpt(object)}`)
          else if (role === 'handoff') lines.push(`   ${clip(object.handoff?.done?.join('；') || '', 160)}`)
          else if (role === 'progress') lines.push('   用 desk_read_note 看全部；在界面上从右上角「本桌」的「最近做成」查看。')
          else if (role === 'checklist') lines.push(`   ${clip(object.checklist?.items?.map((item) => `${item.done ? '☑' : '☐'} ${item.text}`).join('；') || '', 180)}`)
          else if (role === 'receipt') lines.push(`   ${clip(object.receipt?.prompt || noteExcerpt(object), 160) || '（空白）'}`)
          else if (role === 'live') lines.push(`   ${noteExcerpt(object, 160) || '（还没有内容）'}`)
          else if (role === 'clip' || role === 'compare') { /* the head already carries the quote / both versions */ }
          else lines.push(`   ${noteExcerpt(object) || '（空白）'}`)
        } else {
          const body = object.body.length > budget ? `${object.body.slice(0, Math.max(0, budget))}\n…（太长，已截断）` : object.body
          lines.push(head)
          lines.push(body || '（空白）')
          budget -= Math.min(object.body.length, budget)
          if (budget <= 0) {
            lines.push('')
            lines.push('（物件太多，后面的没有展开。用 desk_read_note 读单张便签的全文。）')
            break
          }
        }
      } else if (kind === 'image') {
        lines.push(`[${object.id}] 图片《${noteTitle(object, 40)}》 ${objectAuthor(object)} · ${object.naturalW}×${object.naturalH}`)
        lines.push(`   文件：${assetFile(object)}`)
        if (object.understanding) lines.push(`   已理解：${object.understanding}`)
        else lines.push('   画面尚未看过。需要看内容时用 read_image 读上面的文件路径，再用 desk_describe 记下一两句内容。')
      } else if (kind === 'file') {
        lines.push(`[${object.id}] 文件《${noteTitle(object, 60)}》 ${objectAuthor(object)} · ${fileDetail(object, true)}`)
        lines.push('   这是工作区里的真实文件卡，正文不能改；需要原文时用本机的文件读取工具读它的工作区相对路径，或让用户在访达里打开。')
      } else if (kind === 'zone') {
        const members = zoneMemberList(desk, object)
        lines.push(`[${object.id}] 桌区《${noteTitle(object, 60)}》 ${objectAuthor(object)} · ${Math.round(Number(object.w) || 0)}×${Math.round(Number(object.h) || 0)} · 位于 (${Math.round(Number(object.x) || 0)}, ${Math.round(Number(object.y) || 0)}) · 里面 ${members.length} 张`)
        if (members.length > 0) lines.push(`   ${members.map((member) => `[${member.id}]${paperLabel(member)}《${noteTitle(member, 24)}》`).join('、')}`)
        else lines.push('   这个桌区里暂时没有纸（纸的中心点落在桌区里就算在里面）。')
      } else if (kind === 'stack') {
        const members = stackMemberNotes(desk, object)
        lines.push(`[${object.id}] 一叠《${noteTitle(object, 40)}》 ${objectAuthor(object)} · ${members.length} 张（成员纸收在叠里，不在画布上单独出现；可以用 desk_read_note 读成员 id）`)
        lines.push(`   ${members.map((member) => `[${member.id}]${paperLabel(member)}《${noteTitle(member, 24)}》`).join('、') || '（空叠）'}`)
      } else {
        lines.push(`[${object.id}] ${IMAGE_LABEL[kind]}《${noteTitle(object, 40)}》 ${objectAuthor(object)}`)
        lines.push(`   ${object.url}`)
        const metaText = linkMetaText(object, true)
        if (metaText) lines.push(`   页面：${metaText}`)
        if (object.understanding) lines.push(`   已理解：${object.understanding}`)
        else if (object.linkMeta?.status === 'ready') lines.push('   还没细读；需要要点时用 web_fetch 读原文，再用 desk_describe 记下摘要。')
      }
      lines.push('')
    }
    const tasks = Array.isArray(desk.tasks) ? desk.tasks : []
    if (tasks.length > 0) {
      lines.push(`桌上的任务（${tasks.length} 个；当前对话是 ${sessionId ?? '—'}）：`)
      for (const task of tasks.slice(-12)) {
        const owner = task.sessionId === sessionId ? '本对话负责' : '其他对话负责（只读）'
        lines.push(`- ${taskDetail(task, desk)} · ${owner}`)
      }
      lines.push('')
    } else {
      lines.push('桌上暂时没有任务。需要多步推进的工作用 desk_task_start 建一个真正的任务。', '')
    }
    const memories = Array.isArray(desk.memory) ? desk.memory : []
    lines.push(`桌上的共同记忆：${memories.length} 条（同一张桌子的所有对话共享；用 desk_memory_search 按关键词检索，用 desk_memory_write 增补，用 desk_describe 把看懂的图片/链接记下来）。`, '')
    lines.push('读便签全文用 desk_read_note。链接、图片、应用入口的正文可能很长，先看上面的缓存摘要。链接、图片、应用入口归用户摆放，不要删除它们。')
    lines.push('新玩法工具：要用户拍板/验收用 desk_create_receipt（拍板卡/签收条）；会自己更新的纸用 desk_create_live，刷新后用 desk_update_live 写回；前后对照用 desk_create_compare；把工作区里的文件放上桌用 desk_place_file；摆桌/建桌区/挪纸/圈重点用 desk_arrange；只让用户注意几张纸用 desk_point。文件卡、桌区、一叠里的成员都可用 desk_read_note 查看构成或内容。')
    return lines.join('\n')
  }

  /** Only the conversation that owns a task may advance it. */
  function ownTask(desk, taskId, sessionId) {
    const task = taskById(desk, String(taskId ?? ''))
    if (!task) return { error: `找不到 id 为 ${String(taskId ?? '')} 的任务。这张桌子的任务可以用 desk_look 查看。` }
    if (task.sessionId !== sessionId) {
      return { error: `任务《${task.title}》由另一段对话负责，当前对话不能修改它；需要继续时请让用户打开负责它的那段对话。` }
    }
    return { task }
  }

  const defs = [
    {
      name: 'desk_look',
      description: '查看当前这张「桌上」工作台的桌子：物件（便签、成果卡、文档、清单、回执、活页、剪报、对照、链接、应用入口、图片、文件卡、桌区、一叠）、任务、共同记忆概况。便签与新纸型带摘要（回执状态与选项、活页刷新设置、剪报出处、对照前后、盖章/折角/约定），full: true 时展开便签与文档全文；链接带网址、页面缓存与理解；图片带文件路径、尺寸与已知内容；文件卡带路径、大小与预览；桌区/一叠带成员构成；任务带步骤状态。只要会话属于某个 DSH 工作区就可用。',
      parameters: {
        type: 'object',
        properties: {
          full: { type: 'boolean', description: '为 true 时直接展开每张便签的全文；默认只看摘要。' },
        },
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_look。'
        return lookText(desk, args?.full === true, sessionOf(exec))
      },
    },
    {
      name: 'desk_read_note',
      description: '读当前桌子上的一张纸或物件的全文/内容：便签、成果卡、文档、清单、回执、活页、剪报、对照返回正文；图片返回本机文件路径与已记下的理解；链接/应用入口返回网址与缓存；文件卡返回工作区路径、大小与预览；桌区/一叠返回里面有哪些纸及构成。noteId 来自 desk_look 或各创建工具的结果。读取成功时会让这张纸在桌上轻轻亮一下。',
      parameters: {
        type: 'object',
        properties: {
          noteId: { type: 'string', description: '便签 id，例如 n-1a2b3c4d。' },
        },
        required: ['noteId'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_read_note。'
        const note = noteById(desk, String(args?.noteId ?? ''))
        if (!note) return `桌子上没有 id 为 ${String(args?.noteId ?? '')} 的便签。先用 desk_look 看看。`
        const sessionId = sessionOf(exec)
        const kind = objectKind(note)
        if (kind !== 'note') {
          if (kind === 'image') {
            touchActivity(desk.workspaceId, `看了图片《${noteTitle(note, 30)}》`, sessionId, [note.id])
            const seen = note.understanding
              ? `已经记下的内容：${note.understanding}`
              : '还没有看过画面。调用 read_image（file_path 用上面这个路径），再用 desk_describe 把看到的一两句话记到这张图上。'
            return `[${note.id}] 是一张图片《${noteTitle(note, 40)}》（${note.naturalW}×${note.naturalH}）；本机文件：${assetFile(note)}。${seen}`
          }
          if (kind === 'file') {
            touchActivity(desk.workspaceId, `看了文件卡《${noteTitle(note, 30)}》`, sessionId, [note.id])
            const size = Number.isFinite(note.size) ? formatBytes(note.size) : '未知大小'
            return [
              `[${note.id}] 是一张文件卡《${noteTitle(note, 60)}》，不是便签。`,
              `工作区相对路径：${note.path || '（未知）'}`,
              `大小：${size}${note.ext ? ` · 类型：${note.ext}` : ''}${note.mtime ? ` · 修改于 ${shortTime(note.mtime)}` : ''}`,
              `预览（前 ${FILE_PREVIEW_CHARS} 字）：`,
              note.preview ? note.preview : '（没有文本预览：可能是二进制文件、空文件或文件较大）',
              '文件卡只是指路；要看全文时用本机的文件读取工具打开上面的工作区相对路径（或让用户在访达里打开）；文件卡本身不能改正文。',
            ].join('\n')
          }
          if (kind === 'zone') {
            touchActivity(desk.workspaceId, `看了桌区《${noteTitle(note, 30)}》`, sessionId, [note.id])
            const members = zoneMemberList(desk, note)
            const lines = [`[${note.id}] 是一个桌区《${noteTitle(note, 60)}》，不是便签。位置 (${Math.round(Number(note.x) || 0)}, ${Math.round(Number(note.y) || 0)})，大小 ${Math.round(Number(note.w) || 0)}×${Math.round(Number(note.h) || 0)}；纸的中心点落在桌区里就算在里面，现在有 ${members.length} 张：`]
            if (members.length === 0) lines.push('（空桌区）')
            for (const member of members) lines.push(`- [${member.id}] ${paperLabel(member)}《${noteTitle(member, 40)}》`)
            return lines.join('\n')
          }
          if (kind === 'stack') {
            touchActivity(desk.workspaceId, `看了一叠《${noteTitle(note, 30)}》`, sessionId, [note.id])
            const members = stackMemberNotes(desk, note)
            const lines = [`[${note.id}] 是一叠《${noteTitle(note, 60)}》，不是便签；里面收着 ${members.length} 张纸（不在画布上单独出现，但内容都还在；用 desk_read_note 读成员 id）：`]
            if (members.length === 0) lines.push('（空叠）')
            for (const member of members) lines.push(`- [${member.id}] ${paperLabel(member)}《${noteTitle(member, 40)}》 · ${noteExcerpt(member, 80)}`)
            return lines.join('\n')
          }
          touchActivity(desk.workspaceId, `看了${paperLabel(note)}《${noteTitle(note, 30)}》`, sessionId, [note.id])
          const label = IMAGE_LABEL[kind]
          const bits = [`[${note.id}] 是${label}《${noteTitle(note, 60)}》，不是便签。网址：${note.url}`]
          const metaText = linkMetaText(note, true)
          if (metaText) bits.push(`页面缓存：${metaText}`)
          if (note.understanding) bits.push(`已理解：${note.understanding}`)
          else bits.push(`需要细读时用 web_fetch 读这个网址，再用 desk_describe 记下要点。`)
          return bits.join('\n')
        }
        touchActivity(desk.workspaceId, `看了${paperLabel(note)}《${noteTitle(note, 30)}》`, sessionId, [note.id])
        const role = noteRole(note)
        const details = []
        if (role === 'receipt') details.push(receiptDetail(note, true))
        else if (role === 'live') details.push(liveDetail(note, true))
        else if (role === 'clip') details.push(clipDetail(note, true))
        else if (role === 'compare') details.push(compareDetail(desk, note, true))
        const extraMark = marksReminderText(note)
        if (extraMark) details.push(extraMark)
        return `[${note.id}] 《${noteTitle(note)}》· ${note.by === 'agent' ? 'Agent 放的' : '用户放的'} · 更新于 ${note.updatedAt}${details.length > 0 ? `\n（${details.join('；')}）` : ''}\n\n${note.body || '（空白）'}`
      },
    },
    {
      name: 'desk_create_note',
      description: '在当前这张桌子上留一张 Agent 短便签：一句结论、提醒或很短的草稿，默认折叠成“标题 + 两行预览”。只适合短内容；要交付一件看得见的成果用 desk_create_outcome；较长的文稿用 desk_start_note + desk_write_note + desk_finish_note；要清单用 desk_create_checklist。便签正文是纯文本，第一行当标题。',
      parameters: {
        type: 'object',
        properties: {
          body: { type: 'string', description: '便签正文。第一行会当作标题显示。' },
          color: { type: 'integer', minimum: 0, maximum: NOTE_COLORS - 1, description: `纸色：0 黄、1 绿、2 蓝、3 桃、4 白；默认 0。` },
        },
        required: ['body'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_create_note。'
        const text = typeof args?.body === 'string' ? args.body : ''
        if (text.trim() === '') return '没有写入：便签正文是空的。'
        const note = createNote(desk, {
          body: text, color: Number.isInteger(args?.color) ? args.color : 0,
          origin: { sessionId: sessionOf(exec) },
        }, 'agent')
        touchActivity(desk.workspaceId, `正在写《${noteTitle(note)}》`, sessionOf(exec))
        writeState()
        return `已在「${deskTitle(desk)}」上放好一张 Agent 短便签。[${note.id}] 《${noteTitle(note)}》\n它会以“标题 + 两行预览”折叠出现，用户点开能看全文。之后要改它，用 desk_update_note（noteId: ${note.id}）。`
      },
    },
    {
      name: 'desk_create_outcome',
      description: '在桌上放一张“成果卡”：标题 + 一句结果 + 最多 5 条要点 + 可选详情。它是给用户带走的结果；默认只显示标题、结果和来源会话，点开才看要点与详情。交付用户看得见的新能力、结论或可用成果时优先用它；同一成果要修改就带 noteId 原地更新，不要再贴一张。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '成果标题，简短具体，用户一眼知道是什么，不超过 60 字。' },
          result: { type: 'string', description: '一句话结果：现在能做什么、得到了什么。写人话，不超过 120 字。' },
          points: {
            type: 'array', maxItems: 5, items: { type: 'string' },
            description: '可选：最多 5 条要点，每条一句话。',
          },
          detail: { type: 'string', description: '可选：展开后看的详细说明。不要写测试数量、版本号、文件名、命令或过程日志。' },
          noteId: { type: 'string', description: '可选：要更新的成果卡 id；不带就新放一张。' },
        },
        required: ['title', 'result'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_create_outcome。'
        const sessionId = sessionOf(exec)
        let note
        try {
          note = createOutcome(desk, {
            title: args?.title, result: args?.result, points: args?.points, detail: args?.detail, noteId: args?.noteId,
          }, sessionId ? { sessionId } : null)
        } catch (error) {
          return `没有写成成果卡：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `写好了《${noteTitle(note)}》`, sessionId)
        writeState()
        return `已在「${deskTitle(desk)}」上放好成果卡 [${note.id}]《${noteTitle(note, 50)}》。\n用户默认看到标题、一句结果和来自哪段对话；点开能看到要点/详情。要把它作为任务交付物，在 desk_task_finish 里把 deliverableNoteId 设为 ${note.id}；要修改就用 desk_create_outcome 并带上同样的 noteId。`
      },
    },
    {
      name: 'desk_create_checklist',
      description: '在桌上放一张清单卡：一个标题 + 最多 12 条短项，用户可以逐项打勾。适合待办、验收清单、下一步；不要用长便签写清单。要更新同一张清单就带 noteId（同文案的项会保留原来的勾选状态）。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '清单标题，简短具体。' },
          items: {
            type: 'array', minItems: 1, maxItems: 12, items: { type: 'string' },
            description: '清单条目，每条一句短话，不带 ☐/☑ 符号（界面会自动显示）。',
          },
          noteId: { type: 'string', description: '可选：要更新的清单 id；不带就新放一张。' },
        },
        required: ['title', 'items'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_create_checklist。'
        const sessionId = sessionOf(exec)
        let note
        try {
          note = createChecklist(desk, { title: args?.title, items: args?.items, noteId: args?.noteId }, sessionId ? { sessionId } : null)
        } catch (error) {
          return `没有写成清单：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `写好了清单《${noteTitle(note)}》`, sessionId)
        writeState()
        return `已在「${deskTitle(desk)}」上放好清单 [${note.id}]《${noteTitle(note, 50)}》。\n用户在桌上可以直接打勾；之后要增删条目就用 desk_create_checklist 并带上 noteId ${note.id}，同文案的项会保留勾选状态。`
      },
    },
    {
      name: 'desk_start_note',
      description: '在桌上铺开一张「文档纸」并进入逐段写作状态，适合一次写较长时间才能写完的文稿（方案、报告、长总结）。先用它铺纸，再用 desk_write_note 每次追加 1–3 段，最后用 desk_finish_note 收尾；收尾后桌上只留“标题 + 开头两行”的封面，点开才看全文。只想留一句短结论用 desk_create_note；要一张扫一眼就懂的成果卡用 desk_create_outcome。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '可选的标题，会成为第一行；也可以留空，让第一段自己带出标题。' },
          color: { type: 'integer', minimum: 0, maximum: NOTE_COLORS - 1, description: `纸色：0 黄、1 绿、2 蓝、3 桃、4 白；长文稿默认用白纸 4。` },
        },
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_start_note。'
        const sessionId = sessionOf(exec)
        const rawTitle = typeof args?.title === 'string' ? args.title.replace(/\s+/g, ' ').trim() : ''
        const title = rawTitle.slice(0, 80)
        const color = Number.isInteger(args?.color) ? Math.max(0, Math.min(NOTE_COLORS - 1, args.color)) : 4
        let note
        try {
          note = createNote(desk, {
            body: title, color, draft: true, draftSessionId: sessionId,
            origin: { sessionId },
          }, 'agent')
        } catch (error) {
          return `没有铺开新纸：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `正在写《${title || '新文稿'}》`, sessionId)
        writeState()
        return `已经在「${deskTitle(desk)}」上铺开一张${title ? `题为《${title}》的` : ''}文档纸。[${note.id}] 写作过程中用户能看到全文。接着用 desk_write_note（noteId: ${note.id}）每次追加 1–3 段、最多 ${MAX_DRAFT_APPEND} 字；全部写完后调用 desk_finish_note（noteId: ${note.id}），它会收成一张只露标题和开头两行的封面。`
      },
    },
    {
      name: 'desk_write_note',
      description: '往一张正在「逐段写作」的便签末尾追加一段新内容。只传新增的文字，不要重复前文，也不要传整篇。每次写 1–3 段（最多 800 字），分多次调用，让用户看见这张纸在桌面上逐渐被写满。',
      parameters: {
        type: 'object',
        properties: {
          noteId: { type: 'string', description: 'desk_start_note 返回的便签 id。' },
          append: { type: 'string', description: '这次新写的内容（会被接到已有文字后面，不会替换前文）。' },
        },
        required: ['noteId', 'append'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_write_note。'
        const sessionId = sessionOf(exec)
        const note = noteById(desk, String(args?.noteId ?? ''))
        if (!note || objectKind(note) !== 'note') return `桌子上没有 id 为 ${String(args?.noteId ?? '')} 的便签。先用 desk_look 看看。`
        if (!note.draft) return `《${noteTitle(note)}》不在逐段写作状态（已经收尾，或本来就不是逐段写的）。要改它请用 desk_update_note。`
        if (note.draftSessionId && sessionId && note.draftSessionId !== sessionId) return '这张纸正由另一段对话编写，不能从这段对话续写。'
        const chunk = typeof args?.append === 'string' ? args.append.replace(/\r\n/g, '\n').trim() : ''
        if (chunk === '') return '没有写入：append 是空的。'
        if (chunk.length > MAX_DRAFT_APPEND) return `这一段太长了（${chunk.length} 字）。一次最多 ${MAX_DRAFT_APPEND} 字；请把后面的内容拆成下一段，继续调用 desk_write_note，不要重复已经写过的部分。`
        const next = note.body.trimEnd() === '' ? chunk : `${note.body.trimEnd()}\n\n${chunk}`
        if (next.length > MAX_NOTE_BODY) return `没有写入：便签太长了（最多 ${MAX_NOTE_BODY} 字）。`
        note.body = next
        fitNoteSize(note)
        makeRoomForNote(desk, note.id)
        note.updatedAt = nowIso()
        touchActivity(desk.workspaceId, `正在写《${noteTitle(note)}》`, sessionId)
        writeState()
        return `已写下这一段（${chunk.length} 字），[${note.id}]《${noteTitle(note)}》现在共 ${note.body.length} 字。继续用 desk_write_note 往后写，写完调用 desk_finish_note。`
      },
    },
    {
      name: 'desk_finish_note',
      description: '给一张用 desk_start_note 铺开的文档纸收尾。收尾后它收成“标题 + 开头两行”的封面，点开可读全文、展开后可编辑；不再占半张桌子。',
      parameters: {
        type: 'object',
        properties: {
          noteId: { type: 'string', description: 'desk_start_note 返回的便签 id。' },
        },
        required: ['noteId'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_finish_note。'
        const sessionId = sessionOf(exec)
        const note = noteById(desk, String(args?.noteId ?? ''))
        if (!note || objectKind(note) !== 'note') return `桌子上没有 id 为 ${String(args?.noteId ?? '')} 的便签。`
        if (!note.draft) return `《${noteTitle(note)}》已经收尾了，不用再 finish。`
        if (note.draftSessionId && sessionId && note.draftSessionId !== sessionId) return '这张纸正由另一段对话编写，不能从这段对话收尾。'
        if (note.body.trim() === '') return '这张纸还空着；先用 desk_write_note 写下至少一段，再收尾。'
        delete note.draft
        delete note.draftSessionId
        note.folded = true
        fitNoteSize(note)
        makeRoomForNote(desk, note.id)
        note.updatedAt = nowIso()
        touchActivity(desk.workspaceId, `写完了《${noteTitle(note)}》`, sessionId)
        writeState()
        return `《${noteTitle(note)}》写完了，已经收成一张文档纸的封面（全文 ${note.body.length} 字）；用户点开能读全文。`
      },
    },
    {
      name: 'desk_update_note',
      description: '改一张 Agent 自己留的短便签或文档纸：传 body 替换整篇，传 append 在末尾追加（二选一）。只能改 Agent 留的纸，不能改用户便签；成果卡用 desk_create_outcome（传 noteId）更新，清单用 desk_create_checklist（传 noteId），交接用 desk_write_handoff。',
      parameters: {
        type: 'object',
        properties: {
          noteId: { type: 'string', description: '要改的便签 id。' },
          body: { type: 'string', description: '新的完整正文（替换原文）。' },
          append: { type: 'string', description: '追加到原文末尾的文字（保留原文）。' },
          color: { type: 'integer', minimum: 0, maximum: NOTE_COLORS - 1, description: '新的纸色：0 黄、1 绿、2 蓝、3 桃、4 白。' },
        },
        required: ['noteId'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_update_note。'
        const note = noteById(desk, String(args?.noteId ?? ''))
        if (!note) return `桌子上没有 id 为 ${String(args?.noteId ?? '')} 的便签。先用 desk_look 看看。`
        if (objectKind(note) !== 'note') return `[${note.id}] 是${IMAGE_LABEL[objectKind(note)]}，不是便签，不能用 desk_update_note 修改。`
        if (note.by === 'user') return '这张是用户自己留的便签，不能直接改。可以在旁边放一张新的 Agent 便签说明建议，或请用户自己编辑。'
        const role = noteRole(note)
        if (role === 'handoff') return '交接卡请用 desk_write_handoff 重写，不要用 desk_update_note。'
        if (role === 'progress') return '进展时间线由桌面自动记录，不能手改。'
        if (role === 'outcome') return '成果卡有固定结构，请用 desk_create_outcome 并传入 noteId 原地更新。'
        if (role === 'checklist') return '清单请用 desk_create_checklist 并传入 noteId 原地更新。'
        if (role === 'live') return '活页请用 desk_update_live 把最新一版写回原纸，不要用 desk_update_note。'
        if (role === 'receipt') return '回执由用户在桌上拍板/签收，不能直接改正文；需要新的决定就再用 desk_create_receipt 放一张。'
        if (role === 'compare') return '对照纸没有可改的正文；要换内容请用 desk_create_compare 重新放一张。'
        if (role === 'clip') return '剪报请让用户在桌上编辑；不要用 desk_update_note 改它。'
        if (note.draft) return `《${noteTitle(note)}》还在逐段写作中；请继续用 desk_write_note 往后写，写完后调用 desk_finish_note，收尾后再用 desk_update_note。`
        const hasBody = typeof args?.body === 'string'
        const hasAppend = typeof args?.append === 'string'
        if (hasBody && hasAppend) return '没有修改：body 和 append 只能传一种。'
        if (!hasBody && !hasAppend && !Number.isInteger(args?.color)) return '没有修改：需要传 body、append 或 color。'
        let next = note.body
        if (hasBody) next = args.body
        if (hasAppend) next = `${next}${args.append}`
        if (next.length > MAX_NOTE_BODY) return `没有修改：便签太长了（最多 ${MAX_NOTE_BODY} 字）。`
        note.body = next
        if (Number.isInteger(args?.color)) note.color = Math.max(0, Math.min(NOTE_COLORS - 1, args.color))
        fitNoteSize(note)
        makeRoomForNote(desk, note.id)
        note.updatedAt = nowIso()
        touchActivity(desk.workspaceId, `正在写《${noteTitle(note)}》`, sessionOf(exec))
        writeState()
        return `已更新「${deskTitle(desk)}」上的${role === 'doc' ? '文档' : ' Agent 便签'} [${note.id}] 《${noteTitle(note)}》（现在 ${note.body.length} 字）。`
      },
    },
    {
      name: 'desk_delete_note',
      description: '从当前这张桌子上拿走一张 Agent 自己留下的纸（短便签、成果卡、文档、清单，以及 Agent 自己留的回执、活页、对照等新纸型）。只有确定它不该留下时才用；用户会立刻看到它消失（若它被收在一叠里，也会从叠里移除）。用户便签、交接卡、进展时间线、链接、应用入口、图片、文件卡、桌区和一叠都不能用这个工具删除。',
      parameters: {
        type: 'object',
        properties: {
          noteId: { type: 'string', description: '要拿走的便签 id。' },
        },
        required: ['noteId'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_delete_note。'
        const index = desk.notes.findIndex((n) => n.id === String(args?.noteId ?? ''))
        if (index < 0) return `桌子上没有 id 为 ${String(args?.noteId ?? '')} 的便签。`
        const target = desk.notes[index]
        if (objectKind(target) !== 'note') return `${IMAGE_LABEL[objectKind(target)]}《${noteTitle(target)}》由用户自己管理，不能从对话里拿走；如果用户想删，请让用户点它右上角的 ×。`
        if (target.by === 'user') return '用户留的便签由用户自己管理，不能从对话里拿走；如果用户想删，请让用户点它右上角的 ×。'
        const role = noteRole(target)
        if (role === 'handoff') return '交接卡是留给下一段对话的，不要从对话里删除；如果用户确实想删，请让用户自己处理。'
        if (role === 'progress') return '进展时间线由桌面自动记录，不能从对话里删除。'
        const removed = target
        // Go through the store op so stacks, refs, task deliverables and memory
        // are maintained exactly as they are for a user-initiated delete.
        applyOp(state, { type: 'delete-note', workspaceId: desk.workspaceId, noteId: removed.id })
        removeAsset(removed)
        touchActivity(desk.workspaceId, `拿走了《${noteTitle(removed)}》`, sessionOf(exec))
        writeState()
        return `已从「${deskTitle(desk)}」上拿走便签 [${removed.id}] 《${noteTitle(removed)}》。`
      },
    },
    {
      name: 'desk_remember',
      description: '把用户明确要求你记住的一件事写入长期记忆。它会跨对话、跨工作区一直有效，之后每段属于工作区的对话都会看到它。只有用户明确说「记住…」时才用；不要记自动推测的内容或普通聊天。',
      parameters: {
        type: 'object',
        properties: {
          text: { type: 'string', description: '要记住的事，用简洁、自足的第一人称或第三人称一句话写清楚；用户原话如果重要可以保留。' },
        },
        required: ['text'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_remember。'
        const text = typeof args?.text === 'string' ? args.text.trim() : ''
        if (text === '') return '没有记：要记住的内容是空的。'
        if (text.length > MAX_MEMORY_TEXT) return `没有记：太长了（最多 ${MAX_MEMORY_TEXT} 字），请提炼成一句。`
        if (!Array.isArray(state.memories)) state.memories = []
        if (state.memories.some((m) => m.text === text)) return `这件事已经记住了：${text}`
        state.memories.push({ id: uid('m'), text, createdAt: nowIso() })
        if (state.memories.length > MAX_MEMORIES) state.memories.splice(0, state.memories.length - MAX_MEMORIES)
        touchActivity(desk.workspaceId, '记住了一件事', sessionOf(exec))
        writeState()
        return `记下了，以后都会记得：${text}`
      },
    },
    {
      name: 'desk_describe',
      description: '把你看懂的图片、链接或应用入口记下来：先真正看过（图片用 read_image 读清单里的本机路径，链接用 web_fetch 读网址），再用这个工具写一两句可靠结论。结论会缓存在物件上并进入这张桌子的共同记忆，之后所有对话的清单都能看到。便签不需要用这个；没看过就不要编。',
      parameters: {
        type: 'object',
        properties: {
          objectId: { type: 'string', description: '图片、链接或应用入口的物件 id（来自桌面清单或 desk_look）。' },
          summary: { type: 'string', description: '一两句自足的理解：这张图是什么/有什么，或这个网页讲什么、要点是什么。不超过 1200 字。' },
        },
        required: ['objectId', 'summary'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_describe。'
        const object = noteById(desk, String(args?.objectId ?? ''))
        if (!object) return `桌子上没有 id 为 ${String(args?.objectId ?? '')} 的物件。先用 desk_look 看看。`
        const kind = objectKind(object)
        if (kind === 'note') return '便签的内容已经写在纸上了，不需要 desk_describe；直接修改便签正文即可。'
        if (kind !== 'image' && kind !== 'link' && kind !== 'app') {
          return `${paperLabel(object)}《${noteTitle(object, 40)}》不是图片、链接或应用入口，不需要 desk_describe；文件卡请直接用文件读取工具读原文。`
        }
        const summary = typeof args?.summary === 'string' ? args.summary.trim() : ''
        if (summary === '') return '没有记：summary 是空的。'
        if (summary.length > MAX_UNDERSTANDING) return `没有记：太长了（${summary.length} 字，最多 ${MAX_UNDERSTANDING} 字），请压缩成一两句结论。`
        const sessionId = sessionOf(exec)
        object.understanding = summary
        object.understoodAt = nowIso()
        const entry = addDeskMemory(desk, {
          text: memoryTextForObject(object),
          tags: [IMAGE_LABEL[kind], '理解'],
          source: { kind: 'object', id: object.id, title: noteTitle(object, 120), sessionId },
        })
        touchActivity(desk.workspaceId, `看懂了《${noteTitle(object, 40)}》`, sessionId)
        writeState()
        return `已记下对${IMAGE_LABEL[kind]}《${noteTitle(object, 60)}》的理解 [${entry.id}]，并同步到这张桌子的共同记忆；之后其他对话的清单也能看到它。`
      },
    },
    {
      name: 'desk_memory_search',
      description: '检索这张桌子的共同记忆：同一张桌子的所有对话共享（每段对话历史仍各自独立）。它按关键词/中文二元词搜索已记录的结论、交付结果、看懂的图片/链接；不包含跨工作区的「记住的事」。开始需要上下文的工作、或用户提到以前的事时先搜一下。query 留空返回最近条目。',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: '关键词或问题里的核心词；留空则列出最近条目。' },
          limit: { type: 'integer', minimum: 1, maximum: 10, description: '最多返回几条，默认 5。' },
        },
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_memory_search。'
        const query = typeof args?.query === 'string' ? args.query.trim() : ''
        const limit = Number.isInteger(args?.limit) ? Math.max(1, Math.min(10, args.limit)) : 5
        const entries = Array.isArray(desk.memory) ? desk.memory : []
        if (entries.length === 0) return '这张桌子的共同记忆还是空的：还没有人记下结论或完成带交付的任务。'
        const hits = searchDeskMemory(desk, query, limit)
        if (hits.length === 0) return `这张桌子的共同记忆里（共 ${entries.length} 条）没有找到和「${clip(query, 60)}」相关的条目。可以换关键词、用 desk_look 看桌上的材料，或让用户补充。`
        const sourceLabel = (source) => {
          if (!source) return ''
          if (source.kind === 'task') return ' · 来自任务'
          if (source.kind === 'object') return ` · 关于${source.title ? `《${clip(source.title, 36)}》` : '桌上物件'}`
          if (source.kind === 'manual' || source.kind === 'conversation') return ' · 对话记录'
          return ''
        }
        const lines = [`这张桌子的共同记忆里共有 ${entries.length} 条${query ? `，和「${clip(query, 60)}」相关的有 ${hits.length} 条` : `，最近 ${hits.length} 条`}：`]
        for (const hit of hits) {
          const tags = hit.entry.tags?.length ? `（${hit.entry.tags.join('、')}）` : ''
          lines.push(`- [${hit.entry.id}] ${clip(hit.snippet, 240)}${tags}${sourceLabel(hit.entry.source)}`)
        }
        lines.push('这些是别的对话也可能记下的共享线索；需要原文或更具体的细节再用 desk_look / desk_read_note / web_fetch 核对。')
        return lines.join('\n')
      },
    },
    {
      name: 'desk_memory_write',
      description: '把值得跨对话复用的结论、决定、发现写进当前工作区桌子的共同记忆（同一工作区的所有对话都能检索）。这是用户会在右上角「本桌」的「它记得」里读到的一段记忆：只写自足的一两句人话，不写流水账、寒暄、测试数量、版本号、文件路径、命令或过程日志（这些留在对话里）。只记以后还用得上的结论或决定，不要把任务完成日志、例行汇报或琐事抄进来；做完的事属于进展，不占记忆。可选 title 是一句短标题，方便用户一眼扫到。用户明确要求跨工作区长期记住的话用 desk_remember，不要混用。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '可选：一句短标题，用用户一眼能懂的话说清这条记忆讲什么；正文里已有的内容不要把标题写成重复的摘要。' },
          text: { type: 'string', description: '自足的结论或事实，一到三句；不要只写「已完成」。' },
          tags: { type: 'array', items: { type: 'string' }, maxItems: 6, description: '可选的一到几个短标签，便于之后检索。' },
        },
        required: ['text'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_memory_write。'
        let entry
        try {
          entry = addDeskMemory(desk, {
            text: args?.text,
            title: typeof args?.title === 'string' ? args.title : '',
            tags: Array.isArray(args?.tags) ? args.tags : [],
            source: { kind: 'manual', sessionId: sessionOf(exec) },
          })
        } catch (error) {
          return `没有记：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, '记下一条桌面记忆', sessionOf(exec))
        writeState()
        return `记进这张桌子的共同记忆了 [${entry.id}]（现在共 ${desk.memory.length} 条）。之后这张桌子的任何对话都可以用 desk_memory_search 找到它。`
      },
    },
    {
      name: 'desk_task_start',
      description: '开始一个真正独立的任务。一个对话可以负责多个任务；需要多步推进、可能要等用户确认、或有成果要交付的工作，先建任务并列出 3–6 个可勾选的步骤。任务是你自己拆解工作的内部步骤，不会作为任务卡出现在用户桌上；用户只会在左侧对应的会话卡上看到进度。短到一句话就答完的事不必建任务。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '任务标题，一句话说清要交付什么。' },
          brief: { type: 'string', description: '可选的补充说明：范围、约束、完成标准。' },
          steps: { type: 'array', items: { type: 'string' }, description: '可执行的步骤标题（建议 3–6 个）。第一个会自动成为当前步骤。' },
        },
        required: ['title'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_task_start。'
        let task
        try {
          task = createTask(desk, {
            title: args?.title,
            brief: args?.brief,
            steps: Array.isArray(args?.steps) ? args.steps : [],
          }, sessionOf(exec))
        } catch (error) {
          return `没能开始任务：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `开始任务《${task.title}》`, sessionOf(exec))
        writeState()
        return `任务已经开始。这是你的内部步骤记录，不会作为任务纸出现在用户桌上：\n${taskDetail(task, desk)}\n继续推进时用 desk_task_step（step 从 1 开始）；需要用户做决定用 desk_task_wait；全部完成后做好交付便签，再调用 desk_task_finish。`
      },
    },
    {
      name: 'desk_task_step',
      description: '推进一个你负责的任务：把第 step 步（从 1 开始）标为 active / done / failed / skipped，可同时改标题或写一句备注；也可以用 addStep 追加一步。标 done 会自动激活下一步；标 active 会把任务切回进行中并清掉等待/错误；标 failed 会让任务失败（用户可重试）。',
      parameters: {
        type: 'object',
        properties: {
          taskId: { type: 'string', description: '任务 id（desk_task_start 返回）。' },
          step: { type: 'integer', minimum: 1, description: '第几步，从 1 开始。' },
          status: { type: 'string', enum: ['pending', 'active', 'done', 'failed', 'skipped'], description: '这一步的新状态。' },
          title: { type: 'string', description: '可选：改写这一步的标题。' },
          note: { type: 'string', description: '可选：给这一步补一句结果/卡点说明（标 failed 时会成为失败原因）。' },
          addStep: { type: 'string', description: '可选：在末尾追加一个新步骤。' },
        },
        required: ['taskId'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_task_step。'
        const owned = ownTask(desk, args?.taskId, sessionOf(exec))
        if (owned.error) return owned.error
        const input = {}
        if (args?.step !== undefined) {
          if (!Number.isInteger(args.step)) return '没有更新：step 必须是从 1 开始的整数。'
          input.index = args.step
        }
        if (args?.status !== undefined) input.status = args.status
        if (args?.title !== undefined) input.title = String(args.title)
        if (args?.note !== undefined) input.note = String(args.note)
        if (args?.addStep !== undefined) input.addStep = String(args.addStep)
        let task
        try {
          task = updateTaskStep(desk, owned.task.id, input)
        } catch (error) {
          return `没有更新任务：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `推进任务《${task.title}》`, sessionOf(exec))
        writeState()
        let tail = ''
        if (task.status === 'failed') tail = '\n任务现在是失败状态；对应的会话卡会显示「停在半路」，用户可以点「继续」。如需自行继续，先把对应步骤重新标为 active。'
        return `已更新任务：\n${taskDetail(task, desk)}${tail}`
      },
    },
    {
      name: 'desk_task_wait',
      description: '把一个任务置为「等待用户确认」，并写下要用户拍板的一个明确问题。调用后把问题直接问给用户并结束本轮；用户回答后，先用 desk_task_step 把当前步骤标为 active（或推进下一步）再继续。',
      parameters: {
        type: 'object',
        properties: {
          taskId: { type: 'string', description: '你负责的任务 id。' },
          question: { type: 'string', description: '需要用户确认的一个具体问题（选项/影响说清楚）。' },
        },
        required: ['taskId', 'question'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_task_wait。'
        const owned = ownTask(desk, args?.taskId, sessionOf(exec))
        if (owned.error) return owned.error
        let task
        try {
          task = waitTask(desk, owned.task.id, args?.question)
        } catch (error) {
          return `没有设为等待：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `等用户确认任务《${task.title}》`, sessionOf(exec))
        writeState()
        return `任务《${task.title}》[${task.id}] 现在等待用户确认：${task.waitingQuestion}\n请把这个问题直接问给用户，并在这一轮回复完就停下；不要继续做后面的步骤，也不要声称已经完成。`
      },
    },
    {
      name: 'desk_task_finish',
      description: '把一个你负责的任务收尾为「完成」。summary 写清结果；若有一件用户看得见的交付物，先把它放成成果卡（优先 desk_create_outcome）、文档、清单或便签，再把它的 id 填进 deliverableNoteId。真正带来用户看得见的新能力、完整交付或重要阶段成果时传 milestone:true，并用 milestoneLine 写一句用户看得懂的结果；例行的小修、小文案、内部步骤、没有实质结果的收尾不要传。任务完成只留在进展里，不会再复制进「本桌」的记忆；有以后可复用的结论或决定时，另用 desk_memory_write 记一条。',
      parameters: {
        type: 'object',
        properties: {
          taskId: { type: 'string', description: '你负责的任务 id。' },
          summary: { type: 'string', description: '一到三句结果摘要，写清交付了什么/结论是什么。它会成为「最近做成」里那条进展的详情，所以只用用户看得懂的结果和结论来写；测试数量、版本号、文件路径、命令和过程日志留在对话里，不要写进 summary。' },
          deliverableNoteId: { type: 'string', description: '可选：交付物 id（优先用 desk_create_outcome 生成的成果卡；也可以是文档、清单或 Agent 便签；不能是链接、图片、应用入口、交接卡或进展）。' },
          milestone: { type: 'boolean', description: '仅在这次完成确实带来用户看得见的新能力、完整交付或重要阶段成果时传 true；例行小修、只完成一步、没有实质结果不要传。' },
          milestoneLine: { type: 'string', description: '可选，仅在 milestone:true 时写：一句给用户看的成果，不超过 60 字，说现在能做什么或得到了什么。不要写测试数量、版本号、文件名、命令、实现步骤或过程日志。' },
        },
        required: ['taskId'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_task_finish。'
        const owned = ownTask(desk, args?.taskId, sessionOf(exec))
        if (owned.error) return owned.error
        let task
        try {
          task = finishTask(desk, owned.task.id, {
            summary: typeof args?.summary === 'string' ? args.summary : undefined,
            ...(Object.prototype.hasOwnProperty.call(args ?? {}, 'deliverableNoteId') ? { deliverableNoteId: args.deliverableNoteId } : {}),
          })
        } catch (error) {
          return `没有收尾任务：${error instanceof Error ? error.message : String(error)}`
        }
        const progressNote = taskQualifiesForProgress(task, args?.milestone === true)
          ? recordProgressMilestone(desk, task, { line: typeof args?.milestoneLine === 'string' ? args.milestoneLine : '' })
          : null
        touchActivity(desk.workspaceId, `完成了任务《${task.title}》`, sessionOf(exec))
        writeState()
        const deliverable = task.deliverableNoteId ? noteById(desk, task.deliverableNoteId) : null
        return `任务《${task.title}》[${task.id}] 已收尾为完成。${deliverable ? `交付物是${paperLabel(deliverable)} [${deliverable.id}]《${noteTitle(deliverable, 40)}》。` : '没有挂交付物。'}\n任务完成只留在工作记录里，不会复制进「本桌」的记忆。${progressNote ? '\n这次成果已自动记入右上角「本桌」的「最近做成」；点开那条进展能看到 summary 和交付物。下一次真正重要的成果会更新同一条时间线，不会在画布上另贴一张纸。' : '\n这次没有达到进展门槛，所以没有新增进展；需要记住的可复用结论用 desk_memory_write 另记一条。'}`
      },
    },
    {
      name: 'desk_task_fail',
      description: '当一个你负责的任务确实做不下去或被阻塞时，把它标为失败并写清具体原因；对应的会话卡会显示「停在半路」并让用户点「继续」。只是需要用户回答/拍板时不要用这个，用 desk_task_wait。',
      parameters: {
        type: 'object',
        properties: {
          taskId: { type: 'string', description: '你负责的任务 id。' },
          reason: { type: 'string', description: '为什么没做成、卡在哪里、重试时需要先解决什么。' },
        },
        required: ['taskId', 'reason'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_task_fail。'
        const owned = ownTask(desk, args?.taskId, sessionOf(exec))
        if (owned.error) return owned.error
        let task
        try {
          task = failTask(desk, owned.task.id, args?.reason)
        } catch (error) {
          return `没有标记失败：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `任务失败《${task.title}》`, sessionOf(exec))
        writeState()
        return `任务《${task.title}》[${task.id}] 已标为失败：${task.error}\n请把失败原因如实告诉用户；用户可以在左侧会话卡上点「继续」，届时你会收到继续这条任务的提示。`
      },
    },
    {
      name: 'desk_write_handoff',
      description: '把这次对话收束成一张留在「会话旁」的交接卡（不在画布上占位置），交给下一段对话接着做。只在用户点了「收工」或明确让你写交接 / 收工时使用。只写真实发生的事、只留用户需要的短句：不要测试数量、版本号、文件名、实现细节或过程日志。写完后不要重复整张卡的全文。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '这次收工的主题，简短具体，例如「发布准备收尾」。' },
          done: {
            type: 'array', minItems: 1, maxItems: 3,
            items: { type: 'string' },
            description: '做成的事：1–3 条，每条一句短话、只写用户看得见的结果或产出，不写测试数、版本号、文件名、命令或过程日志。至少一项。',
          },
          decided: {
            type: 'array', maxItems: 3,
            items: { type: 'string' },
            description: '已经定下的决定，最多 2 条、每条一句短话；没有就留空数组。',
          },
          open: {
            type: 'array', maxItems: 3,
            items: { type: 'string' },
            description: '还没解决的事，最多 2 条、每条一句短话；没有就留空数组。',
          },
          next: { type: 'string', description: '下一段对话坐下就能开始的具体第一步；如果确实没有，可以诚实写先核对或等用户决定什么。' },
        },
        required: ['title', 'done', 'next'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_write_handoff。'
        const sessionId = sessionOf(exec)
        let note
        try {
          note = writeHandoff(desk, args, sessionId)
        } catch (error) {
          return `没有写成收工：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `写好了收工《${noteTitle(note, 40)}》`, sessionId)
        writeState()
        return `交接卡已经放好：[${note.id}]《${noteTitle(note, 40)}》。\n它不在画布上；用户会在对应会话卡里看到「交接卡」入口，点开能看完成/决定/未完成/下一步，并可以「从这张卡接着做」。回用户一句话即可，不要再把整张卡重复一遍。`
      },
    },
    {
      name: 'desk_create_receipt',
      description: '在桌上放一张回执纸：kind "decision" 是拍板卡（标题 + 问题 + 2–4 个选项），请用户在桌上选一个或另说一句；kind "acceptance" 是签收条（标题 + 要验收什么），请用户点「收下」或「再改改」。用户的选择/反馈会回到这个会话。放好后请停下等用户拍板或签收，不要催，也不要先按某个选项继续做；只有需要用户明确拍板或验收时才用。',
      parameters: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: ['decision', 'acceptance'], description: 'decision 拍板卡（要用户选）/ acceptance 签收条（请用户验收）。' },
          title: { type: 'string', description: '回执标题，简短具体，不超过 80 字。' },
          prompt: { type: 'string', description: '要用户拍板的问题，或要验收什么；一两句说清。' },
          options: {
            type: 'array', minItems: 2, maxItems: 4, items: { type: 'string' },
            description: 'decision 必填：2–4 个选项，每个不超过 60 字；acceptance 不用传。',
          },
        },
        required: ['kind', 'title'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_create_receipt。'
        const sessionId = sessionOf(exec)
        let note
        try {
          note = createReceipt(desk, {
            kind: args?.kind, title: args?.title, prompt: args?.prompt, options: args?.options,
            ...(sessionId ? { sessionId } : {}),
          }, 'agent')
        } catch (error) {
          return `没有放成回执：${errorMessage(error)}`
        }
        const acceptance = note.receipt?.kind === 'acceptance'
        touchActivity(desk.workspaceId, acceptance ? `放了一张签收条《${noteTitle(note)}》` : `放了一张拍板卡《${noteTitle(note)}》`, sessionId)
        writeState()
        if (acceptance) {
          return `已在「${deskTitle(desk)}」上放好签收条 [${note.id}]《${noteTitle(note, 50)}》${note.receipt?.prompt ? `：${clip(note.receipt.prompt, 80)}` : ''}。\n用户会在桌上点「收下」或「再改改」；结果会回到这个会话。请等用户签收，先停下，不要催，也不要先按已验收继续做。`
        }
        const options = Array.isArray(note.receipt?.options) ? note.receipt.options : []
        return `已在「${deskTitle(desk)}」上放好拍板卡 [${note.id}]《${noteTitle(note, 50)}》，选项：${options.map((option) => `${option.id}. ${clip(option.label, 40)}`).join(' / ')}。\n用户会在桌上选；选完结果会回到这个会话。接下来请停下等用户拍板，不要再催，也不要先按某个选项继续做。`
      },
    },
    {
      name: 'desk_create_live',
      description: '在桌上放一张活页：一张会自己更新的纸，适合「每天/每周看一眼」或用户随时点「刷一下」的持续内容（今日三件事、进度摘要、持续清单）。body 写第一版（第一行是标题），prompt 写清以后刷新时看什么、怎么写。之后每次刷新都用 desk_update_live(noteId, body) 把最新一版写回同一张纸，不要另建新纸。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '活页标题，简短具体，不超过 60 字。' },
          prompt: { type: 'string', description: '刷新要求：刷新时看哪些材料、怎么写这一版。例如「看桌上进度和最近对话，列今天最要紧的三件事」。' },
          body: { type: 'string', description: '第一版内容，第一行是标题；写几句当下就有用的话。' },
          cadence: { type: 'string', enum: ['manual', 'daily', 'weekly'], description: '刷新节奏：manual 只在用户点「刷一下」时刷新；daily 每天；weekly 每周。默认 manual。' },
          time: { type: 'string', description: 'daily/weekly 的刷新时刻，格式 HH:MM，默认 09:00。' },
          weekday: { type: 'integer', minimum: 0, maximum: 6, description: 'weekly 用：0 周日 … 6 周六，默认 1（周一）。' },
          auto: { type: 'boolean', description: 'daily/weekly 时是否到点自动刷新；默认 true。' },
        },
        required: ['title', 'prompt'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_create_live。'
        const sessionId = sessionOf(exec)
        const input = { title: args?.title, prompt: args?.prompt }
        for (const key of ['body', 'cadence', 'time', 'weekday', 'auto']) {
          if (args?.[key] !== undefined) input[key] = args[key]
        }
        if (sessionId) input.sessionId = sessionId
        let note
        try {
          note = createLive(desk, input, 'agent')
        } catch (error) {
          return `没有放成活页：${errorMessage(error)}`
        }
        touchActivity(desk.workspaceId, `放了一张活页《${noteTitle(note)}》`, sessionId)
        writeState()
        const live = note.live ?? {}
        const schedule = cadenceText(live)
        const autoHint = live.cadence && live.cadence !== 'manual'
          ? (live.auto === false ? '（自动刷新已关，只在用户点「刷一下」时刷新）' : `（${schedule}到点会自动刷新）`)
          : ''
        const refreshHint = live.cadence === 'manual' || live.auto === false
          ? '用户点「刷一下」时，系统会请本会话刷新它。'
          : '到点或用户点「刷一下」时，系统会请本会话刷新它。'
        return `已在「${deskTitle(desk)}」上放好活页 [${note.id}]《${noteTitle(note, 50)}》，刷新节奏：${schedule}${autoHint}。\n之后每次刷新都用 desk_update_live（noteId: ${note.id}，body: 最新一版）把新版写回这张纸，旧版会自动留进历史；不要另建新纸，第一行保留标题。${refreshHint}`
      },
    },
    {
      name: 'desk_update_live',
      description: '把活页的最新一版写回原来那张活页纸：传完整的新正文 body（第一行保留标题）；旧版会自动收进历史（最多 5 份），并清除「等待刷新」状态。只能更新活页；普通便签/文档用 desk_update_note，成果卡用 desk_create_outcome。',
      parameters: {
        type: 'object',
        properties: {
          noteId: { type: 'string', description: '活页 id（来自 desk_create_live 或 desk_look 清单）。' },
          body: { type: 'string', description: '最新一版完整正文；第一行是标题，不要只传增量。' },
        },
        required: ['noteId', 'body'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_update_live。'
        const current = noteById(desk, String(args?.noteId ?? ''))
        if (!current) return `桌子上没有 id 为 ${String(args?.noteId ?? '')} 的纸。先用 desk_look 看看。`
        if (objectKind(current) !== 'note' || noteRole(current) !== 'live' || !current.live) {
          return `[${current.id}] 是${paperLabel(current)}，不是活页；只有活页能用 desk_update_live 更新（普通便签/文档请用 desk_update_note）。`
        }
        let written
        try {
          updateLive(desk, current.id, { body: args?.body })
          written = noteById(desk, current.id) ?? current
        } catch (error) {
          return `没有更新活页：${errorMessage(error)}`
        }
        touchActivity(desk.workspaceId, `更新了活页《${noteTitle(written)}》`, sessionOf(exec))
        writeState()
        const historyCount = Array.isArray(written.live?.history) ? written.live.history.length : 0
        return `已更新活页 [${written.id}]《${noteTitle(written, 50)}》（现在 ${written.body.length} 字；上一版已收进历史，共 ${historyCount} 份；等待刷新已清除）。用户会在桌上看到最新一版；之后要再刷新，仍用 desk_update_live 写回同一张纸。`
      },
    },
    {
      name: 'desk_create_compare',
      description: '在桌上放一张「前后对照」纸：左栏是 before、右栏是 after，用于展示两版文字的差别（文案前后、方案 A/B）。before / after 写两版的完整文字；beforeLabel / afterLabel 可换成「旧版 / 新版」等短标签。要做图片对照请让用户在桌上用对照面板选两张图片。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '对照标题，简短具体。' },
          before: { type: 'string', description: '改前（左栏）的完整文字。' },
          after: { type: 'string', description: '改后（右栏）的完整文字。' },
          beforeLabel: { type: 'string', description: '可选：左栏标签，默认「改前」。' },
          afterLabel: { type: 'string', description: '可选：右栏标签，默认「改后」。' },
        },
        required: ['title', 'before', 'after'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_create_compare。'
        const sessionId = sessionOf(exec)
        const input = { title: args?.title, before: args?.before, after: args?.after }
        if (typeof args?.beforeLabel === 'string') input.beforeLabel = args.beforeLabel
        if (typeof args?.afterLabel === 'string') input.afterLabel = args.afterLabel
        let note
        try {
          note = createCompare(desk, input, 'agent')
        } catch (error) {
          return `没有放成对照纸：${errorMessage(error)}`
        }
        touchActivity(desk.workspaceId, `放了一张对照《${noteTitle(note)}》`, sessionId)
        writeState()
        return `已在「${deskTitle(desk)}」上放好对照纸 [${note.id}]《${noteTitle(note, 50)}》：${note.compare?.beforeLabel || '改前'} / ${note.compare?.afterLabel || '改后'} 两栏并排，用户会看到前后两版。对照纸没有可改的正文；要换内容就重新放一张。`
      },
    },
    {
      name: 'desk_place_file',
      description: '把当前工作区里的一个真实文件放成桌上的文件卡：path 传工作区内的相对路径（例如 "README.md" 或 "docs/PLAN.md"）。Host 会校验它在工作区内，并读取大小、修改时间和前 800 字文本预览；越界路径、文件夹、不存在的文件会被拒绝。文件本身不会被修改或复制。只有用户想让你把某个工作区文件放到桌上时用。',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: '工作区里的相对文件路径，例如 "README.md" 或 "src/app.js"；不能是绝对路径或含 ..。' },
        },
        required: ['path'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_place_file。'
        const workspace = nativeWorkspace(desk.workspaceId)
        if (!workspace) return '找不到这个 DSH 工作区，没法放文件卡。'
        const resolved = resolveWorkspaceFile(workspace, args?.path)
        if (resolved.error) return `没有放上文件卡：${resolved.error}`
        let note
        try {
          note = createFile(desk, {
            path: resolved.relPath, name: resolved.name, ext: resolved.ext,
            size: resolved.size, mtime: resolved.mtime, preview: resolved.preview, by: 'agent',
          })
        } catch (error) {
          return `没有放上文件卡：${errorMessage(error)}`
        }
        touchActivity(desk.workspaceId, `放了一张文件卡《${resolved.name}》`, sessionOf(exec))
        writeState()
        return `已在「${deskTitle(desk)}」上放好文件卡 [${note.id}]《${note.name}》：${fileDetail(note)}。\n它指向工作区里的真实文件（不复制、不修改原文）；用户可以在桌上打开或在访达中显示。`
      },
    },
    {
      name: 'desk_arrange',
      description: '按用户的意思摆桌：可先用 zone 新建一个桌区（标题 + 可选位置/宽高/颜色），再用 moves 把纸挪到指定坐标，或排进某个桌区（zone 写桌区 id 或标题；从桌区左上内边距 24、顶部留 54 的位置逐行摆放，一行放不下换行，并避开已有的纸）；point 可同时让 1–5 张纸在桌上轻轻亮一下。至少提供 zone、moves、point 之一；moves 每项至少给 x、y 或 zone 之一（只给 id 会报错）。zone 与 moves 可同时使用，moves 可直接引用本次新建桌区的标题。',
      parameters: {
        type: 'object',
        properties: {
          zone: {
            type: 'object',
            properties: {
              title: { type: 'string', description: '桌区标题，例如「发布前」。' },
              x: { type: 'number', description: '桌区左上角 x。' },
              y: { type: 'number', description: '桌区左上角 y。' },
              w: { type: 'number', description: '桌区宽度（260–1600，默认 560）。' },
              h: { type: 'number', description: '桌区高度（180–1000，默认 380）。' },
              color: { type: 'integer', minimum: 0, maximum: 3, description: '桌区底色 0–3。' },
            },
            additionalProperties: false,
            description: '可选：先新建一个桌区；之后 moves 可用它的标题（或返回的 id）作 zone。',
          },
          moves: {
            type: 'array', maxItems: 24,
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', description: '要移动的物件 id（画布上的纸、文件卡、桌区或一叠）。' },
                x: { type: 'number', description: '目标左上角 x（不放进桌区时用）。' },
                y: { type: 'number', description: '目标左上角 y（不放进桌区时用）。' },
                zone: { type: 'string', description: '可选：排进这个桌区（桌区 id 或标题），自动找空位，忽略 x/y。' },
              },
              required: ['id'],
              additionalProperties: false,
            },
            description: '要移动的物件；每一项至少给 x、y 或 zone 之一。',
          },
          point: {
            type: 'array', minItems: 1, maxItems: 5, items: { type: 'string' },
            description: '可选：1–5 个物件 id，摆完后让它们在桌上轻轻亮一下给用户看。',
          },
        },
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_arrange。'
        const sessionId = sessionOf(exec)
        const rawZone = args?.zone
        const rawMoves = args?.moves
        const rawPoint = args?.point
        if (rawZone !== undefined && (rawZone === null || typeof rawZone !== 'object' || Array.isArray(rawZone))) {
          return '没有摆桌：zone 必须是 { title, x?, y?, w?, h?, color? } 这样的对象。'
        }
        if (rawMoves !== undefined && !Array.isArray(rawMoves)) return '没有摆桌：moves 必须是数组。'
        if (rawPoint !== undefined && !Array.isArray(rawPoint)) return '没有摆桌：point 必须是 1–5 个物件 id 的数组。'
        const moves = Array.isArray(rawMoves) ? rawMoves : []
        const rawPoints = Array.isArray(rawPoint) ? rawPoint : []
        if (!rawZone && moves.length === 0 && rawPoints.length === 0) {
          return '没有摆桌：至少给出 zone、moves 或 point 之一（moves 里每项至少给 x、y 或 zone）。'
        }
        if (moves.length > 24) return '没有摆桌：一次最多移动 24 件物件。'
        if (rawPoints.length > 5) return '没有摆桌：point 最多 5 个物件。'
        if (rawZone) {
          if (rawZone.title !== undefined && typeof rawZone.title !== 'string') return '没有摆桌：zone.title 必须是文字。'
          for (const key of ['x', 'y', 'w', 'h']) {
            if (rawZone[key] !== undefined && (typeof rawZone[key] !== 'number' || !Number.isFinite(rawZone[key]))) {
              return `没有摆桌：zone.${key} 必须是数字。`
            }
          }
          if (rawZone.color !== undefined && !Number.isInteger(rawZone.color)) return '没有摆桌：zone.color 必须是 0–3 的整数。'
        }

        // Validate everything before touching the desk so a bad request changes nothing.
        const pointIds = []
        for (const rawId of rawPoints) {
          const id = String(rawId ?? '')
          const object = desk.notes.find((item) => item.id === id)
          if (!object) return `没有摆桌：桌上没有 id 为 ${id} 的物件，没法指给用户看。`
          if (!isCanvasNote(object)) return `没有摆桌：[${object.id}]《${noteTitle(object, 30)}》现在不在画布上，指不出来。`
          if (!pointIds.includes(object.id)) pointIds.push(object.id)
        }
        const newZoneTitleRaw = rawZone && typeof rawZone.title === 'string' ? rawZone.title.trim() : ''
        const newZoneTitles = rawZone ? new Set([newZoneTitleRaw || '新桌区', (newZoneTitleRaw || '新桌区').slice(0, 40)]) : new Set()
        const PENDING_ZONE = Symbol('new-zone')
        const findZone = (ref) => {
          const key = String(ref ?? '').trim()
          if (key === '') return null
          const byId = desk.notes.find((item) => item.id === key && objectKind(item) === 'zone')
          if (byId) return byId
          return desk.notes.find((item) => objectKind(item) === 'zone' && noteTitle(item, 200) === key) ?? null
        }
        const planned = []
        for (const move of moves) {
          const id = String(move?.id ?? '')
          if (id === '') return '没有摆桌：moves 里每一项都要有物件 id。'
          const target = desk.notes.find((item) => item.id === id)
          if (!target) return `没有摆桌：桌上没有 id 为 ${id} 的物件。`
          if (!isCanvasNote(target)) return `没有摆桌：[${target.id}]《${noteTitle(target, 30)}》现在不在画布上，不能移动。`
          const hasX = move?.x !== undefined
          const hasY = move?.y !== undefined
          const hasZone = move?.zone !== undefined && move?.zone !== null && move?.zone !== ''
          if (!hasX && !hasY && !hasZone) {
            return `没有摆桌：moves 里的 [${target.id}] 只给了 id，没给 x、y 或 zone，不知道该放到哪。`
          }
          if (hasX && (typeof move.x !== 'number' || !Number.isFinite(move.x))) return '没有摆桌：moves 里的 x 必须是数字。'
          if (hasY && (typeof move.y !== 'number' || !Number.isFinite(move.y))) return '没有摆桌：moves 里的 y 必须是数字。'
          let zone = null
          let zoneRef = null
          if (hasZone) {
            zoneRef = String(move.zone).trim()
            if (rawZone && newZoneTitles.has(zoneRef)) {
              zone = PENDING_ZONE
            } else {
              zone = findZone(zoneRef)
              if (!zone) return `没有摆桌：找不到桌区「${zoneRef}」；请写已有桌区的标题或 id，或在本次同时传 zone 新建它。`
              if (zone.id === target.id) return '没有摆桌：不能把桌区排进它自己；请直接给它 x、y。'
            }
          }
          planned.push({ target, hasX, hasY, x: move.x, y: move.y, zone, zoneRef })
        }

        let createdZone = null
        if (rawZone) {
          const input = { by: 'agent' }
          if (rawZone.title !== undefined) input.title = rawZone.title
          for (const key of ['x', 'y', 'w', 'h', 'color']) if (rawZone[key] !== undefined) input[key] = rawZone[key]
          try {
            createdZone = createZone(desk, input)
          } catch (error) {
            return `没有摆桌：没能新建桌区：${errorMessage(error)}`
          }
          for (const item of planned) if (item.zone === PENDING_ZONE) item.zone = createdZone
        }

        const movingIds = new Set(planned.map((item) => item.target.id))
        const shelves = new Map()
        const placedRects = []
        const GAP = 16
        const moved = []
        for (const item of planned) {
          const target = noteById(desk, item.target.id) ?? item.target
          const width = Math.max(1, Number(target.w) || 286)
          const height = Math.max(1, Number(target.h) || 160)
          const patch = {}
          let zoneTitle = null
          if (item.zone) {
            const zone = item.zone
            zoneTitle = noteTitle(zone, 40)
            const zx = Number(zone.x) || 0
            const zy = Number(zone.y) || 0
            const zw = Math.max(1, Number(zone.w) || 560)
            const left = zx + 24
            const right = zx + zw - 24
            let shelf = shelves.get(zone.id)
            if (!shelf) {
              shelf = { cursorX: left, cursorY: zy + 54, rowH: 0 }
              shelves.set(zone.id, shelf)
            }
            const obstacles = []
            for (const other of desk.notes) {
              if (other.id === target.id || other.id === zone.id || movingIds.has(other.id)) continue
              if (!isCanvasNote(other) || objectKind(other) === 'zone') continue
              if (!centreInsideZone(zone, other)) continue
              obstacles.push({
                x: Number(other.x) || 0, y: Number(other.y) || 0,
                w: Math.max(1, Number(other.w) || 0), h: Math.max(1, Number(other.h) || 0),
              })
            }
            let placed = null
            for (let guard = 0; guard < 500; guard += 1) {
              if (shelf.cursorX > left && shelf.cursorX + width > right) {
                shelf.cursorX = left
                shelf.cursorY += shelf.rowH + GAP
                shelf.rowH = 0
                continue
              }
              const hits = [...obstacles, ...placedRects].filter((rect) => (
                shelf.cursorX < rect.x + rect.w && shelf.cursorX + width > rect.x
                && shelf.cursorY < rect.y + rect.h && shelf.cursorY + height > rect.y
              ))
              if (hits.length > 0) {
                shelf.cursorY = Math.max(...hits.map((rect) => rect.y + rect.h)) + GAP
                shelf.cursorX = left
                shelf.rowH = 0
                continue
              }
              placed = { x: shelf.cursorX, y: shelf.cursorY }
              break
            }
            if (!placed) return '没有完全摆完：桌区里排不下这么多纸；可以换更大的桌区，或直接用 x/y 指定位置。'
            patch.x = Math.round(placed.x)
            patch.y = Math.round(placed.y)
            placedRects.push({ x: patch.x, y: patch.y, w: width, h: height })
            shelf.cursorX = patch.x + width + GAP
            shelf.rowH = Math.max(shelf.rowH, height)
          } else {
            if (item.hasX) patch.x = Math.round(item.x)
            if (item.hasY) patch.y = Math.round(item.y)
          }
          try {
            applyOp(state, { type: 'update-note', workspaceId: desk.workspaceId, noteId: target.id, patch })
          } catch (error) {
            return `没有完全摆好：移动 [${target.id}] 失败：${errorMessage(error)}`
          }
          const after = noteById(desk, target.id) ?? target
          moved.push({ id: after.id, title: noteTitle(after, 30), x: Math.round(Number(after.x) || 0), y: Math.round(Number(after.y) || 0), zoneTitle })
        }

        const highlightIds = pointIds.length > 0 ? pointIds : moved.slice(0, 5).map((item) => item.id)
        if (highlightIds.length === 0 && createdZone) highlightIds.push(createdZone.id)
        const parts = []
        if (createdZone) parts.push(`建了桌区《${noteTitle(createdZone, 40)}》`)
        if (moved.length > 0) parts.push(`挪了 ${moved.length} 张纸`)
        if (pointIds.length > 0) parts.push(`指给用户看 ${pointIds.length} 张纸`)
        touchActivity(desk.workspaceId, `摆了摆桌：${parts.join('，')}`, sessionId, highlightIds)
        writeState()
        const lines = [`已在「${deskTitle(desk)}」上摆好：${parts.join('，')}。`]
        if (createdZone) {
          lines.push(`- 新桌区 [${createdZone.id}]《${noteTitle(createdZone, 40)}》· ${Math.round(Number(createdZone.w) || 0)}×${Math.round(Number(createdZone.h) || 0)} · 位置 (${Math.round(Number(createdZone.x) || 0)}, ${Math.round(Number(createdZone.y) || 0)})；之后可用它的 id 或标题当 moves 的 zone。`)
        }
        for (const item of moved) {
          lines.push(`- [${item.id}]《${item.title}》→ (${item.x}, ${item.y})${item.zoneTitle ? `（排进桌区《${item.zoneTitle}》）` : ''}`)
        }
        if (pointIds.length > 0) lines.push(`- 已指给用户看：${pointIds.join('、')}（会在桌上轻轻亮一下）。`)
        lines.push('本次摆桌已写入桌面；不合适可以再调用 desk_arrange 微调。')
        return lines.join('\n')
      },
    },
    {
      name: 'desk_point',
      description: '只把桌上 1–5 张纸/物件轻轻亮一下给用户看（不移动、不改内容）：当你在对话里提到某张纸，或想请用户注意某几件东西时用。noteIds 用 desk_look 或清单里的物件 id。',
      parameters: {
        type: 'object',
        properties: {
          noteIds: {
            type: 'array', minItems: 1, maxItems: 5, items: { type: 'string' },
            description: '要指给用户看的 1–5 个物件 id（来自 desk_look / 清单）。',
          },
        },
        required: ['noteIds'],
        additionalProperties: false,
      },
      output: TOOL_OUTPUT(),
      async execute(args, exec) {
        const desk = boundDesk(exec)
        if (!desk) return '当前对话不在桌子上，用不了 desk_point。'
        const raw = args?.noteIds
        if (!Array.isArray(raw) || raw.length === 0) return '没有指给用户看：noteIds 需要 1–5 个物件 id。'
        if (raw.length > 5) return '没有指给用户看：一次最多指 5 张纸。'
        const ids = []
        for (const value of raw) {
          const object = desk.notes.find((item) => item.id === String(value ?? ''))
          if (!object) return `没有指给用户看：桌上没有 id 为 ${String(value ?? '')} 的物件。先用 desk_look 看看清单。`
          if (!isCanvasNote(object)) return `没有指给用户看：[${object.id}]《${noteTitle(object, 30)}》现在不在画布上（可能收在叠里或已收起），亮不出来。`
          if (!ids.includes(object.id)) ids.push(object.id)
        }
        const titles = ids.map((id) => `[${id}]《${noteTitle(noteById(desk, id), 30)}》`).join('、')
        touchActivity(desk.workspaceId, `指给你看：${ids.map((id) => `《${noteTitle(noteById(desk, id), 24)}》`).join('、')}`, sessionOf(exec), ids)
        writeState()
        return `已指给用户看：${titles}。它们会在桌上轻轻亮一下（约 2.4 秒）；位置和内容都没有改动。`
      },
    },
  ]

  if (typeof ctx.tools?.include === 'function') {
    const byName = new Map(defs.map((def) => [def.name, def]))
    ctx.effect(() => ctx.tools.include({
      get: (toolName, scope) => (isDeskScope(scope) ? byName.get(toolName) : undefined),
      getAll: (scope) => (isDeskScope(scope) ? defs : []),
    }), 'on-my-desk: desk tools')
  } else if (typeof ctx.tools?.register === 'function') {
    for (const def of defs) ctx.effect(() => ctx.tools.register(def), `on-my-desk: ${def.name}`)
  }

  // --------------------------------------------------------- session binding

  async function newDeskSession(workspaceId) {
    if (!nativeWorkspace(workspaceId)) throw new Error('找不到这个 DSH 工作区')
    const controller = ctx.get('sessionController')
    if (!controller || typeof controller.create !== 'function') throw new Error('DSH 还没有准备好创建会话，请稍后再试')
    // Pass the native WorkspaceId, not a plugin path: DSH chooses the cwd,
    // records the Session and attaches it to the workspace in one flow.
    const created = await controller.create({ workspaceId })
    const sessionId = created?.sessionId ?? created?.value?.sessionId
    if (typeof sessionId !== 'string' || sessionId === '') throw new Error('创建会话没有返回 sessionId')
    return sessionId
  }

  async function promptDeskSession(sessionId, requestId, text, timeoutMs = 15000) {
    const controller = ctx.get('sessionController')
    if (!controller || typeof controller.prompt !== 'function') {
      throw new Error('DSH 还不能从这个入口给对话发提示')
    }
    const abort = new AbortController()
    const timer = setTimeout(() => { try { abort.abort() } catch {} }, timeoutMs)
    try {
      await controller.prompt({
        requestId,
        sessionId,
        mode: 'queue',
        content: [{ type: 'text', text }],
      }, abort.signal)
    } finally {
      clearTimeout(timer)
    }
  }

  // ------------------------------------------- understanding: link previews

  let alive = true
  const inflightFetches = new Set()
  const retryingTasks = new Set()
  ctx.effect(() => () => {
    alive = false
    for (const controller of inflightFetches) {
      try { controller.abort() } catch {}
    }
    inflightFetches.clear()
  }, 'on-my-desk: cancel background page fetches')

  /**
   * Fetch a just-added link / app entry in the background, cache its title and
   * readable excerpt, and mirror that first look into the desk's shared memory.
   * The optional context web service owns the actual HTTP retrieval and limits.
   */
  async function enrichLink(deskId, objectId) {
    const failMeta = (message) => {
      if (!alive) return
      const own = deskById(state, deskId)
      const object = own && noteById(own, objectId)
      if (!object || (objectKind(object) !== 'link' && objectKind(object) !== 'app')) return
      object.linkMeta = { status: 'failed', error: clip(message, 240), fetchedAt: nowIso() }
      writeState()
    }
    const web = ctx.get('web')
    if (!web || typeof web.fetch !== 'function') {
      failMeta('当前没有可用的网页读取服务')
      return
    }
    const initialDesk = deskById(state, deskId)
    const initial = initialDesk && noteById(initialDesk, objectId)
    if (!initial) return
    const abort = new AbortController()
    inflightFetches.add(abort)
    const timer = setTimeout(() => { try { abort.abort() } catch {} }, LINK_FETCH_TIMEOUT_MS)
    try {
      const result = await web.fetch({ url: initial.url }, abort.signal)
      clearTimeout(timer)
      if (!alive) return
      const deskNow = deskById(state, deskId)
      const current = deskNow && noteById(deskNow, objectId)
      if (!current || (objectKind(current) !== 'link' && objectKind(current) !== 'app')) return
      const now = nowIso()
      if (!result || !Number.isFinite(result.statusCode) || result.statusCode < 200 || result.statusCode >= 300) {
        current.linkMeta = {
          status: 'failed',
          ...(Number.isFinite(result?.statusCode) ? { statusCode: result.statusCode } : {}),
          error: `页面返回 HTTP ${result?.statusCode ?? '错误'}`,
          fetchedAt: now,
        }
        writeState()
        return
      }
      const info = extractPageInfo(result.body, noteTitle(current, 80))
      current.linkMeta = {
        status: 'ready',
        ...(info.title ? { title: info.title } : {}),
        ...(info.description ? { description: info.description } : {}),
        ...(info.excerpt ? { excerpt: info.excerpt } : {}),
        statusCode: result.statusCode,
        fetchedAt: now,
      }
      // If the Agent already described this object, its understanding (and memory entry) wins.
      if (!current.understanding) {
        addDeskMemory(deskNow, {
          text: linkMemoryText(current),
          tags: [IMAGE_LABEL[objectKind(current)], '网页'],
          source: { kind: 'object', id: current.id, title: noteTitle(current, 120) },
        })
      }
      writeState()
    } catch (error) {
      clearTimeout(timer)
      if (!alive) return
      failMeta(error?.name === 'AbortError' ? '读取网页超时' : (error?.message || '读取网页失败'))
    } finally {
      clearTimeout(timer)
      inflightFetches.delete(abort)
    }
  }

  // ---------------------------------------------- workspace files & live refresh

  function cleanWorkspacePath(rawPath) {
    if (typeof rawPath !== 'string') return { error: '请给出工作区里的文件路径' }
    let value = rawPath.trim()
    if (value === '') return { error: '请给出工作区里的文件路径' }
    if (value.includes('\0')) return { error: '文件路径不合法' }
    value = value.replace(/\\/g, '/')
    if (isAbsolute(value) || /^[a-zA-Z]:\//.test(value)) return { error: '只能使用工作区内的相对路径，不能用绝对路径' }
    const parts = value.split('/').filter((part) => part !== '' && part !== '.')
    if (parts.length === 0) return { error: '文件路径不合法' }
    if (parts.some((part) => part === '..')) return { error: '不能访问工作区以外的文件（路径里不能有 ..）' }
    return { relPath: parts.join('/') }
  }

  function previewForFile(absPath, ext, size) {
    if (!FILE_TEXT_EXTENSIONS.has(ext)) return ''
    if (!Number.isFinite(size) || size > FILE_PREVIEW_MAX_BYTES) return ''
    try {
      const bytes = readFileSync(absPath)
      if (bytes.includes(0)) return ''
      return bytes.toString('utf8').slice(0, FILE_PREVIEW_CHARS)
    } catch {
      return ''
    }
  }

  /** Resolve a workspace-relative path to a regular file that really lives inside the workspace. */
  function resolveWorkspaceFile(workspace, rawPath) {
    const cleaned = cleanWorkspacePath(rawPath)
    if (cleaned.error) return cleaned
    const rootPath = workspaceDirectory(workspace)
    if (rootPath === '') return { error: '这个工作区没有可读取的目录' }
    let realRoot
    try { realRoot = realpathSync(rootPath) } catch { return { error: '找不到这个工作区的目录' } }
    let rootStat
    try { rootStat = statSync(realRoot) } catch { return { error: '找不到这个工作区的目录' } }
    if (!rootStat.isDirectory()) return { error: '工作区路径不是一个目录' }
    const candidate = resolve(realRoot, cleaned.relPath)
    if (candidate !== realRoot && !candidate.startsWith(realRoot + sep)) return { error: '不能访问工作区以外的文件' }
    let real
    try { real = realpathSync(candidate) } catch { return { error: '这个文件不在工作区里，或者已经不在了' } }
    // Symlinks are fine only when they still resolve to something inside the workspace.
    if (real === realRoot || !real.startsWith(realRoot + sep)) return { error: '不能通过链接访问工作区以外的文件' }
    let stat
    try { stat = statSync(real) } catch { return { error: '这个文件不在工作区里，或者已经不在了' } }
    if (!stat.isFile()) return { error: '只能放工作区里的常规文件，不能放文件夹' }
    const parts = cleaned.relPath.split('/')
    const name = parts[parts.length - 1]
    const ext = extname(name).slice(1).toLowerCase()
    const size = stat.size
    return {
      relPath: cleaned.relPath, name, ext, size, mtime: stat.mtime.toISOString(),
      preview: previewForFile(real, ext, size), absPath: real,
    }
  }

  /** Shallow, whitelist-only listing of readable workspace files for the file picker. */
  function listWorkspaceFiles(rootPath) {
    const found = []
    let visited = 0
    // `depth` is how many directory levels below the workspace root we are:
    // root = 0, so four nested folders (a/b/c/d/file) are still listed.
    const walk = (dir, relPrefix, depth) => {
      if (depth > FILE_LIST_MAX_DEPTH || visited >= 20000) return
      let entries
      try { entries = readdirSync(dir, { withFileTypes: true }) } catch (error) {
        if (depth === 0) throw error
        return
      }
      for (const entry of entries) {
        visited += 1
        if (visited > 20000) return
        const name = entry.name
        if (!name || name.startsWith('.')) continue
        const relPath = relPrefix ? `${relPrefix}/${name}` : name
        const full = join(dir, name)
        if (entry.isSymbolicLink()) continue
        if (entry.isDirectory()) {
          if (FILE_SKIP_DIRS.has(name) || depth >= FILE_LIST_MAX_DEPTH) continue
          walk(full, relPath, depth + 1)
          continue
        }
        if (!entry.isFile()) continue
        const ext = extname(name).slice(1).toLowerCase()
        if (!FILE_EXTENSIONS.has(ext)) continue
        let stat
        try { stat = statSync(full) } catch { continue }
        if (!stat.isFile() || stat.size > FILE_LIST_MAX_BYTES) continue
        found.push({ path: relPath, name, ext, size: stat.size, mtime: stat.mtime.toISOString(), mtimeMs: stat.mtimeMs })
      }
    }
    walk(rootPath, '', 0)
    found.sort((a, b) => (b.mtimeMs - a.mtimeMs) || a.path.localeCompare(b.path))
    return found.slice(0, FILE_LIST_LIMIT).map((item) => ({
      path: item.path, name: item.name, ext: item.ext, size: item.size, mtime: item.mtime,
    }))
  }

  const refreshingLive = new Set()
  const LIVE_AUTO_RETRY_MS = 30 * 60 * 1000
  const LIVE_TICK_MS = 60_000

  function archivedSessionSet() {
    const archived = workspaceRegistry()?.archivedSessionIds
    return new Set(Array.isArray(archived) ? archived : [])
  }

  function sessionStillUsable(workspace, sessionId) {
    if (!workspace || typeof sessionId !== 'string' || sessionId === '') return false
    if (!Array.isArray(workspace.sessionIds) || !workspace.sessionIds.includes(sessionId)) return false
    return !archivedSessionSet().has(sessionId)
  }

  function liveRefreshPrompt(note) {
    return `【活页】请刷新桌上的活页 [${note.id}]《${noteTitle(note, 60)}》。\n刷新要求：${note.live?.prompt ?? ''}\n先看需要的材料（可用 desk_look / desk_read_note / read_image / web_fetch），然后用 desk_update_live(noteId, body) 把最新一版写回这张纸——不要另建新纸，第一行保留标题。写完后回用户一句。`
  }

  /**
   * Ask the Agent that owns a live sheet (or a fresh desk conversation) to
   * rewrite it. Used by the manual "refresh" button and by the due timer.
   */
  async function refreshLive(workspaceId, noteId, auto = false) {
    const workspace = nativeWorkspace(workspaceId)
    if (!workspace) return { status: 400, body: { ok: false, error: '这个 DSH 工作区不存在' } }
    const desk = deskById(state, workspaceId)
    const note = desk ? noteById(desk, String(noteId ?? '')) : null
    if (!note || objectKind(note) !== 'note' || noteRole(note) !== 'live' || !note.live) {
      return { status: 400, body: { ok: false, error: '桌上找不到这张活页' } }
    }
    if (refreshingLive.has(note.id)) {
      return { status: 400, body: { ok: false, error: '这张活页正在刷新，稍等一下', state: publicState(), noteId: note.id } }
    }
    refreshingLive.add(note.id)
    try {
      const preferred = typeof note.live.sessionId === 'string' && note.live.sessionId !== ''
        ? note.live.sessionId
        : (typeof note.origin?.sessionId === 'string' ? note.origin.sessionId : '')
      let sessionId = preferred
      if (!sessionStillUsable(workspace, sessionId)) {
        try {
          sessionId = await newDeskSession(workspaceId)
        } catch (error) {
          if (auto) {
            note.live.lastAutoAt = nowIso()
            writeState()
          }
          return { status: 400, body: { ok: false, error: `没能为活页开一段新对话：${errorMessage(error)}`, state: publicState() } }
        }
      }
      const now = nowIso()
      note.live.sessionId = sessionId
      note.live.pendingAt = now
      writeState()
      try {
        await promptDeskSession(sessionId, `omd-live-${note.id}-${Date.now().toString(36)}`, liveRefreshPrompt(note))
      } catch (error) {
        delete note.live.pendingAt
        if (auto) note.live.lastAutoAt = nowIso()
        writeState()
        return { status: 400, body: { ok: false, error: `没能请对话刷新这张活页：${errorMessage(error)}`, state: publicState() } }
      }
      if (auto) {
        note.live.lastAutoAt = nowIso()
        writeState()
      }
      return { status: 200, body: { ok: true, state: publicState(), sessionId } }
    } finally {
      refreshingLive.delete(note.id)
    }
  }

  let liveTickRunning = false
  /** One timer tick: refresh every due live sheet, at most once per 30 minutes on auto. */
  async function checkLiveSheets() {
    if (!alive || liveTickRunning) return
    liveTickRunning = true
    try {
      const now = new Date()
      for (const [deskId, desk] of Object.entries(state.desks ?? {})) {
        if (!desk || !Array.isArray(desk.notes)) continue
        for (const note of [...desk.notes]) {
          try {
            if (!note || objectKind(note) !== 'note' || noteRole(note) !== 'live' || !note.live) continue
            if (refreshingLive.has(note.id)) continue
            const lastAuto = Date.parse(note.live.lastAutoAt ?? '')
            if (Number.isFinite(lastAuto) && now.getTime() - lastAuto <= LIVE_AUTO_RETRY_MS) continue
            let due = false
            try { due = liveIsDue(note.live, now) } catch { due = false }
            if (!due) continue
            const workspaceId = desk.workspaceId || deskId
            if (!nativeWorkspace(workspaceId)) continue
            try { await refreshLive(workspaceId, note.id, true) } catch {}
          } catch {
            // One broken sheet never stops the rest of the desk or the timer.
          }
        }
      }
    } catch {
      // The timer must never take the Host down; it simply tries again next minute.
    } finally {
      liveTickRunning = false
    }
  }

  ctx.effect(() => {
    const timer = setInterval(() => { void checkLiveSheets() }, LIVE_TICK_MS)
    timer.unref?.()
    return () => clearInterval(timer)
  }, 'on-my-desk: auto refresh live sheets')

  // -------------------------------------------------------------- HTTP API

  const sendJson = (res, status, value) => {
    const body = JSON.stringify(value)
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'content-length': Buffer.byteLength(body),
    })
    res.end(body)
  }

  async function readJson(req, limit = MAX_HTTP_BODY) {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > limit) throw new Error('请求太大了')
      chunks.push(chunk)
    }
    if (size === 0) return {}
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'))
    } catch {
      throw new Error('请求不是合法的 JSON')
    }
  }

  async function handleRequest(req, res, peer) {
    try {
      if (peer === undefined || peer === null) {
        sendJson(res, 401, { ok: false, error: 'unauthenticated' })
        return
      }
      reconcileNativeWorkspaces()
      const url = new URL(req.url ?? '/', 'http://localhost')
      if (!url.pathname.startsWith(ROUTE_PREFIX)) {
        sendJson(res, 404, { ok: false, error: 'not found' })
        return
      }
      const route = url.pathname.slice(ROUTE_PREFIX.length).replace(/^\/+/, '')

      if (req.method === 'GET' && route === 'brand-icon') {
        try {
          const bytes = readFileSync(BRAND_ICON_FILE)
          res.writeHead(200, {
            'content-type': 'image/png',
            'content-length': bytes.length,
            'cache-control': 'private, max-age=3600',
            'x-content-type-options': 'nosniff',
          })
          res.end(bytes)
        } catch {
          sendJson(res, 404, { ok: false, error: '找不到产品图标' })
        }
        return
      }

      const assetMatch = route.match(/^asset\/([a-zA-Z0-9_-]+)$/)
      if (req.method === 'GET' && assetMatch) {
        const object = Object.values(state.desks).flatMap((desk) => desk.notes).find((entry) => entry.id === assetMatch[1] && objectKind(entry) === 'image')
        if (!object) { sendJson(res, 404, { ok: false, error: '找不到这张图片' }); return }
        try {
          const bytes = readFileSync(assetFile(object))
          res.writeHead(200, {
            'content-type': object.mime,
            'content-length': bytes.length,
            'cache-control': 'private, max-age=31536000, immutable',
            'x-content-type-options': 'nosniff',
          })
          res.end(bytes)
        } catch {
          sendJson(res, 404, { ok: false, error: '图片文件已经不在磁盘上' })
        }
        return
      }

      if (req.method === 'GET' && (route === 'state' || route === '')) {
        sendJson(res, 200, { ok: true, state: publicState() })
        return
      }

      if (req.method === 'POST' && route === 'op') {
        const payload = await readJson(req)
        const doomed = []
        let beforeLinkIds = null
        const globalOp = payload?.type === 'remember' || payload?.type === 'forget-memory'
        if (!globalOp && !nativeWorkspace(String(payload?.workspaceId ?? ''))) {
          sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' })
          return
        }
        if (payload?.type === 'add-ref') {
          const owner = nativeWorkspace(String(payload.workspaceId))
          if (!owner.sessionIds.includes(String(payload.sessionId ?? ''))) {
            sendJson(res, 400, { ok: false, error: '这段对话不属于这个工作区' })
            return
          }
        }
        if (payload && payload.type === 'delete-note') {
          const owner = deskById(state, payload.workspaceId)
          const object = owner && noteById(owner, payload.noteId)
          if (object) doomed.push(object)
        } else if (payload && payload.type === 'create-link') {
          const owner = deskById(state, payload.workspaceId)
          beforeLinkIds = new Set(owner ? owner.notes.map((n) => n.id) : [])
        }
        try {
          applyOp(state, payload)
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          return
        }
        for (const object of doomed) removeAsset(object)
        let createdLink = null
        if (beforeLinkIds) {
          const owner = deskById(state, payload.workspaceId)
          createdLink = owner.notes.find((n) => !beforeLinkIds.has(n.id)
            && (objectKind(n) === 'link' || objectKind(n) === 'app')) ?? null
          // Transient pending marker for the UI; normalization drops it if the Host stops mid-fetch.
          if (createdLink) createdLink.linkMeta = { status: 'pending' }
        }
        writeState()
        sendJson(res, 200, { ok: true, state: publicState() })
        if (createdLink) void enrichLink(payload.workspaceId, createdLink.id)
        return
      }

      if (req.method === 'POST' && route === 'image') {
        let payload
        try {
          payload = await readJson(req, MAX_IMAGE_JSON_BODY)
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          return
        }
        const workspaceId = String(payload?.workspaceId ?? '')
        if (!nativeWorkspace(workspaceId)) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        let raw = typeof payload?.data === 'string' ? payload.data : ''
        const dataUrl = raw.match(/^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,([\s\S]*)$/)
        if (dataUrl) raw = dataUrl[2]
        raw = raw.replace(/\s+/g, '')
        if (raw === '' || raw.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 8) {
          sendJson(res, 400, { ok: false, error: `图片不能为空，且最多 ${Math.round(MAX_IMAGE_BYTES / 1024 / 1024)} MB` })
          return
        }
        let bytes
        try { bytes = Buffer.from(raw, 'base64') } catch { bytes = null }
        if (!bytes || bytes.length === 0) { sendJson(res, 400, { ok: false, error: '图片数据不完整' }); return }
        if (bytes.length > MAX_IMAGE_BYTES) { sendJson(res, 400, { ok: false, error: `图片最多 ${Math.round(MAX_IMAGE_BYTES / 1024 / 1024)} MB` }); return }
        const mime = sniffImageMime(bytes)
        if (!mime || !IMAGE_MIMES.includes(mime)) { sendJson(res, 400, { ok: false, error: '目前支持 PNG、JPEG、WebP 和 GIF 图片' }); return }
        const naturalW = Math.round(Number(payload?.width))
        const naturalH = Math.round(Number(payload?.height))
        if (!Number.isFinite(naturalW) || !Number.isFinite(naturalH) || naturalW < 1 || naturalH < 1 || naturalW > 20000 || naturalH > 20000) {
          sendJson(res, 400, { ok: false, error: '图片尺寸无效' }); return
        }
        const desk = ensureDesk(state, workspaceId)
        let id = uid('n')
        while (Object.values(state.desks).some((d) => d.notes.some((entry) => entry.id === id))) id = uid('n')
        const hasSpot = payload?.x !== undefined || payload?.y !== undefined
        const spot = Number.isFinite(payload?.x) && Number.isFinite(payload?.y)
          ? { x: payload.x, y: payload.y }
          : null
        if (hasSpot && !spot) { sendJson(res, 400, { ok: false, error: '图片位置无效' }); return }
        let object
        try {
          object = createImage(desk, { id, name: payload?.name, mime, naturalW, naturalH, ...(spot || {}) }, 'user')
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          return
        }
        try {
          writeFileSync(assetFile(object), bytes, { flag: 'wx' })
        } catch (error) {
          const index = desk.notes.findIndex((entry) => entry.id === object.id)
          if (index >= 0) desk.notes.splice(index, 1)
          sendJson(res, 500, { ok: false, error: '没能把图片存到磁盘上' })
          return
        }
        writeState()
        sendJson(res, 200, { ok: true, state: publicState(), objectId: object.id })
        return
      }

      if (req.method === 'POST' && route === 'session/new') {
        const payload = await readJson(req)
        let sessionId
        try {
          sessionId = await newDeskSession(String(payload.workspaceId ?? ''))
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          return
        }
        sendJson(res, 200, { ok: true, state: publicState(), sessionId })
        return
      }

      if (req.method === 'POST' && route === 'task/retry') {
        const payload = await readJson(req)
        const workspaceId = String(payload?.workspaceId ?? '')
        const desk = deskById(state, workspaceId)
        if (!nativeWorkspace(workspaceId) || !desk) { sendJson(res, 400, { ok: false, error: '找不到这个工作区的桌面' }); return }
        const task = taskById(desk, String(payload?.taskId ?? ''))
        if (!task) { sendJson(res, 400, { ok: false, error: '找不到这个任务' }); return }
        if (task.status === 'done') { sendJson(res, 400, { ok: false, error: '这个任务已经完成了，不需要重试' }); return }
        if (task.status === 'waiting') {
          sendJson(res, 400, { ok: false, error: '这个任务正在等你回答；请到它所在的对话里回复，再让 Agent 继续' })
          return
        }
        if (retryingTasks.has(task.id)) { sendJson(res, 400, { ok: false, error: '这个任务正在继续，稍等一下' }); return }
        const sessionId = task.sessionId
        const ownerWorkspace = nativeWorkspace(workspaceId)
        if (!ownerWorkspace || !ownerWorkspace.sessionIds.includes(sessionId)) {
          sendJson(res, 400, { ok: false, error: '这个任务所属的对话已经不在这个工作区里' }); return
        }
        if (Array.isArray(workspaceRegistry()?.archivedSessionIds)
          && workspaceRegistry().archivedSessionIds.includes(sessionId)) {
          sendJson(res, 400, { ok: false, error: '这个任务所属的对话已在 DSH 中归档；先在 DSH 取消归档再继续' }); return
        }
        const controller = ctx.get('sessionController')
        if (!controller || typeof controller.prompt !== 'function') {
          sendJson(res, 400, { ok: false, error: 'DSH 还不能从这个入口继续对话，请直接打开对话回复 Agent' })
          return
        }
        // Snapshot so a failed prompt leaves the task in its previous retryable state.
        const snapshot = JSON.parse(JSON.stringify(task))
        const siblingSnapshots = []
        const previousError = task.error
        retryingTasks.add(task.id)
        try {
          retryTask(desk, task.id)
          // Only the task named in the retry prompt is being picked up. Other
          // stale "running" tasks in the same conversation become retryable
          // failures, so they do not all appear to run again at once.
          for (const other of desk.tasks ?? []) {
            if (other.id === task.id || other.sessionId !== sessionId || other.status !== 'running') continue
            siblingSnapshots.push(JSON.parse(JSON.stringify(other)))
            other.status = 'failed'
            other.error = '上一轮执行中断了，这条任务还没有继续；可以在它的会话卡上点「继续」。'
            other.waitingQuestion = null
            other.paperHidden = false
            other.updatedAt = nowIso()
          }
          writeState()
          const abort = new AbortController()
          const timer = setTimeout(() => { try { abort.abort() } catch {} }, 15000)
          try {
            await controller.prompt({
              requestId: `omd-task-${task.id}-${Date.now().toString(36)}`,
              sessionId,
              mode: 'queue',
              content: [{ type: 'text', text: retryPromptText(task, previousError) }],
            }, abort.signal)
          } finally {
            clearTimeout(timer)
          }
          touchActivity(desk.workspaceId, `继续任务《${task.title}》`, sessionId)
          writeState()
          sendJson(res, 200, { ok: true, state: publicState() })
        } catch (error) {
          const current = taskById(desk, task.id)
          if (current) Object.assign(current, snapshot)
          for (const previous of siblingSnapshots) {
            const sibling = taskById(desk, previous.id)
            if (sibling) Object.assign(sibling, previous)
          }
          writeState()
          sendJson(res, 400, { ok: false, error: `没能让对话继续这个任务：${error instanceof Error ? error.message : String(error)}` })
        } finally {
          retryingTasks.delete(task.id)
        }
        return
      }

      if (req.method === 'POST' && route === 'session/stop') {
        const payload = await readJson(req)
        const sessionId = String(payload.sessionId ?? '')
        const controller = ctx.get('sessionController')
        if (!sessionId) { sendJson(res, 400, { ok: false, error: '缺少 sessionId' }); return }
        if (!controller || typeof controller.cancel !== 'function') {
          sendJson(res, 400, { ok: false, error: 'DSH 暂不支持从这个入口停止对话' })
          return
        }
        try {
          await controller.cancel({ sessionId })
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          return
        }
        sendJson(res, 200, { ok: true })
        return
      }

      if (req.method === 'POST' && route === 'handoff/request') {
        const payload = await readJson(req)
        const workspaceId = String(payload?.workspaceId ?? '')
        const workspace = nativeWorkspace(workspaceId)
        const sessionId = String(payload?.sessionId ?? '')
        if (!workspace) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        if (!workspace.sessionIds.includes(sessionId)) {
          sendJson(res, 400, { ok: false, error: '这段对话不属于这个工作区' }); return
        }
        if (Array.isArray(workspaceRegistry()?.archivedSessionIds)
          && workspaceRegistry().archivedSessionIds.includes(sessionId)) {
          sendJson(res, 400, { ok: false, error: '这段对话已在 DSH 中归档；先取消归档再收工' }); return
        }
        try {
          await promptDeskSession(sessionId, `omd-handoff-${sessionId}-${Date.now().toString(36)}`, handoffRequestText(workspace.title))
        } catch (error) {
          sendJson(res, 400, { ok: false, error: `没能请这段对话写收工：${error instanceof Error ? error.message : String(error)}` })
          return
        }
        sendJson(res, 200, { ok: true })
        return
      }

      if (req.method === 'POST' && route === 'handoff/resume') {
        const payload = await readJson(req)
        const workspaceId = String(payload?.workspaceId ?? '')
        if (!nativeWorkspace(workspaceId)) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        const desk = deskById(state, workspaceId)
        const note = desk ? noteById(desk, String(payload?.noteId ?? '')) : null
        if (!note || objectKind(note) !== 'note' || !note.handoff) {
          sendJson(res, 400, { ok: false, error: '这张收工已经不在桌上了' }); return
        }
        let sessionId
        try {
          sessionId = await newDeskSession(workspaceId)
          await promptDeskSession(sessionId, `omd-resume-${sessionId}-${Date.now().toString(36)}`,
            handoffResumeText(note.id, noteTitle(note, 60)))
        } catch (error) {
          sendJson(res, 400, { ok: false, error: `没能从这张纸开始新对话：${error instanceof Error ? error.message : String(error)}` })
          return
        }
        sendJson(res, 200, { ok: true, state: publicState(), sessionId })
        return
      }

      if (req.method === 'POST' && route === 'archive/restore') {
        const payload = await readJson(req)
        const archivedWorkspaceId = String(payload?.workspaceId ?? '')
        const archived = state.archivedDesks?.[archivedWorkspaceId]
        if (!archived) {
          sendJson(res, 400, { ok: false, error: '找不到这张归档的桌子' })
          return
        }
        if (typeof archived.path !== 'string' || archived.path === '') {
          sendJson(res, 400, { ok: false, error: '这张归档桌没有保存原目录，DSH 无法重新登记工作区' })
          return
        }
        const registry = workspaceRegistry()
        if (!registry || typeof registry.create !== 'function') {
          sendJson(res, 400, { ok: false, error: 'DSH 的原生工作区服务当前不可用' })
          return
        }
        let workspace
        try {
          workspace = await registry.create(archived.path, archived.title || undefined)
        } catch (error) {
          sendJson(res, 400, {
            ok: false,
            error: `没能重新登记原目录：${error instanceof Error ? error.message : String(error)}`,
          })
          return
        }
        let restored
        try {
          restored = restoreArchivedDesk(state, archivedWorkspaceId, workspace.id)
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          return
        }
        const reattach = { count: 0, skipped: 0 }
        for (const sessionId of restored.sessionIds) {
          if (workspace.sessionIds.includes(sessionId)) continue
          try {
            await workspace.attachSession(sessionId)
            reattach.count += 1
          } catch {
            reattach.skipped += 1
          }
        }
        writeState()
        sendJson(res, 200, {
          ok: true,
          state: publicState(),
          workspaceId: workspace.id,
          reattachedSessions: reattach.count,
          skippedSessions: reattach.skipped,
        })
        return
      }

      if (req.method === 'POST' && route === 'receipt/respond') {
        let payload
        try { payload = await readJson(req) } catch (error) { sendJson(res, 400, { ok: false, error: errorMessage(error) }); return }
        const workspaceId = String(payload?.workspaceId ?? '')
        const workspace = nativeWorkspace(workspaceId)
        if (!workspace) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        const desk = deskById(state, workspaceId)
        const noteId = String(payload?.noteId ?? '')
        const note = desk ? noteById(desk, noteId) : null
        if (!note || objectKind(note) !== 'note' || noteRole(note) !== 'receipt' || !note.receipt) {
          sendJson(res, 400, { ok: false, error: '桌上找不到这张回执' }); return
        }
        const response = { action: payload?.action }
        if (typeof payload?.choiceId === 'string') response.choiceId = payload.choiceId
        if (typeof payload?.text === 'string') response.text = payload.text
        let result
        try {
          result = respondReceipt(desk, note.id, response)
        } catch (error) {
          sendJson(res, 400, { ok: false, error: errorMessage(error) }); return
        }
        writeState()
        const replyText = typeof result?.replyText === 'string' ? result.replyText : ''
        const sessionId = typeof result?.sessionId === 'string' && result.sessionId !== '' ? result.sessionId : ''
        let sent = false
        let message
        if (!sessionId) {
          message = '已记在桌上（这张回执没有关联原会话）'
        } else if (!sessionStillUsable(workspace, sessionId)) {
          message = archivedSessionSet().has(sessionId)
            ? '已记在桌上；原会话已归档，没有回复'
            : '已记在桌上；原会话已不在这个工作区，没有回复'
        } else {
          try {
            await promptDeskSession(sessionId, `omd-receipt-${note.id}-${Date.now().toString(36)}`,
              replyText || `【回执】《${noteTitle(note, 60)}》已收到你的回应。`)
            sent = true
            message = '已回复原会话'
          } catch (error) {
            message = `已记在桌上，但没能回复原会话：${errorMessage(error)}`
          }
        }
        sendJson(res, 200, { ok: true, state: publicState(), sent, message })
        return
      }

      if (req.method === 'GET' && route === 'files') {
        const workspaceId = String(url.searchParams.get('workspaceId') ?? '')
        const workspace = nativeWorkspace(workspaceId)
        if (!workspace) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        const rootPath = workspaceDirectory(workspace)
        if (rootPath === '') { sendJson(res, 400, { ok: false, error: '这个工作区没有可读取的目录' }); return }
        let rootStat
        try { rootStat = statSync(rootPath) } catch { sendJson(res, 400, { ok: false, error: '找不到这个工作区的目录' }); return }
        if (!rootStat.isDirectory()) { sendJson(res, 400, { ok: false, error: '这个工作区的路径不是一个目录' }); return }
        let files
        try {
          files = listWorkspaceFiles(rootPath)
        } catch (error) {
          sendJson(res, 400, { ok: false, error: `读取工作区目录失败：${errorMessage(error)}` }); return
        }
        sendJson(res, 200, { ok: true, files })
        return
      }

      if (req.method === 'POST' && route === 'file/add') {
        let payload
        try { payload = await readJson(req) } catch (error) { sendJson(res, 400, { ok: false, error: errorMessage(error) }); return }
        const workspaceId = String(payload?.workspaceId ?? '')
        const workspace = nativeWorkspace(workspaceId)
        if (!workspace) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        const resolved = resolveWorkspaceFile(workspace, payload?.path)
        if (resolved.error) { sendJson(res, 400, { ok: false, error: resolved.error }); return }
        const desk = ensureDesk(state, workspaceId)
        let object
        try {
          object = createFile(desk, {
            path: resolved.relPath, name: resolved.name, ext: resolved.ext,
            size: resolved.size, mtime: resolved.mtime, preview: resolved.preview,
            by: 'user',
          })
        } catch (error) {
          sendJson(res, 400, { ok: false, error: `没有放上文件卡：${errorMessage(error)}` }); return
        }
        writeState()
        sendJson(res, 200, { ok: true, state: publicState(), objectId: object.id })
        return
      }

      if (req.method === 'POST' && route === 'file/reveal') {
        let payload
        try { payload = await readJson(req) } catch (error) { sendJson(res, 400, { ok: false, error: errorMessage(error) }); return }
        const workspaceId = String(payload?.workspaceId ?? '')
        const workspace = nativeWorkspace(workspaceId)
        if (!workspace) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        const desk = deskById(state, workspaceId)
        const object = desk ? noteById(desk, String(payload?.objectId ?? '')) : null
        if (!object || objectKind(object) !== 'file') { sendJson(res, 400, { ok: false, error: '桌上找不到这张文件卡' }); return }
        const resolved = resolveWorkspaceFile(workspace, object.path)
        if (resolved.error) { sendJson(res, 400, { ok: false, error: `这个文件现在打不开：${resolved.error}` }); return }
        if (process.platform !== 'darwin') { sendJson(res, 400, { ok: false, error: '当前系统不支持在访达中显示文件' }); return }
        const mode = payload?.mode === 'open' ? 'open' : 'reveal'
        try {
          await new Promise((resolvePromise, reject) => {
            execFile('open', mode === 'open' ? [resolved.absPath] : ['-R', resolved.absPath], { timeout: 5000 }, (error) => {
              if (error) reject(error)
              else resolvePromise()
            })
          })
        } catch (error) {
          sendJson(res, 400, { ok: false, error: `没能让系统打开这个文件：${errorMessage(error)}` }); return
        }
        sendJson(res, 200, { ok: true })
        return
      }

      if (req.method === 'POST' && route === 'live/refresh') {
        let payload
        try { payload = await readJson(req) } catch (error) { sendJson(res, 400, { ok: false, error: errorMessage(error) }); return }
        const workspaceId = String(payload?.workspaceId ?? '')
        if (!nativeWorkspace(workspaceId)) { sendJson(res, 400, { ok: false, error: '这个 DSH 工作区不存在' }); return }
        const result = await refreshLive(workspaceId, String(payload?.noteId ?? ''), payload?.auto === true)
        sendJson(res, result.status, result.body)
        return
      }

      sendJson(res, 404, { ok: false, error: `no route for ${url.pathname}` })
    } catch (error) {
      try {
        sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
      } catch {}
    }
  }

  ctx.inject(['webServer'], (scoped) => {
    scoped.effect(() => {
      const remove = scoped.webServer.register({
        kind: 'prefix',
        path: ROUTE_PREFIX,
        auth: 'required',
        handler: handleRequest,
      })
      return () => {
        try { remove() } catch {}
      }
    }, 'on-my-desk: desk API')
  })

  // --------------------------------------------------------- desk context

  ctx.inject(['systemPrompt'], (scoped) => {
    scoped.effect(() => scoped.systemPrompt.section({
      name: 'on-my-desk:desk-context',
      order: 6100,
      retirement: '当前对话已不在 DSH「桌上」工作台里，桌上的便签工具不再适用。',
      text: ({ agent }) => {
        const workspace = workspaceOfSession(agent?.session?.id)
        if (!workspace) return ''
        const desk = state.desks[workspace.id]
          ?? { workspaceId: workspace.id, notes: [], refs: {}, tasks: [], memory: [] }
        const sessionId = agent?.session?.id
        const count = visibleNotes(desk).length
        const summary = desk.notes.length === 0 ? '' : objectCounts(desk)
        const lines = [
          `你正在 DSH 工作区「${workspace.title}」的桌上和用户一起工作。`,
          count === 0
            ? `画布上暂时没有纸。${summary ? `整张桌：${summary}。` : '这张桌子上还没有物件。'}`
            : `画布上摊着 ${count} 件物品；整张桌：${summary}。`,
        ]
        if (desk.notes.length > 0) {
          lines.push(
            '这张桌子此刻的物件清单（系统自动提供，不需要为了知道有什么而先调用 desk_look）：',
            ...manifestLines(desk),
            '清单里图片的“文件”是图片在本机的绝对路径；文件卡里的路径是相对工作区的真实文件（读原文用文件读取工具，图片用 read_image）；“页面”是系统自动读取并缓存的网页标题/摘要，“理解”是之前记下的内容。用户没有手动引用时，只要问题可能涉及桌上的材料，就根据这份清单自己判断哪几件相关：便签、回执、活页、剪报、对照和文档用 desk_read_note 读全文或状态；文件卡、桌区、一叠也用 desk_read_note 看路径、预览与成员构成；需要图片画面时用 read_image 读“文件”路径；需要链接正文时用 web_fetch 打开网址。不要先反问用户“桌上有哪些材料”。不同工作区的桌面互不可见（同一工作区的所有对话共享这张桌和共同记忆，见下）。',
          )
        }
        const tasks = Array.isArray(desk.tasks) ? desk.tasks : []
        const mine = tasks.filter((task) => task.sessionId === sessionId)
        const others = tasks.filter((task) => task.sessionId !== sessionId)
        if (tasks.length > 0) {
          lines.push('', `这张桌子上的真实任务（共 ${tasks.length} 个；一个对话可以负责多个，只有负责它的对话能推进它）：`)
          if (mine.length > 0) {
            for (const task of mine.slice(-5)) lines.push(`- ${taskDetail(task, desk)}`)
            if (mine.length > 5) lines.push(`（本对话还有 ${mine.length - 5} 个更早的任务，用 desk_look 看全部。）`)
          } else {
            lines.push('- 本对话目前没有负责的任务。')
          }
          if (others.length > 0) {
            for (const task of others.slice(-4)) lines.push(`- 其他对话负责（只读）：${taskOneLine(task, desk)}`)
            if (others.length > 4) lines.push(`（其他对话还有 ${others.length - 4} 个任务。）`)
          }
        }
        const deskMemory = Array.isArray(desk.memory) ? desk.memory : []
        if (deskMemory.length > 0) {
          lines.push('', `这张桌子的共同记忆（${deskMemory.length} 条；同一张桌子的所有对话共享，但每段对话的聊天历史仍各自独立）。最近的记录：`)
          const recent = [...deskMemory].sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0)).slice(0, 8)
          for (const entry of recent) lines.push(`- ${clip(entry.text, 200)}`)
          if (deskMemory.length > recent.length) lines.push(`（还有 ${deskMemory.length - recent.length} 条更早的；用 desk_memory_search 按关键词检索。）`)
        }
        lines.push(
          '这张桌分成两层：画布放用户自己的便签、真正值得留下看的成果、文档、清单、回执、活页、剪报、对照、链接、图片和文件卡，也可以有桌区、一叠这类整理用的物件；进展时间线在右上角「本桌」的「最近做成」里，交接卡在对应会话卡旁，它们都不在画布上。',
          '写什么用什么：交付一件用户看得见的新能力、结论或可用成果，优先用 desk_create_outcome 放一张成果卡（title + 一句 result + 最多 5 条 points + 可选 detail）；它会折叠显示标题、一句结果和来源。需要一点时间写的较长文稿（方案、报告、长总结）用 desk_start_note → desk_write_note → desk_finish_note，收尾后是只露标题和开头两行的文档封面。待办、验收项、下一步用 desk_create_checklist。只有一句短结论、提醒或草稿才用 desk_create_note。不要用便签写报告。',
          '纸是写给人看的：第一行当标题，简洁、直接、纯文本，不用 Markdown 标题、粗体或代码围栏，也不要写测试数量、版本号、文件路径、命令、过程日志或内心推理。所有纸默认都是摘要，用户点开才看详情。',
          '只有值得留在桌上的东西才写上桌：例行小修、内部步骤、做完就走的汇报不要留纸；同一件事只留一个主物件（成果卡或文档），不要为同一结果既写成果卡又写长便签。收工、进展、任务步骤不算主物件。',
          '用户留的便签只读：不能改、不能删，也不能假装代用户编辑；可以在旁边放一张 Agent 的纸提建议。Agent 只能改/删自己留的便签、成果卡、文档或清单。成果卡用 desk_create_outcome（带 noteId）原地更新，清单用 desk_create_checklist（带 noteId），交接用 desk_write_handoff，其余 Agent 便签/文档用 desk_update_note。',
          '链接、应用入口和图片是用户摆放的物件：你可以用 desk_look 了解它们，但不要删除或改动它们；它们由用户在桌上放上桌或拿走。',
          '理解材料：清单里的“页面”或“理解”只是已有线索。要真正看懂图片，调用 read_image（file_path 用清单里的本机路径）；要真正读懂链接，调用 web_fetch（url 用网址）。读完后用 desk_describe 把一两句可靠结论记在对应物件上，所有对话的清单都会更新。如果当前没有 read_image / web_fetch，或模型/工具报错说不能读图，就如实告诉用户没看到，绝不编造画面或网页内容。',
          '共同记忆：同一张桌子的所有对话共享一层“桌上共同记忆”，用户会在右上角「本桌」的「它记得」里读到它，用于可复用的结论、决定、发现与看懂的材料。开始需要背景的工作、或用户提到以前做过的事时，先用 desk_memory_search 检索；得到值得复用的结论就用 desk_memory_write 记成自足的一两句人话（可带短标题；不要记流水账、寒暄、测试数量、版本号、文件路径或过程日志，不要重复记）。做完的事属于进展，只记以后还用得上的结论，不要把任务完成日志或例行汇报抄进记忆。跨工作区、且用户明确要求「记住…」的事才用 desk_remember，不要和共同记忆混用。',
          '任务：任务是你自己拆解工作的内部步骤，一个对话可以负责多个。用户交办需要多步推进、可能等他拍板、或有交付物的工作时，用 desk_task_start 建任务（标题 + 3–6 个可勾选步骤）。每完成一步立刻用 desk_task_step 把它标为 done（会自动激活下一步）；需要用户决定时用 desk_task_wait 写清问题并结束本轮；要交付时先放好成果卡/文档/清单，再用 desk_task_finish 把 deliverableNoteId 指向它；确实做不下去才用 desk_task_fail 写清原因。不要在任务仍为 running 时结束本轮——要么 wait、finish 或 fail。只有带来用户看得见的新能力、完整交付或重要阶段成果的完成，才在 desk_task_finish 里传 milestone:true，同时用 milestoneLine 写一句用户能看懂的结果（不写测试数、实现细节和过程）。例行小修、小文案、只完成内部一步、无实质结果的收尾不要传。桌子会自动把值得留下的成果记进右上角「本桌」的「最近做成」时间线，不要为每条任务完成另贴一张成果便签。',
          '「收工」是之前一段对话留下的交接卡，在对应会话卡旁，不在画布上：从交接卡接着做时先读它、核对现状，不要重复已经做成的事；只有用户点了「收工」或明确让你写交接时，才用 desk_write_handoff 写新的交接卡。只写真实发生的事，不编造；像便条一样短，只留用户看得懂的结果和下一步，不写测试数量、版本号、代码细节或过程日志。',
          '新玩法纸型（按需使用，不替代上面的分工）：要用户在几个方案里拍板时用 desk_create_receipt（kind:"decision"，title + prompt + 2–4 个 options）；请用户验收时用 kind:"acceptance" 放签收条——放好后等用户在桌上点选或签收，结果会回到本会话，不要催，也不要先按某个选项继续。会自己更新的纸（每天/每周，或用户点「刷一下」）用 desk_create_live 放一张活页，之后每次刷新都用 desk_update_live(noteId, body) 把最新一版写回原纸，第一行保留标题。两版文字对照用 desk_create_compare；把工作区里的真实文件放上桌用 desk_place_file（只传工作区相对路径）；用户让你摆一摆桌面、整理或圈重点时用 desk_arrange（可建桌区、挪纸、指几张纸），只想让用户注意某几张纸时用 desk_point。新玩法纸和普通纸一样：有值得留下的内容才放，不要为每次操作都添一张纸。',
          '回答仍在对话里；只有值得留在桌上的东西才写上桌。',
          '当用户明确说「记住…」时，调用 desk_remember 把它记进长期记忆；只有用户明确要求记住的才记，不要自动记。',
        )
        const refs = (desk.refs?.[sessionId] ?? []).map((id) => noteById(desk, id)).filter(Boolean)
        if (refs.length > 0) {
          lines.push('', `用户在这次对话里明确引用了 ${refs.length} 件桌上的物品（以下是它们此刻的内容）：`)
          let refBudget = 9000
          for (const object of refs) {
            const kind = objectKind(object)
            if (kind === 'note') {
              const body = object.body.length > refBudget ? `${object.body.slice(0, Math.max(0, refBudget))}\n…（太长，已截断）` : object.body
              lines.push(`—— [${object.id}] ${paperLabel(object)}《${noteTitle(object)}》——`, body || '（空白）')
              const role = noteRole(object)
              const extraBits = []
              if (role === 'receipt') extraBits.push(receiptDetail(object, true))
              else if (role === 'live') extraBits.push(liveDetail(object, true))
              else if (role === 'clip') extraBits.push(clipDetail(object, true))
              else if (role === 'compare') extraBits.push(compareDetail(desk, object, true))
              const markBits = marksReminderText(object)
              if (markBits) extraBits.push(markBits)
              if (extraBits.length > 0) lines.push(`（${extraBits.join('；')}）`)
              refBudget = Math.max(0, refBudget - object.body.length)
            } else if (kind === 'image') {
              lines.push(
                `—— [${object.id}] 图片《${noteTitle(object)}》——`,
                `（${object.naturalW}×${object.naturalH} 的图片，本机文件：${assetFile(object)}。${object.understanding ? `已经记下的内容：${object.understanding}` : '还没有看过画面；需要时用 read_image 读取该文件，再用 desk_describe 记下内容。'}）`,
              )
            } else if (kind === 'file') {
              lines.push(
                `—— [${object.id}] 文件《${noteTitle(object)}》——`,
                `${fileDetail(object, true)}`,
                '（文件卡指向工作区里的真实文件；需要原文时用文件读取工具读它的工作区相对路径。）',
              )
            } else if (kind === 'zone') {
              const members = zoneMemberList(desk, object)
              lines.push(
                `—— [${object.id}] 桌区《${noteTitle(object)}》——`,
                `位置 (${Math.round(Number(object.x) || 0)}, ${Math.round(Number(object.y) || 0)}) · ${Math.round(Number(object.w) || 0)}×${Math.round(Number(object.h) || 0)}；里面 ${members.length} 张：${members.map((member) => `[${member.id}]${paperLabel(member)}《${noteTitle(member, 24)}》`).join('、') || '（空）'}`,
              )
            } else if (kind === 'stack') {
              const members = stackMemberNotes(desk, object)
              lines.push(
                `—— [${object.id}] 一叠《${noteTitle(object)}》——`,
                `里面 ${members.length} 张：${members.map((member) => `[${member.id}]${paperLabel(member)}《${noteTitle(member, 24)}》`).join('、') || '（空）'}`,
              )
            } else {
              const bits = [object.url]
              const metaText = linkMetaText(object, true)
              if (metaText) bits.push(`页面缓存：${metaText}`)
              if (object.understanding) bits.push(`已理解：${object.understanding}`)
              else bits.push('还没有细读；需要时用 web_fetch 读原文，再用 desk_describe 记下要点。')
              lines.push(`—— [${object.id}] ${IMAGE_LABEL[kind]}《${noteTitle(object, 40)}》——`, bits.join('\n'))
            }
          }
        }
        const memories = Array.isArray(state.memories) ? state.memories : []
        if (memories.length > 0) {
          lines.push('', '用户的长期记忆（用户明确要求记住的，跨工作区有效）：')
          for (const memory of memories.slice(-12)) lines.push(`- ${memory.text.length > 240 ? `${memory.text.slice(0, 240)}…` : memory.text}`)
          if (memories.length > 12) lines.push(`（还有 ${memories.length - 12} 条更早的没有展开。）`)
        }
        return lines.join('\n')
      },
    }), 'on-my-desk: desk prompt section')
  })
}
