/**
 * dsh-on-my-desk — Host half.
 *
 * Owns desks and the objects on them, gives a desk conversation its DSH Session,
 * exposes a small authenticated HTTP API to the Client half, and registers
 * the desk tools an Agent uses to read and write the same desk.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import {
  IMAGE_MIMES, MAX_DRAFT_APPEND, MAX_IMAGE_BYTES, MAX_MEMORY_TEXT, MAX_MEMORIES, MAX_NOTE_BODY, MAX_UNDERSTANDING, NOTE_COLORS,
  addDeskMemory, applyOp, archiveDesk, createImage, createNote, createTask, deskById, ensureDesk, estimateNoteHeight, failTask,
  finishTask, noteById, noteExcerpt, noteTitle, normalizeState, nowIso, objectKind, restoreArchivedDesk, retryTask, searchDeskMemory,
  seedState, taskById, updateTaskStep, uid, waitTask, writeHandoff,
} from './lib/store.js'

export const name = 'on-my-desk'
export const inject = ['tools']

const ROUTE_PREFIX = '/on-my-desk/api'
const BRAND_ICON_FILE = new URL('./icon.png', import.meta.url)
const MAX_HTTP_BODY = 512 * 1024
const MAX_IMAGE_JSON_BODY = Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 64 * 1024
const SCENE_WIDTH = 1120
const MIME_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }
const IMAGE_LABEL = { note: '便签', link: '链接', app: '应用入口', image: '图片' }
const KIND_ORDER = ['note', 'link', 'app', 'image']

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
  return `[收工纸] 用户在工作区「${workspaceTitle}」的桌上点了「收工」。请只依据这次对话里真实发生的事，调用 desk_write_handoff 留下一张给下一次对话看的纸：title 简短；done 写做成的事（具体结果或产出，不写过程日志）；decided 写已经定下的决定；open 写还没解决的事；next 写下一段对话坐下就能开始的第一步，要具体。没有的项目就留空数组，不要编造；如果这次对话几乎没有产出，也如实写明并给一个诚实的下一步。写完只回一句「收工纸已经放在桌上了」，不要重复整张纸。`
}

function handoffResumeText(noteId, title) {
  return `[接着做] 用户从桌上的收工纸 [${noteId}]《${title}》按下了「接着做」。请先用 desk_read_note 读这张纸，再按需核对桌上的相关材料，从其中「下一步」开始推进；已经做成的事不要重做。如果下一步需要用户拍板，直接问。只有值得留在桌上的新东西才写上桌。`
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
      const path = typeof workspace.path === 'string' ? workspace.path.slice(0, 4000) : ''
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

  /** Last thing the Agent did on a desk, shown while that conversation is still working. */
  let activity = null

  function touchActivity(deskId, text, sessionId) {
    activity = { deskId, sessionId: sessionId ?? null, text, at: nowIso() }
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

  function objectCounts(desk) {
    const counts = { note: 0, link: 0, app: 0, image: 0 }
    for (const object of desk.notes) counts[objectKind(object)] += 1
    return KIND_ORDER.filter((kind) => counts[kind] > 0).map((kind) => `${counts[kind]} ${kind === 'note' ? '张' : kind === 'image' ? '张' : '个'}${IMAGE_LABEL[kind]}`).join('、')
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
      let text
      if (kind === 'note') {
        const extra = noteExcerpt(object, 72)
        text = `- 便签 [${object.id}]《${noteTitle(object, 30)}》${objectAuthor(object)}${object.draft ? '（逐段写作中）' : ''} · ${object.body.length} 字${extra ? `：${extra}` : ''}`
      } else if (kind === 'image') {
        const bits = [`${object.naturalW}×${object.naturalH}`, `文件 ${assetFile(object)}`]
        if (object.understanding) bits.push(`理解：${clip(object.understanding, 180)}`)
        else bits.push('画面尚未看过（可 read_image）')
        text = `- 图片 [${object.id}]《${noteTitle(object, 40)}》${objectAuthor(object)} · ${bits.join(' · ')}`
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
    const count = desk.notes.length
    const lines = [`你在「${deskTitle(desk)}」这张桌子上。桌上有 ${count} 件物品${count > 0 ? `：${objectCounts(desk)}` : ''}。`, '']
    if (count === 0) {
      lines.push('桌上还没有物件。要写一张短便签用 desk_create_note；要写较长的文稿用 desk_start_note 铺开一张纸逐段写。', '')
    }
    let budget = 14000
    for (const object of desk.notes) {
      const kind = objectKind(object)
      if (kind === 'note') {
        const author = objectAuthor(object)
        const head = `[${object.id}] 便签《${noteTitle(object)}》 ${author} · ${object.body.length} 字${object.draft ? ' · 逐段写作中，尚未收尾' : ''}`
        if (!full) {
          lines.push(head)
          lines.push(`   ${noteExcerpt(object) || '（空白）'}`)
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
      description: '查看当前这张「桌上」工作台的桌子：物件（便签、链接、应用入口、图片）、任务、共同记忆概况。便签带摘要，full: true 时展开便签全文；链接带网址、页面缓存与理解；图片带文件路径、尺寸与已知内容；任务带步骤状态。只要会话属于某个 DSH 工作区就可用。',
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
      description: '读当前桌子上的一张便签的全文。noteId 来自 desk_look 或 desk_create_note 的结果。',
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
        if (objectKind(note) !== 'note') {
          if (objectKind(note) === 'image') {
            const seen = note.understanding
              ? `已经记下的内容：${note.understanding}`
              : '还没有看过画面。调用 read_image（file_path 用上面这个路径），再用 desk_describe 把看到的一两句话记到这张图上。'
            return `[${note.id}] 是一张图片《${noteTitle(note, 40)}》（${note.naturalW}×${note.naturalH}）；本机文件：${assetFile(note)}。${seen}`
          }
          const label = IMAGE_LABEL[objectKind(note)]
          const bits = [`[${note.id}] 是${label}《${noteTitle(note, 60)}》，不是便签。网址：${note.url}`]
          const metaText = linkMetaText(note, true)
          if (metaText) bits.push(`页面缓存：${metaText}`)
          if (note.understanding) bits.push(`已理解：${note.understanding}`)
          else bits.push(`需要细读时用 web_fetch 读这个网址，再用 desk_describe 记下要点。`)
          return bits.join('\n')
        }
        return `[${note.id}] 《${noteTitle(note)}》· ${note.by === 'agent' ? 'Agent 放的' : '用户放的'} · 更新于 ${note.updatedAt}\n\n${note.body || '（空白）'}`
      },
    },
    {
      name: 'desk_create_note',
      description: '在当前这张桌子上一次放好一张新便签，用户会立刻在桌上看到。适合短结论、清单或一句话草稿；需要写较长时间、篇幅较长的文稿请改用 desk_start_note + desk_write_note + desk_finish_note，让纸在桌上逐渐长出来。便签正文是纯文本，不用 Markdown 标题。',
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
        const note = createNote(desk, { body: text, color: Number.isInteger(args?.color) ? args.color : 0 }, 'agent')
        touchActivity(desk.workspaceId, `正在写《${noteTitle(note)}》`, sessionOf(exec))
        writeState()
        return `已在「${deskTitle(desk)}」上放好新便签。[${note.id}] 《${noteTitle(note)}》\n用户现在能在桌上看到它。之后要改它，用 desk_update_note（noteId: ${note.id}）。`
      },
    },
    {
      name: 'desk_start_note',
      description: '在桌上铺开一张新便签纸并进入「逐段写作」状态。当用户要你产出一篇需要一点时间写成的较长文稿（方案、报告、长清单、总结等），并且希望或适合在桌面上交付成一张纸时使用：先铺纸，再用 desk_write_note 一次写一小段，最后用 desk_finish_note 收尾。只想留一句短结论时用 desk_create_note 即可。',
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
          note = createNote(desk, { body: title, color, draft: true, draftSessionId: sessionId }, 'agent')
        } catch (error) {
          return `没有铺开新纸：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `正在写《${title || '新文稿'}》`, sessionId)
        writeState()
        return `已经在「${deskTitle(desk)}」上铺开一张${title ? `题为《${title}》的` : ''}纸。[${note.id}] 用户现在能看到这张纸。接着用 desk_write_note（noteId: ${note.id}）每次追加 1–3 段、最多 ${MAX_DRAFT_APPEND} 字；全部写完后调用 desk_finish_note（noteId: ${note.id}）。`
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
        note.h = Math.round(Math.min(620, Math.max(note.h, 130, estimateNoteHeight(note.body, note.w))))
        note.updatedAt = nowIso()
        touchActivity(desk.workspaceId, `正在写《${noteTitle(note)}》`, sessionId)
        writeState()
        return `已写下这一段（${chunk.length} 字），[${note.id}]《${noteTitle(note)}》现在共 ${note.body.length} 字。继续用 desk_write_note 往后写，写完调用 desk_finish_note。`
      },
    },
    {
      name: 'desk_finish_note',
      description: '给一张用 desk_start_note 铺开、正在逐段写作的便签收尾。收尾后它成为一张普通便签，用户可以直接编辑。',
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
        note.h = Math.round(Math.min(620, Math.max(note.h, 130, estimateNoteHeight(note.body, note.w))))
        note.updatedAt = nowIso()
        touchActivity(desk.workspaceId, `写完了《${noteTitle(note)}》`, sessionId)
        writeState()
        return `《${noteTitle(note)}》写完了，已经是一张用户可以继续编辑的便签（全文 ${note.body.length} 字）。`
      },
    },
    {
      name: 'desk_update_note',
      description: '改当前桌子上的一张便签。传 body 会替换整篇正文；传 append 会在原文后面追加（不替换）。两种只能传一种。也可以只改纸色。',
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
        note.updatedAt = nowIso()
        touchActivity(desk.workspaceId, `正在写《${noteTitle(note)}》`, sessionOf(exec))
        writeState()
        return `已更新「${deskTitle(desk)}」上的便签 [${note.id}] 《${noteTitle(note)}》（现在 ${note.body.length} 字）。`
      },
    },
    {
      name: 'desk_delete_note',
      description: '从当前这张桌子上拿走一张便签。只有确定这张便签不该留下时才用；用户会立刻在桌上看到它消失。链接、应用入口和图片由用户自己管理，不要用这个工具删除。',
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
        const [removed] = desk.notes.splice(index, 1)
        removeAsset(removed)
        for (const [sid, ids] of Object.entries(desk.refs ?? {})) {
          const next = ids.filter((id) => id !== removed.id)
          if (next.length > 0) desk.refs[sid] = next
          else delete desk.refs[sid]
        }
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
      description: '把值得跨对话复用的结论、决定、发现或交付摘要写进当前工作区桌子的共同记忆（同一工作区的所有对话都能检索）；只写自足的一两句，不写流水账和寒暄。用户明确要求跨工作区长期记住的话用 desk_remember，不要混用。',
      parameters: {
        type: 'object',
        properties: {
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
      description: '开始一个真正独立的任务。一个对话可以负责多个任务；需要多步推进、可能要等用户确认、或有成果要交付的工作，先建任务并列出 3–6 个可勾选的步骤。用户会立刻在桌上看到任务纸、在任务面板看到进度。短到一句话就答完的事不必建任务。',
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
        return `任务已经开始，用户能在桌上看到它的任务纸：\n${taskDetail(task, desk)}\n继续推进时用 desk_task_step（step 从 1 开始）；需要用户做决定用 desk_task_wait；全部完成后做好交付便签，再调用 desk_task_finish。`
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
        if (task.status === 'failed') tail = '\n任务现在是失败状态；用户会在任务面板看到「重试」。如需自行继续，先把对应步骤重新标为 active。'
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
      description: '把一个你负责的任务收尾为「完成」。summary 写清结果；若成果是一张桌上便签，先确保便签已写好，再把它的 id 填进 deliverableNoteId。完成后用户会在桌上看到带交付物的任务纸，结果也会写入这张桌子的共同记忆。',
      parameters: {
        type: 'object',
        properties: {
          taskId: { type: 'string', description: '你负责的任务 id。' },
          summary: { type: 'string', description: '一两句结果摘要，写清交付了什么/结论是什么。' },
          deliverableNoteId: { type: 'string', description: '可选：作为交付物的桌上便签 id（不能是链接、图片或应用入口）。' },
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
        touchActivity(desk.workspaceId, `完成了任务《${task.title}》`, sessionOf(exec))
        writeState()
        const deliverable = task.deliverableNoteId ? noteById(desk, task.deliverableNoteId) : null
        return `任务《${task.title}》[${task.id}] 已收尾为完成。${deliverable ? `交付物是便签 [${deliverable.id}]《${noteTitle(deliverable, 40)}》，任务纸会留在桌上。` : '没有挂交付便签；任务记录在任务面板里。'}\n结果已写入这张桌子的共同记忆，其他对话也能检索到。`
      },
    },
    {
      name: 'desk_task_fail',
      description: '当一个你负责的任务确实做不下去或被阻塞时，把它标为失败并写清具体原因；用户会在任务面板看到「重试」。只是需要用户回答/拍板时不要用这个，用 desk_task_wait。',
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
        return `任务《${task.title}》[${task.id}] 已标为失败：${task.error}\n请把失败原因如实告诉用户；用户可以在任务面板或任务纸上点「重试」，届时你会收到继续这条任务的提示。`
      },
    },
    {
      name: 'desk_write_handoff',
      description: '把这次对话收束成一张留在工作区桌上的「收工纸」，交给下一段对话接着做。只在用户点了「收工」或明确让你写交接 / 收工纸时使用。只写这次对话真实发生的事，不编造；写完后不要重复整张纸的全文。',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: '这次收工的主题，简短具体，例如「发布准备收尾」。' },
          done: {
            type: 'array', minItems: 1, maxItems: 8,
            items: { type: 'string' },
            description: '做成的事：具体结果或产出，不是过程日志。至少一项。',
          },
          decided: {
            type: 'array', maxItems: 8,
            items: { type: 'string' },
            description: '已经定下的决定，没有就留空数组。',
          },
          open: {
            type: 'array', maxItems: 8,
            items: { type: 'string' },
            description: '还没解决的事，没有就留空数组。',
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
          return `没有写成收工纸：${error instanceof Error ? error.message : String(error)}`
        }
        touchActivity(desk.workspaceId, `写好了收工纸《${noteTitle(note, 40)}》`, sessionId)
        writeState()
        return `收工纸已经放到「${deskTitle(desk)}」的桌上：[${note.id}]《${noteTitle(note, 40)}》。\n用户会看到「收工纸」小签和「接着做」按钮。回用户一句话即可，不要再把整张纸重复一遍。`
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
        let object
        try {
          object = createImage(desk, { id, name: payload?.name, mime, naturalW, naturalH }, 'user')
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
            other.error = '上一轮执行中断了，这条任务还没有继续；可以在任务面板单独重试。'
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
          sendJson(res, 400, { ok: false, error: `没能请这段对话写收工纸：${error instanceof Error ? error.message : String(error)}` })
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
          sendJson(res, 400, { ok: false, error: '这张收工纸已经不在桌上了' }); return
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
        const count = desk.notes.length
        const lines = [
          `你正在 DSH 工作区「${workspace.title}」的桌上和用户一起工作。`,
          count === 0
            ? '这张桌子上还没有物件。'
            : `桌上有 ${count} 件物品：${objectCounts(desk)}。`,
        ]
        if (count > 0) {
          lines.push(
            '这张桌子此刻的物件清单（系统自动提供，不需要为了知道有什么而先调用 desk_look）：',
            ...manifestLines(desk),
            '清单里“文件”是图片在本机的绝对路径，“页面”是系统自动读取并缓存的网页标题/摘要，“理解”是之前记下的内容。用户没有手动引用时，只要问题可能涉及桌上的材料，就根据这份清单自己判断哪几件相关：便签用 desk_read_note 读全文；需要图片画面时用 read_image 读“文件”路径；需要链接正文时用 web_fetch 打开网址。不要先反问用户“桌上有哪些材料”。不同工作区的桌面互不可见（同一工作区的所有对话共享这张桌和共同记忆，见下）。',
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
          '写一张短便签（结论、清单、一句话草稿）用 desk_create_note 一次放好。写需要一点时间、篇幅较长的文稿（方案、报告、长清单、总结）时，先用 desk_start_note 铺开一张白纸，再用 desk_write_note 一次追加 1–3 段（每段不超过 800 字），让它在桌上逐渐长出来，全部写完调用 desk_finish_note；不要在写完前用 desk_update_note 整篇覆盖。改已收尾的便签用 desk_update_note。',
          '便签是写给人看的纸条：第一行当标题，正文简洁、直接，纯文本，不用 Markdown 语法（不要 #、**、代码围栏），也不要写过程日志或内心推理。',
          '链接、应用入口和图片是用户摆放的物件：你可以用 desk_look 了解它们，但不要删除或改动它们；它们由用户在桌上放上桌或拿走。',
          '理解材料：清单里的“页面”或“理解”只是已有线索。要真正看懂图片，调用 read_image（file_path 用清单里的本机路径）；要真正读懂链接，调用 web_fetch（url 用网址）。读完后用 desk_describe 把一两句可靠结论记在对应物件上，所有对话的清单都会更新。如果当前没有 read_image / web_fetch，或模型/工具报错说不能读图，就如实告诉用户没看到，绝不编造画面或网页内容。',
          '共同记忆：同一张桌子的所有对话共享一层“桌上共同记忆”，用于可复用的结论、决定、发现和交付摘要。开始需要背景的工作、或用户提到以前做过的事时，先用 desk_memory_search 检索；得到值得复用的结论就用 desk_memory_write 记成自足的一两句（不要记流水账或寒暄，不要重复记）。跨工作区、且用户明确要求「记住…」的事才用 desk_remember，不要和共同记忆混用。',
          '任务：任务是真正独立的物件，一个对话可以负责多个。用户交办需要多步推进、可能等他拍板、或有交付物的工作时，用 desk_task_start 建任务（标题 + 3–6 个可勾选步骤）。每完成一步立刻用 desk_task_step 把它标为 done（会自动激活下一步）；需要用户决定时用 desk_task_wait 写清问题并结束本轮；要交付时先把成果写在桌上便签里，再用 desk_task_finish 并把 deliverableNoteId 指向那张便签；确实做不下去才用 desk_task_fail 写清原因。不要在任务仍为 running 时结束本轮——要么 wait、finish 或 fail。任务失败或中断后，用户会点「重试」，届时你会收到继续提示。',
          '桌上的「收工纸」是之前一段对话留下的交接：从收工纸接着做时先读它、核对现状，不要重复已经做成的事；只有用户点了「收工」或明确让你写交接时，才用 desk_write_handoff 写新的收工纸。收工纸里只写真实发生的事，不编造。',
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
              lines.push(`—— [${object.id}] 便签《${noteTitle(object)}》——`, body || '（空白）')
              refBudget = Math.max(0, refBudget - object.body.length)
            } else if (kind === 'image') {
              lines.push(
                `—— [${object.id}] 图片《${noteTitle(object)}》——`,
                `（${object.naturalW}×${object.naturalH} 的图片，本机文件：${assetFile(object)}。${object.understanding ? `已经记下的内容：${object.understanding}` : '还没有看过画面；需要时用 read_image 读取该文件，再用 desk_describe 记下内容。'}）`,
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
