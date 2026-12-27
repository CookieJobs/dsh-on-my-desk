/**
 * dsh-on-my-desk — workspace desk state.
 *
 * Pure, dependency-free data logic shared by the Host plugin and its tests.
 * A DSH workspace is the only desk identity. Native workspaces own their id,
 * title, path and Session ledger; this store owns only what is laid out on
 * each workspace's desk, keyed by that stable WorkspaceId.
 */
import { randomBytes } from 'node:crypto'

export const STATE_VERSION = 5
export const SCENE_WIDTH = 1120
export const SCENE_HEIGHT = 760
// Objects may live anywhere on the pannable canvas. This is a safety bound for
// stored coordinates, not the visible canvas size (which is now only a viewport).
export const SCENE_LIMIT = 100000
export const NOTE_COLORS = 5
export const MAX_NOTE_BODY = 40000
export const MAX_MEMORY_TEXT = 1200
export const MAX_REFS_PER_SESSION = 16
export const MAX_MEMORIES = 200
export const OBJECT_KINDS = ['note', 'link', 'app', 'image', 'file', 'zone', 'stack']
// The curated built-in icon pack shown in the desk's top bar. Its glyphs live
// in the client; the store keeps the id whitelist and the serialized shape.
// DSH owns workspace names and sessions; an icon is a local desk preference.
export const WORKSPACE_ICON_IDS = Object.freeze([
  'folder', 'code', 'terminal', 'pen', 'palette', 'book', 'flask', 'chart',
  'briefcase', 'house', 'rocket', 'globe', 'camera', 'music', 'sparkles',
])
export const WORKSPACE_TONE_IDS = Object.freeze([
  'blue', 'teal', 'green', 'amber', 'coral', 'rose', 'violet', 'slate',
])
// The first picker stored these ids as system emoji. Keep them as aliases and
// normalize them to the canonical emoji:<char> form so saved choices survive.
export const LEGACY_WORKSPACE_ICON_EMOJI = Object.freeze({
  sprout: '🌱', book: '📖', code: '💻', palette: '🎨', compass: '🧭', flask: '🧪', rocket: '🚀',
  coffee: '☕️', home: '🏠', music: '🎵', terminal: '⌨️', spark: '✨', moon: '🌙', globe: '🌍',
})
export const MAX_WORKSPACE_EMOJI_LENGTH = 32

/** One system-rendered emoji: one grapheme cluster, no whitespace or control characters. */
export function isWorkspaceEmoji(value) {
  if (typeof value !== 'string' || value === '' || value.length > MAX_WORKSPACE_EMOJI_LENGTH) return false
  if (/[\u0000-\u001f\u007f\s]/u.test(value)) return false
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      if (Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(value)).length !== 1) return false
    }
  } catch {}
  if (/^[0-9#*]\uFE0F?\u20E3$/u.test(value)) return true
  return /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Regional_Indicator}]/u.test(value)
}

/** Canonical stored icon: glyph:<built-in id>, emoji:<char>, or null for default. */
export function normalizeWorkspaceIcon(value) {
  if (typeof value !== 'string' || value === '') return null
  if (Object.prototype.hasOwnProperty.call(LEGACY_WORKSPACE_ICON_EMOJI, value)) {
    return `emoji:${LEGACY_WORKSPACE_ICON_EMOJI[value]}`
  }
  if (value.startsWith('emoji:')) {
    return isWorkspaceEmoji(value.slice(6)) ? value : null
  }
  if (value.startsWith('glyph:')) {
    return WORKSPACE_ICON_IDS.includes(value.slice(6)) ? value : null
  }
  return null
}

export function normalizeWorkspaceTone(value) {
  return typeof value === 'string' && WORKSPACE_TONE_IDS.includes(value) ? value : null
}

/** The icon fields to carry on a desk, with legacy ids and tones normalized. */
export function workspaceIconFields(source) {
  const icon = normalizeWorkspaceIcon(source?.icon)
  if (!icon) return {}
  if (!icon.startsWith('glyph:')) return { icon }
  const iconColor = normalizeWorkspaceTone(source?.iconColor)
  return iconColor ? { icon, iconColor } : { icon }
}

export const IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export const MAX_OBJECTS_PER_DESK = 200
export const MAX_LINK_URL = 2000
export const MAX_DRAFT_APPEND = 800
export const LINK_DEFAULT_HEIGHT = 112
export const MAX_HANDOFF_ITEMS = 3
export const MAX_HANDOFF_ITEM = 56
export const MAX_HANDOFF_NEXT = 120
export const MAX_PROGRESS_ENTRIES = 8
export const MAX_PROGRESS_SUMMARY = 180
export const MAX_PROGRESS_LINE = 72
export const NOTE_AUTO_MIN_WIDTH = 286
export const NOTE_AUTO_MAX_WIDTH = 520
export const NOTE_ROLES = ['note', 'outcome', 'doc', 'checklist', 'receipt', 'live', 'clip', 'compare']
export const MAX_OUTCOME_TITLE = 80
export const MAX_OUTCOME_RESULT = 140
export const MAX_OUTCOME_POINTS = 5
export const MAX_OUTCOME_POINT = 90
export const MAX_OUTCOME_DETAIL = 6000
export const MAX_CHECKLIST_ITEMS = 12
export const MAX_CHECKLIST_ITEM = 120
export const OUTCOME_WIDTH = 380
export const DOC_WIDTH = 420
export const CHECKLIST_WIDTH = 360
export const AGENT_NOTE_WIDTH = 340
export const PAPER_LAYOUT_VERSION = 2

// ---- Play papers: receipts, live pages, clippings, before/after comparisons,
// stacks, zones and file cards. They all reuse the desk's notes array.
export const STAMP_IDS = ['agreed', 'accepted', 'void']
export const CORNER_IDS = ['focus', 'later']
export const LIVE_CADENCES = ['manual', 'daily', 'weekly']
export const RECEIPT_KINDS = ['decision', 'acceptance']
export const RECEIPT_STATUSES = ['open', 'chosen', 'accepted', 'rework']
export const MAX_RECEIPT_TITLE = 80
export const MAX_RECEIPT_PROMPT = 400
export const MAX_RECEIPT_OPTIONS = 4
export const MAX_RECEIPT_OPTION = 60
export const MAX_RECEIPT_RESPONSE = 600
export const MAX_LIVE_PROMPT = 1200
export const MAX_LIVE_BODY = 20000
export const MAX_LIVE_HISTORY = 5
export const MAX_CLIP_QUOTE = 1200
export const MAX_CLIP_SOURCE = 120
export const MAX_COMPARE_SIDE = 4000
export const MAX_COMPARE_LABEL = 40
export const MAX_COMPARE_TITLE = 80
// The dedicated table suggests 40, but update-note allows titles up to 80 for
// zones and the client's title editor accepts 80: keep one consistent cap.
export const MAX_ZONE_TITLE = 80
export const MAX_ZONE_COLOR = 3
export const MAX_STACK_TITLE = 60
export const MAX_STACK_MEMBERS = 12
export const MAX_FILE_PATH = 1000
export const MAX_FILE_NAME = 160
export const MAX_FILE_PREVIEW = 800
export const MAX_REMINDER_TEXT = 120
export const RECEIPT_WIDTH = 400
export const LIVE_WIDTH = 400
export const CLIP_WIDTH = 340
export const COMPARE_TEXT_WIDTH = 560
export const COMPARE_IMAGE_WIDTH = 600
const MAX_RECEIPT_BODY = MAX_RECEIPT_TITLE + MAX_RECEIPT_PROMPT + 8
const MAX_COMPARE_BODY = MAX_COMPARE_SIDE * 2 + 600
const DEFAULT_LIVE_TIME = '09:00'
const DEFAULT_LIVE_WEEKDAY = 1
const LIVE_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

// Real Task objects (one conversation can own several) live on the desk.
export const TASK_STATUSES = ['running', 'waiting', 'done', 'failed']
export const TASK_STEP_STATUSES = ['pending', 'active', 'done', 'failed', 'skipped']
export const MAX_TASKS_PER_DESK = 80
export const MAX_TASK_TITLE = 100
export const MAX_TASK_BRIEF = 2000
export const MAX_TASK_STEPS = 24
export const MAX_TASK_STEP_TITLE = 140
export const MAX_TASK_NOTE = 600
export const MAX_TASK_QUESTION = 800
export const MAX_TASK_SUMMARY = 2000
export const MAX_TASK_ERROR = 1000
export const TASK_PAPER_WIDTH = 292

// A searchable memory shared by every conversation on one desk.
export const MAX_DESK_MEMORY = 240
export const MAX_MEMORY_ENTRY_TEXT = 1600
export const MAX_MEMORY_TITLE = 80
export const MAX_MEMORY_SUMMARY = 420
export const MAX_MEMORY_TAGS = 8
export const MAX_MEMORY_TAG_LENGTH = 24

// What the Agent learned about a picture or link, cached on the object.
export const MAX_UNDERSTANDING = 1200
export const MAX_LINK_META_TITLE = 180
export const MAX_LINK_META_DESCRIPTION = 500
export const MAX_LINK_META_EXCERPT = 600
const GAP = 18

export const nowIso = () => new Date().toISOString()
export const uid = (prefix) => `${prefix}-${randomBytes(4).toString('hex')}`
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

function cleanSessionIds(value) {
  return Array.isArray(value)
    ? [...new Set(value.filter((id) => typeof id === 'string' && id !== ''))]
    : []
}

/** The plugin-owned half of one workspace: everything laid on its desk. */
export function newDesk(workspaceId = '') {
  return { workspaceId, notes: [], refs: {}, tasks: [], memory: [], layoutVersion: PAPER_LAYOUT_VERSION }
}

/** Start with no plugin desks. DSH's native workspace list is the only tab source. */
export function seedState() {
  return {
    version: STATE_VERSION,
    activeWorkspaceId: null,
    desks: {},
    archivedDesks: {},
    workspaceMeta: {},
    memories: [],
  }
}

function normalizeDesk(source, workspaceId = '') {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return null
  const notes = []
  for (const n of Array.isArray(source.notes) ? source.notes : []) {
    if (!n || typeof n !== 'object' || typeof n.id !== 'string' || n.id === '') continue
    const kind = OBJECT_KINDS.includes(n.kind) ? n.kind : 'note'
    const defaultW = kind === 'image' ? 264 : kind === 'note' ? 286 : kind === 'file' ? 300 : kind === 'zone' ? 560 : kind === 'stack' ? 300 : 292
    const defaultH = kind === 'image' ? 238 : kind === 'note' ? 210 : kind === 'file' ? 150 : kind === 'zone' ? 380 : kind === 'stack' ? 150 : LINK_DEFAULT_HEIGHT
    const common = {
      id: n.id,
      kind,
      x: Number.isFinite(n.x) ? n.x : 60,
      y: Number.isFinite(n.y) ? n.y : 96,
      w: Number.isFinite(n.w) ? n.w : defaultW,
      h: Number.isFinite(n.h) ? n.h : defaultH,
      by: n.by === 'agent' ? 'agent' : 'user',
      createdAt: typeof n.createdAt === 'string' ? n.createdAt : nowIso(),
      updatedAt: typeof n.updatedAt === 'string' ? n.updatedAt : nowIso(),
    }
    const understanding = kind !== 'note' && typeof n.understanding === 'string' && n.understanding.trim() !== ''
      ? {
          understanding: n.understanding.trim().slice(0, MAX_UNDERSTANDING),
          understoodAt: typeof n.understoodAt === 'string' ? n.understoodAt : nowIso(),
        }
      : {}
    if (kind === 'link' || kind === 'app') {
      const url = tryLinkUrl(n.url)
      if (!url) continue
      const linkMeta = cleanLinkMeta(n.linkMeta)
      notes.push({
        ...common,
        ...understanding,
        title: typeof n.title === 'string' && n.title.trim() !== '' ? n.title.trim().slice(0, 80) : linkHost(url),
        url,
        ...(linkMeta ? { linkMeta } : {}),
      })
    } else if (kind === 'image') {
      if (!IMAGE_MIMES.includes(n.mime)) continue
      const naturalW = Math.round(Number(n.naturalW))
      const naturalH = Math.round(Number(n.naturalH))
      if (!Number.isFinite(naturalW) || !Number.isFinite(naturalH) || naturalW < 1 || naturalH < 1) continue
      notes.push({
        ...common,
        ...understanding,
        name: typeof n.name === 'string' && n.name.trim() !== '' ? n.name.trim().slice(0, 120) : '图片',
        mime: n.mime,
        naturalW: clamp(naturalW, 1, 20000),
        naturalH: clamp(naturalH, 1, 20000),
      })
    } else if (kind === 'file') {
      const path = normalizeFilePath(n.path)
      if (!path) continue
      const name = cleanFileName(n.name) || cleanFileName(path.slice(path.lastIndexOf('/') + 1)) || '文件'
      notes.push(shapeObject({
        ...common,
        path,
        name,
        ext: cleanFileExt(n.ext, name),
        size: Number.isFinite(Number(n.size)) ? Math.max(0, Math.round(Number(n.size))) : 0,
        mtime: typeof n.mtime === 'string' && n.mtime !== '' ? n.mtime : common.createdAt,
        preview: typeof n.preview === 'string' ? n.preview.replace(/\r\n/g, '\n').slice(0, MAX_FILE_PREVIEW) : '',
      }))
    } else if (kind === 'zone') {
      notes.push(shapeObject({
        ...common,
        title: cleanLine(n.title, MAX_ZONE_TITLE) || '新桌区',
        color: Number.isInteger(n.color) ? clamp(n.color, 0, MAX_ZONE_COLOR) : 0,
      }))
    } else if (kind === 'stack') {
      const stackColor = Number.isInteger(n.color) && n.color >= 0 && n.color < NOTE_COLORS ? n.color : undefined
      notes.push(shapeObject({
        ...common,
        title: cleanLine(n.title, MAX_STACK_TITLE) || '一叠',
        noteIds: cleanSessionIds(n.noteIds),
        ...(stackColor !== undefined ? { color: stackColor } : {}),
      }))
    } else {
      const body = typeof n.body === 'string' ? n.body.slice(0, MAX_NOTE_BODY) : ''
      const roleHint = NOTE_ROLES.includes(n.role) ? n.role : ''
      const note = {
        ...common,
        body,
        color: Number.isInteger(n.color) ? clamp(n.color, 0, NOTE_COLORS - 1) : 0,
      }
      if (roleHint) note.role = roleHint
      const origin = normalizeOrigin(n.origin)
      if (origin) note.origin = origin
      if (typeof n.folded === 'boolean') note.folded = n.folded
      if (typeof n.archivedAt === 'string' && n.archivedAt !== '') note.archivedAt = n.archivedAt
      if (n.outcome && typeof n.outcome === 'object') note.outcome = normalizeOutcome(n.outcome, body)
      if (n.checklist && typeof n.checklist === 'object') note.checklist = normalizeChecklist(n.checklist, body)
      if (n.receipt && typeof n.receipt === 'object' && roleHint === 'receipt') note.receipt = normalizeReceipt(n.receipt, body, note.createdAt)
      if (n.live && typeof n.live === 'object' && roleHint === 'live') note.live = normalizeLive(n.live, note.updatedAt)
      if (n.clip && typeof n.clip === 'object' && roleHint === 'clip') note.clip = normalizeClip(n.clip)
      if (n.compare && typeof n.compare === 'object' && roleHint === 'compare') note.compare = normalizeCompare(n.compare)
      const marks = normalizeMarks(n.marks)
      if (marks) note.marks = marks
      const reminder = normalizeReminder(n.reminder)
      if (reminder) note.reminder = reminder
      if (n.scratch === true && note.by === 'user') note.scratch = true
      if (n.draft === true) {
        note.draft = true
        note.draftSessionId = typeof n.draftSessionId === 'string' ? n.draftSessionId : null
      }
      const handoff = normalizeHandoff(n.handoff, body)
      if (handoff) note.handoff = handoff
      const progress = normalizeProgress(n.progress)
      if (progress) note.progress = progress
      note.autoSize = n.autoSize !== false
      notes.push(note)
    }
  }
  // Stack membership is rebuilt before refs/tasks are read so a dropped empty
  // stack can never linger in a session's references.
  normalizeStacks(notes)
  const noteIds = new Set(notes.map((n) => n.id))
  const refs = {}
  if (source.refs && typeof source.refs === 'object' && !Array.isArray(source.refs)) {
    for (const [sessionId, wanted] of Object.entries(source.refs)) {
      if (sessionId === '' || !Array.isArray(wanted)) continue
      const clean = [...new Set(wanted.filter((id) => typeof id === 'string' && noteIds.has(id)))].slice(0, MAX_REFS_PER_SESSION)
      if (clean.length > 0) refs[sessionId] = clean
    }
  }
  const tasks = []
  const seenTaskIds = new Set()
  for (const rawTask of Array.isArray(source.tasks) ? source.tasks : []) {
    if (tasks.length >= MAX_TASKS_PER_DESK) break
    const task = normalizeTask(rawTask, notes, tasks)
    if (!task || seenTaskIds.has(task.id)) continue
    seenTaskIds.add(task.id)
    tasks.push(task)
  }
  // ---- Paper roles, provenance and the one-time workbench reflow ----------
  // Old deliverables were free-form notes. Keep their body, lift the first
  // line after the title into a glanceable result, and show them as outcome
  // cards from now on. Old handoffs and the progress paper stay in state (so
  // read/resume/search keep working) but leave the canvas for their own layer.
  const deliverableTasks = new Map()
  for (const task of tasks) {
    if (task.deliverableNoteId && !deliverableTasks.has(task.deliverableNoteId)) {
      deliverableTasks.set(task.deliverableNoteId, task)
    }
  }
  for (const note of notes) {
    if (objectKind(note) !== 'note') continue
    if (note.handoff) {
      // Keep old handoff prose readable under the shorter, current wording.
      note.body = note.body
        .replace(/^收工纸 · /, '收工 · ')
        .replace(/\n做成的事\n/g, '\n完成\n')
        .replace(/\n定下的事\n/g, '\n决定\n')
        .replace(/\n还没完\n/g, '\n未完成\n')
      note.by = 'agent'
      if (!note.origin?.sessionId) note.origin = { ...(note.origin ?? {}), sessionId: note.handoff.sessionId }
      continue
    }
    if (note.progress) {
      note.by = 'agent'
      if (note.progress.version !== 2) {
        const entries = note.progress.entries.map((entry) => {
          if (entry.line) return entry
          const task = tasks.find((item) => item.id === entry.taskId)
          const deliverable = task?.deliverableNoteId ? noteById({ notes }, task.deliverableNoteId) : null
          const line = deliverable && objectKind(deliverable) === 'note' ? noteTitle(deliverable, MAX_PROGRESS_LINE) : ''
          return line ? { ...entry, line } : entry
        })
        note.progress = { ...note.progress, entries, version: 2 }
        note.body = progressBody(entries)
      }
      continue
    }
    const task = deliverableTasks.get(note.id)
    let role = NOTE_ROLES.includes(note.role) ? note.role : ''
    if (!role) {
      if (task) role = 'outcome'
      else if (note.draft === true) role = 'doc'
      else role = 'note'
    }
    note.role = role
    if (!note.origin && task) {
      note.origin = { ...(task.sessionId ? { sessionId: task.sessionId } : {}), taskId: task.id }
    }
    if (role === 'outcome' && !note.outcome) note.outcome = outcomePartsFromBody(note.body)
    if (role === 'checklist' && !note.checklist) note.checklist = normalizeChecklist(null, note.body)
    const playPaper = role === 'receipt' || role === 'live' || role === 'clip' || role === 'compare'
    if (role === 'receipt') {
      if (!note.receipt) note.receipt = normalizeReceipt(null, note.body, note.createdAt)
      note.body = note.body.slice(0, MAX_RECEIPT_BODY)
    } else if (role === 'live') {
      if (!note.live) note.live = normalizeLive(null, note.updatedAt)
      note.body = note.body.slice(0, MAX_LIVE_BODY)
    } else if (role === 'clip') {
      if (!note.clip) note.clip = normalizeClip(null)
      note.body = note.body.slice(0, MAX_CLIP_QUOTE)
    } else if (role === 'compare') {
      if (!note.compare) note.compare = normalizeCompare(null)
      note.body = note.body.slice(0, MAX_COMPARE_BODY)
    }
    if (playPaper) {
      // Receipts, live pages, clippings and comparisons are never folded, and
      // scratch marks only ever live on the user's plain sticky note.
      delete note.folded
      delete note.scratch
    } else if (role === 'outcome' || role === 'doc' || role === 'checklist') {
      if (typeof note.folded !== 'boolean') note.folded = !(role === 'doc' && note.draft === true)
    } else if (note.by === 'agent' && typeof note.folded !== 'boolean') {
      note.folded = true
    }
    if (note.scratch === true && (note.by !== 'user' || role !== 'note')) delete note.scratch
    if (note.by === 'agent' && note.autoSize !== false) fitNoteSize(note)
  }
  let layoutVersion = source.layoutVersion === PAPER_LAYOUT_VERSION ? PAPER_LAYOUT_VERSION : 0
  if (layoutVersion !== PAPER_LAYOUT_VERSION) {
    // The one-time shelf reflow is for legacy plain-paper desks. A desk that
    // already holds play objects (for instance an archive restored without the
    // marker) keeps the positions its owner gave it.
    if (!notes.some(isPlayObject)) reflowDesk(notes)
    layoutVersion = PAPER_LAYOUT_VERSION
  }
  return {
    workspaceId, notes, refs, tasks, memory: normalizeDeskMemory(source.memory),
    ...workspaceIconFields(source),
    ...(source.progressSeeded === true ? { progressSeeded: true } : {}),
    ...(source.autoWidthSeeded === true ? { autoWidthSeeded: true } : {}),
    layoutVersion,
  }
}

/**
 * Validate stored data and fill defaults. The schema intentionally changes at
 * v5: prototype desks were keyed by ids of their own and are not migrated.
 * Returns null when the data is not usable so the Host can keep it aside.
 */
export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== STATE_VERSION
    || !raw.desks || typeof raw.desks !== 'object' || Array.isArray(raw.desks)) return null
  const desks = {}
  for (const [workspaceId, source] of Object.entries(raw.desks)) {
    if (workspaceId === '') return null
    const desk = normalizeDesk(source, workspaceId)
    if (!desk) return null
    desks[workspaceId] = desk
  }
  const archivedDesks = {}
  if (raw.archivedDesks && typeof raw.archivedDesks === 'object' && !Array.isArray(raw.archivedDesks)) {
    for (const [workspaceId, source] of Object.entries(raw.archivedDesks)) {
      if (workspaceId === '') continue
      const desk = normalizeDesk(source, workspaceId)
      if (!desk) continue
      archivedDesks[workspaceId] = {
        ...desk,
        archivedAt: typeof source.archivedAt === 'string' ? source.archivedAt : nowIso(),
        title: typeof source.title === 'string' ? source.title.slice(0, 240) : '',
        path: typeof source.path === 'string' ? source.path.slice(0, 4000) : '',
        sessionIds: cleanSessionIds(source.sessionIds),
      }
    }
  }
  const workspaceMeta = {}
  if (raw.workspaceMeta && typeof raw.workspaceMeta === 'object' && !Array.isArray(raw.workspaceMeta)) {
    for (const [workspaceId, source] of Object.entries(raw.workspaceMeta)) {
      if (workspaceId === '' || !source || typeof source !== 'object') continue
      const title = typeof source.title === 'string' ? source.title.slice(0, 240) : ''
      const path = typeof source.path === 'string' ? source.path.slice(0, 4000) : ''
      const sessionIds = cleanSessionIds(source.sessionIds)
      if (title !== '' || path !== '' || sessionIds.length > 0) workspaceMeta[workspaceId] = { title, path, sessionIds }
    }
  }
  const memories = []
  const seenMemory = new Set()
  for (const source of Array.isArray(raw.memories) ? raw.memories : []) {
    if (!source || typeof source !== 'object' || typeof source.text !== 'string') continue
    const text = source.text.trim()
    if (text === '') continue
    let id = typeof source.id === 'string' && source.id !== '' ? source.id : uid('m')
    while (seenMemory.has(id)) id = uid('m')
    seenMemory.add(id)
    memories.push({
      id,
      text: text.slice(0, MAX_MEMORY_TEXT),
      createdAt: typeof source.createdAt === 'string' ? source.createdAt : nowIso(),
    })
    if (memories.length >= MAX_MEMORIES) break
  }
  const activeWorkspaceId = typeof raw.activeWorkspaceId === 'string' && raw.activeWorkspaceId !== ''
    ? raw.activeWorkspaceId
    : null
  return { version: STATE_VERSION, activeWorkspaceId, desks, archivedDesks, workspaceMeta, memories }
}

// ------------------------------------------------------------ text helpers

function cleanLine(value, max) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max).trim() : ''
}

function cleanBlock(value, max) {
  return typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim().slice(0, max).trim() : ''
}

function normalizeOrigin(raw) {
  if (!raw || typeof raw !== 'object') return null
  const sessionId = typeof raw.sessionId === 'string' && raw.sessionId.trim() !== ''
    ? raw.sessionId.trim().slice(0, 160) : ''
  const taskId = typeof raw.taskId === 'string' && raw.taskId.trim() !== ''
    ? raw.taskId.trim().slice(0, 120) : ''
  if (!sessionId && !taskId) return null
  return { ...(sessionId ? { sessionId } : {}), ...(taskId ? { taskId } : {}) }
}

function cleanHandoffItems(value, limit, maxLength = MAX_HANDOFF_ITEM) {
  const out = []
  for (const item of Array.isArray(value) ? value : []) {
    if (out.length >= limit) break
    const text = cleanLine(item, maxLength)
    if (text !== '') out.push(text)
  }
  return out
}

/** Recover the four short sections from an older handoff paper's prose. */
export function parseHandoffBody(body) {
  const lines = String(body ?? '').replace(/\r\n/g, '\n').split('\n')
  const first = lines.findIndex((line) => line.trim() !== '')
  let title = ''
  if (first >= 0) {
    title = lines[first].trim().replace(/^收工(?:纸)?\s*[·•\-–—:：]?\s*/, '').trim().slice(0, 60)
  }
  const out = { done: [], decided: [], open: [], next: [] }
  let section = ''
  for (const raw of lines.slice(first + 1)) {
    const line = raw.trim()
    if (line === '') continue
    const heading = line.replace(/[:：]\s*$/, '')
    if (heading === '完成' || heading === '做成的事') { section = 'done'; continue }
    if (heading === '决定' || heading === '定下的事') { section = 'decided'; continue }
    if (heading === '未完成' || heading === '还没完' || heading === '没做完') { section = 'open'; continue }
    if (heading === '下一步') { section = 'next'; continue }
    if (section === 'next') out.next.push(line)
    else if (section !== '') {
      const item = line.replace(/^[·•\-*]\s*/, '').trim()
      if (item !== '') out[section].push(item)
    }
  }
  return {
    title,
    done: out.done,
    decided: out.decided,
    open: out.open,
    next: out.next.join(' ').trim(),
  }
}

function normalizeHandoff(raw, body = '') {
  if (!raw || typeof raw !== 'object' || typeof raw.sessionId !== 'string' || raw.sessionId === '') return null
  const parsed = parseHandoffBody(body)
  const structured = raw.formatVersion === 3
  const done = cleanHandoffItems(structured && Array.isArray(raw.done) ? raw.done : parsed.done, MAX_HANDOFF_ITEMS)
  const decided = cleanHandoffItems(structured && Array.isArray(raw.decided) ? raw.decided : parsed.decided, 2)
  const open = cleanHandoffItems(structured && Array.isArray(raw.open) ? raw.open : parsed.open, 2)
  const next = structured && typeof raw.next === 'string'
    ? cleanLine(raw.next, MAX_HANDOFF_NEXT)
    : cleanLine(parsed.next, MAX_HANDOFF_NEXT)
  const title = (structured ? cleanLine(raw.title, 60) : '') || cleanLine(parsed.title, 60)
  return {
    sessionId: raw.sessionId,
    generatedAt: typeof raw.generatedAt === 'string' ? raw.generatedAt : nowIso(),
    formatVersion: 3,
    ...(title ? { title } : {}),
    done,
    decided,
    open,
    next,
  }
}

function noteTitleFromBody(body) {
  const line = String(body ?? '').split('\n').map((s) => s.trim()).find((s) => s !== '')
  return line || ''
}

function outcomePartsFromBody(body) {
  const lines = String(body ?? '').replace(/\r\n/g, '\n').split('\n')
  const titleIndex = lines.findIndex((line) => line.trim() !== '')
  const rest = lines.slice(titleIndex + 1).map((line) => line.trim()).filter((line) => line !== '')
  let result = rest.length > 0 ? rest[0].replace(/^[·•\-*]\s*/, '').trim() : ''
  // Prefer the first complete sentence: a one-line result should read as a
  // sentence, not stop halfway through a clause.
  const sentence = result.match(/^(.{4,}?[。！？；])/)
  if (sentence && sentence[1].length <= MAX_OUTCOME_RESULT) result = sentence[1]
  if (result.length > MAX_OUTCOME_RESULT) {
    const cut = result.slice(0, MAX_OUTCOME_RESULT)
    const stop = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('；'), cut.lastIndexOf('！'), cut.lastIndexOf('，'), cut.lastIndexOf('. '))
    result = (stop > MAX_OUTCOME_RESULT * 0.35 ? `${cut.slice(0, stop).trim()}…` : `${cut.trim()}…`).replace(/…+$/, '…')
  }
  return { result, points: [] }
}

function normalizeOutcome(raw, body = '') {
  const fallback = outcomePartsFromBody(body)
  if (!raw || typeof raw !== 'object') return fallback
  const result = cleanLine(raw.result, MAX_OUTCOME_RESULT) || fallback.result
  const points = []
  for (const item of Array.isArray(raw.points) ? raw.points : []) {
    if (points.length >= MAX_OUTCOME_POINTS) break
    const text = cleanLine(item, MAX_OUTCOME_POINT)
    if (text !== '') points.push(text)
  }
  const detail = cleanBlock(raw.detail, MAX_OUTCOME_DETAIL)
  return { result, points, ...(Object.prototype.hasOwnProperty.call(raw, 'detail') ? { detail } : {}) }
}

function normalizeChecklist(raw, body = '') {
  let title = raw && typeof raw.title === 'string' ? cleanLine(raw.title, MAX_OUTCOME_TITLE) : ''
  const items = []
  if (raw && Array.isArray(raw.items)) {
    for (const item of raw.items) {
      if (items.length >= MAX_CHECKLIST_ITEMS) break
      const text = cleanLine(typeof item === 'string' ? item : item?.text, MAX_CHECKLIST_ITEM)
      if (text !== '') items.push({ text, done: Boolean(item && typeof item === 'object' && item.done === true) })
    }
  } else {
    const lines = String(body ?? '').replace(/\r\n/g, '\n').split('\n')
    for (const rawLine of lines.slice(1)) {
      if (items.length >= MAX_CHECKLIST_ITEMS) break
      const line = rawLine.trim()
      if (!/^[☐☑✓✔]/.test(line)) continue
      const text = cleanLine(line.replace(/^[☐☑✓✔]\s*/, ''), MAX_CHECKLIST_ITEM)
      if (text !== '') items.push({ text, done: /^[☑✓✔]/.test(line) })
    }
  }
  if (!title) title = noteTitleFromBody(body).slice(0, MAX_OUTCOME_TITLE)
  return { title, items }
}

function normalizeProgress(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.entries)) return null
  const entries = []
  for (const item of raw.entries) {
    if (!item || typeof item !== 'object' || typeof item.taskId !== 'string' || item.taskId === '') continue
    const title = cleanLine(item.title, 100) || '未命名成果'
    const summary = truncate(cleanLine(item.summary, 400), MAX_PROGRESS_SUMMARY)
    const line = cleanLine(item.line, MAX_PROGRESS_LINE)
    entries.push({
      taskId: item.taskId,
      title,
      summary,
      ...(line ? { line } : {}),
      at: typeof item.at === 'string' ? item.at : nowIso(),
    })
    if (entries.length >= MAX_PROGRESS_ENTRIES) break
  }
  if (entries.length === 0) return null
  return {
    entries,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso(),
    ...(raw.version === 2 ? { version: 2 } : {}),
  }
}

// --------------------------------------------------- play paper normalizers

const RECEIPT_OPTION_IDS = ['a', 'b', 'c', 'd']
const CLIP_SOURCE_KINDS = ['session', 'link', 'note', 'manual']

function cleanReceiptLabels(value) {
  const labels = []
  for (const item of Array.isArray(value) ? value : []) {
    const label = cleanLine(typeof item === 'string' ? item : item?.label, MAX_RECEIPT_OPTION)
    if (label !== '') labels.push(label)
  }
  return labels
}

function receiptOptionsFromLabels(labels) {
  return labels.slice(0, MAX_RECEIPT_OPTIONS).map((label, index) => ({ id: RECEIPT_OPTION_IDS[index], label }))
}

function normalizeReceipt(raw, body = '', fallbackAt = nowIso()) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const kind = RECEIPT_KINDS.includes(source.kind) ? source.kind : 'decision'
  const options = kind === 'decision' ? receiptOptionsFromLabels(cleanReceiptLabels(source.options)) : []
  let status = RECEIPT_STATUSES.includes(source.status) ? source.status : 'open'
  if (kind === 'decision' && (status === 'accepted' || status === 'rework')) status = 'open'
  if (kind === 'acceptance' && status === 'chosen') status = 'open'
  const prompt = cleanBlock(source.prompt, MAX_RECEIPT_PROMPT)
  const response = cleanBlock(source.response, MAX_RECEIPT_RESPONSE)
  const sessionId = cleanLine(source.sessionId, 160)
  const choiceId = typeof source.choiceId === 'string' ? source.choiceId : ''
  return {
    kind,
    status,
    ...(prompt ? { prompt } : {}),
    ...(options.length > 0 ? { options } : {}),
    ...(status === 'chosen' && options.some((option) => option.id === choiceId) ? { choiceId } : {}),
    ...(response ? { response } : {}),
    ...(sessionId ? { sessionId } : {}),
    createdAt: typeof source.createdAt === 'string' && source.createdAt !== '' ? source.createdAt : fallbackAt,
    ...(status !== 'open' && typeof source.decidedAt === 'string' && source.decidedAt !== '' ? { decidedAt: source.decidedAt } : {}),
    ...(source.demo === true ? { demo: true } : {}),
  }
}

function normalizeMarks(raw) {
  if (!raw || typeof raw !== 'object') return null
  const marks = {}
  if (STAMP_IDS.includes(raw.stamp)) marks.stamp = raw.stamp
  if (CORNER_IDS.includes(raw.corner)) marks.corner = raw.corner
  return Object.keys(marks).length > 0 ? marks : null
}

function normalizeReminder(raw) {
  if (!raw || typeof raw !== 'object') return null
  const at = typeof raw.at === 'string' ? raw.at.trim() : ''
  if (at === '' || Number.isNaN(Date.parse(at))) return null
  const reminder = { at }
  const text = cleanLine(raw.text, MAX_REMINDER_TEXT)
  if (text !== '') reminder.text = text
  reminder.done = raw.done === true
  if (reminder.done && typeof raw.doneAt === 'string' && raw.doneAt !== '') reminder.doneAt = raw.doneAt
  return reminder
}

function normalizeLive(raw, fallbackAt = nowIso()) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const cadence = LIVE_CADENCES.includes(source.cadence) ? source.cadence : 'manual'
  const updatedAt = typeof source.updatedAt === 'string' && source.updatedAt !== '' ? source.updatedAt : fallbackAt
  const createdAt = typeof source.createdAt === 'string' && source.createdAt !== '' ? source.createdAt : updatedAt
  const history = []
  for (const item of Array.isArray(source.history) ? source.history : []) {
    if (!item || typeof item !== 'object' || typeof item.body !== 'string') continue
    const text = item.body.replace(/\r\n/g, '\n').trim()
    if (text === '') continue
    history.push({ at: typeof item.at === 'string' && item.at !== '' ? item.at : updatedAt, body: text.slice(0, MAX_LIVE_BODY) })
  }
  return {
    prompt: cleanBlock(source.prompt, MAX_LIVE_PROMPT),
    cadence,
    ...(cadence !== 'manual' ? { time: LIVE_TIME_RE.test(String(source.time ?? '')) ? source.time : DEFAULT_LIVE_TIME } : {}),
    ...(cadence === 'weekly'
      ? { weekday: Number.isInteger(source.weekday) && source.weekday >= 0 && source.weekday <= 6 ? source.weekday : DEFAULT_LIVE_WEEKDAY }
      : {}),
    auto: cadence !== 'manual' && source.auto !== false,
    updatedAt,
    createdAt,
    ...(history.length > 0 ? { history: history.slice(-MAX_LIVE_HISTORY) } : {}),
    ...(typeof source.sessionId === 'string' && source.sessionId.trim() !== '' ? { sessionId: source.sessionId.trim().slice(0, 160) } : {}),
    ...(typeof source.lastAutoAt === 'string' && source.lastAutoAt !== '' ? { lastAutoAt: source.lastAutoAt } : {}),
    ...(typeof source.pendingAt === 'string' && source.pendingAt !== '' ? { pendingAt: source.pendingAt } : {}),
  }
}

function normalizeClip(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const sessionId = typeof source.sessionId === 'string' && source.sessionId.trim() !== '' ? source.sessionId.trim().slice(0, 160) : ''
  const noteId = typeof source.noteId === 'string' && source.noteId.trim() !== '' ? source.noteId.trim().slice(0, 160) : ''
  const url = tryLinkUrl(typeof source.url === 'string' ? source.url.trim() : '')
  const sourceLabel = cleanLine(source.sourceLabel, MAX_CLIP_SOURCE)
  let sourceKind = CLIP_SOURCE_KINDS.includes(source.sourceKind) ? source.sourceKind : ''
  if (sourceKind === '') sourceKind = sessionId ? 'session' : url ? 'link' : noteId ? 'note' : 'manual'
  return {
    ...(sourceLabel ? { sourceLabel } : {}),
    sourceKind,
    ...(sessionId ? { sessionId } : {}),
    ...(url ? { url } : {}),
    ...(noteId ? { noteId } : {}),
  }
}

function normalizeCompare(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const beforeImageId = typeof source.beforeImageId === 'string' && source.beforeImageId.trim() !== ''
    ? source.beforeImageId.trim().slice(0, 160) : ''
  const afterImageId = typeof source.afterImageId === 'string' && source.afterImageId.trim() !== ''
    ? source.afterImageId.trim().slice(0, 160) : ''
  const mode = source.mode === 'image' || source.mode === 'text'
    ? source.mode
    : (beforeImageId || afterImageId ? 'image' : 'text')
  const beforeLabel = cleanLine(source.beforeLabel, MAX_COMPARE_LABEL) || '改前'
  const afterLabel = cleanLine(source.afterLabel, MAX_COMPARE_LABEL) || '改后'
  if (mode === 'image') {
    return {
      mode: 'image',
      ...(beforeImageId ? { beforeImageId } : {}),
      ...(afterImageId ? { afterImageId } : {}),
      beforeLabel,
      afterLabel,
    }
  }
  return {
    mode: 'text',
    before: cleanBlock(source.before, MAX_COMPARE_SIDE),
    after: cleanBlock(source.after, MAX_COMPARE_SIDE),
    beforeLabel,
    afterLabel,
  }
}

function normalizeFilePath(value) {
  if (typeof value !== 'string') return ''
  const path = value.trim()
  if (path === '' || path.length > MAX_FILE_PATH || path.includes('\u0000')) return ''
  if (path.startsWith('/') || /^[a-zA-Z]:/.test(path)) return ''
  const parts = path.split('/')
  if (parts.some((part) => part === '' || part === '.' || part === '..')) return ''
  return path
}

function cleanFileName(value) {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_FILE_NAME)
}

function cleanFileExt(value, name = '') {
  let ext = typeof value === 'string' ? value.trim().replace(/^\./, '').toLowerCase() : ''
  if (ext === '' && typeof name === 'string') {
    const dot = name.lastIndexOf('.')
    if (dot > 0 && dot < name.length - 1) ext = name.slice(dot + 1).toLowerCase()
  }
  return /^[a-z0-9]{1,16}$/.test(ext) ? ext : ''
}

/**
 * Rebuild stack membership from `stack.noteIds` alone: unknown ids, zones and
 * stacks are dropped, duplicates collapse, every stack keeps at most 12 papers
 * and the first stack listing a paper owns it. Empty stacks disappear and any
 * paper no stack lists loses its `stackedInto` mark.
 */
function normalizeStacks(notes) {
  const stacks = notes.filter((note) => objectKind(note) === 'stack')
  const byId = new Map(notes.map((note) => [note.id, note]))
  const claimed = new Set()
  const keep = new Set()
  for (const stack of stacks) {
    const ids = []
    for (const id of Array.isArray(stack.noteIds) ? stack.noteIds : []) {
      if (ids.length >= MAX_STACK_MEMBERS) break
      if (typeof id !== 'string' || id === '' || claimed.has(id)) continue
      const member = byId.get(id)
      if (!member) continue
      const kind = objectKind(member)
      if (kind === 'zone' || kind === 'stack') continue
      claimed.add(id)
      ids.push(id)
    }
    stack.noteIds = ids
    if (ids.length > 0) keep.add(stack.id)
  }
  for (let index = notes.length - 1; index >= 0; index -= 1) {
    const note = notes[index]
    if (objectKind(note) === 'stack' && !keep.has(note.id)) notes.splice(index, 1)
  }
  for (const note of notes) delete note.stackedInto
  for (const stack of notes) {
    if (objectKind(stack) !== 'stack') continue
    for (const id of stack.noteIds) {
      const member = byId.get(id)
      if (member) member.stackedInto = stack.id
    }
  }
}

// ------------------------------------------------------ understanding cache

/** Sanitize cached page metadata on a link / app entry. `pending` is never persisted. */
function cleanLinkMeta(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (raw.status !== 'ready' && raw.status !== 'failed') return null
  const meta = { status: raw.status }
  const title = cleanLine(raw.title, MAX_LINK_META_TITLE)
  const description = cleanBlock(raw.description, MAX_LINK_META_DESCRIPTION)
  const excerpt = cleanBlock(raw.excerpt, MAX_LINK_META_EXCERPT)
  const error = cleanLine(raw.error, 240)
  if (title) meta.title = title
  if (description) meta.description = description
  if (excerpt) meta.excerpt = excerpt
  if (Number.isInteger(raw.statusCode)) meta.statusCode = clamp(raw.statusCode, 100, 599)
  if (error) meta.error = error
  if (typeof raw.fetchedAt === 'string') meta.fetchedAt = raw.fetchedAt
  return meta
}

// ---------------------------------------------------------------- tasks

export function taskById(desk, taskId) {
  return (desk?.tasks ?? []).find((task) => task.id === taskId)
}

/**
 * Conservative height used to place task papers on the shared scene and to
 * fit the scene. CSS renders the paper at its natural content height.
 */
export function taskPaperHeight(task) {
  const title = String(task?.title ?? '')
  // Mirrors the Desvis-aligned task card in client.js: 36px bar, 16/23px
  // title, 11.5px metadata row, 24px step rows, 30px actions and 18px radius.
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

/** Whether a task should currently show its paper on the desk. */
export function taskPaperVisible(task, desk) {
  if (!task || task.paperHidden) return false
  if (task.status !== 'done') return true
  const note = task.deliverableNoteId && desk ? noteById(desk, task.deliverableNoteId) : null
  return Boolean(note && objectKind(note) === 'note')
}

/** Find an open patch of desk for a task paper, avoiding notes and other task papers. */
function placeTaskPaper(desk, task) {
  const w = TASK_PAPER_WIDTH
  const h = taskPaperHeight(task)
  const rects = [
    ...(desk.notes ?? []).map((n) => ({ x: n.x, y: n.y, w: n.w, h: n.h })),
    ...((desk.tasks ?? [])
      .filter((other) => other && other.id !== task.id && taskPaperVisible(other, desk) && other.paper)
      .map((other) => ({ x: other.paper.x, y: other.paper.y, w, h: taskPaperHeight(other) }))),
  ]
  const top = 56
  const maxY = Math.max(top, SCENE_HEIGHT - 44 - h)
  for (let y = top; y <= maxY; y += 22) {
    for (let x = 36; x <= SCENE_WIDTH - w - 24; x += 22) {
      if (!rects.some((r) => overlaps(x, y, w, h, r))) return { x, y }
    }
  }
  const i = (desk.tasks ?? []).length
  return {
    x: clamp(36 + (i % 4) * 26, 24, SCENE_WIDTH - w - 24),
    y: clamp(top + (i % 5) * 22, top, Math.max(top, SCENE_HEIGHT - h - 40)),
  }
}

function normalizeTask(raw, notes, existingTasks) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || raw.id === '') return null
  if (typeof raw.sessionId !== 'string' || raw.sessionId === '') return null
  const title = cleanLine(raw.title, MAX_TASK_TITLE) || '未命名任务'
  const steps = []
  for (const rawStep of Array.isArray(raw.steps) ? raw.steps : []) {
    if (steps.length >= MAX_TASK_STEPS) break
    if (!rawStep || typeof rawStep !== 'object') continue
    const step = {
      title: cleanLine(rawStep.title, MAX_TASK_STEP_TITLE) || '步骤',
      status: TASK_STEP_STATUSES.includes(rawStep.status) ? rawStep.status : 'pending',
    }
    const note = cleanBlock(rawStep.note, MAX_TASK_NOTE)
    if (note) step.note = note
    steps.push(step)
  }
  const status = TASK_STATUSES.includes(raw.status) ? raw.status : 'failed'
  const deliverable = typeof raw.deliverableNoteId === 'string' ? notes.find((n) => n.id === raw.deliverableNoteId) : null
  const deliverableNoteId = deliverable && objectKind(deliverable) === 'note' ? deliverable.id : null
  const draft = {
    id: raw.id,
    sessionId: raw.sessionId,
    title,
    brief: cleanBlock(raw.brief, MAX_TASK_BRIEF),
    status,
    steps,
    waitingQuestion: status === 'waiting' ? (cleanBlock(raw.waitingQuestion, MAX_TASK_QUESTION) || '等你确认后继续。') : null,
    summary: cleanBlock(raw.summary, MAX_TASK_SUMMARY),
    error: cleanBlock(raw.error, MAX_TASK_ERROR),
    deliverableNoteId,
    paperHidden: raw.paperHidden === true,
    attempts: Number.isInteger(raw.attempts) ? clamp(raw.attempts, 1, 99) : 1,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : nowIso(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso(),
  }
  if (raw.paper && Number.isFinite(raw.paper.x) && Number.isFinite(raw.paper.y)) {
    draft.paper = {
      x: clamp(Math.round(raw.paper.x), -SCENE_LIMIT, SCENE_LIMIT - 60),
      y: clamp(Math.round(raw.paper.y), -SCENE_LIMIT, SCENE_LIMIT - 60),
    }
  } else {
    draft.paper = placeTaskPaper({ notes, tasks: existingTasks }, draft)
  }
  if (status === 'done' && typeof raw.completedAt === 'string') draft.completedAt = raw.completedAt
  if (status === 'waiting' && typeof raw.waitingSince === 'string') draft.waitingSince = raw.waitingSince
  return draft
}

/** Start a real Task owned by one conversation on a desk. */
export function createTask(desk, input = {}, sessionId) {
  if (!desk) throw new Error('找不到这张桌子')
  if (typeof sessionId !== 'string' || sessionId === '') {
    throw new Error('只有这张桌子上的对话才能开始任务')
  }
  if (!Array.isArray(desk.tasks)) desk.tasks = []
  if (desk.tasks.length >= MAX_TASKS_PER_DESK) throw new Error('这张桌子的任务太多了，先清理一些已结束的任务')
  const title = cleanLine(input.title, MAX_TASK_TITLE)
  if (title === '') throw new Error('任务需要一个标题')
  const steps = []
  for (const rawStep of Array.isArray(input.steps) ? input.steps : []) {
    if (steps.length >= MAX_TASK_STEPS) break
    const text = cleanLine(typeof rawStep === 'string' ? rawStep : rawStep?.title, MAX_TASK_STEP_TITLE)
    if (text === '') continue
    steps.push({ title: text, status: steps.length === 0 ? 'active' : 'pending' })
  }
  const now = nowIso()
  const task = {
    id: uid('t'),
    sessionId,
    title,
    brief: cleanBlock(input.brief, MAX_TASK_BRIEF),
    status: 'running',
    steps,
    waitingQuestion: null,
    summary: '',
    error: '',
    deliverableNoteId: null,
    paperHidden: false,
    attempts: 1,
    createdAt: now,
    updatedAt: now,
  }
  if (input.paper && Number.isFinite(input.paper.x) && Number.isFinite(input.paper.y)) {
    task.paper = {
      x: clamp(Math.round(input.paper.x), -SCENE_LIMIT, SCENE_LIMIT - 60),
      y: clamp(Math.round(input.paper.y), -SCENE_LIMIT, SCENE_LIMIT - 60),
    }
  } else {
    task.paper = placeTaskPaper(desk, task)
  }
  desk.tasks.push(task)
  return task
}

/**
 * Update one step, append a step, and move the task along:
 * active -> running (clears waiting/error), done -> auto-advance next pending,
 * failed -> task failed with the step's note as the reason.
 */
export function updateTaskStep(desk, taskId, input = {}) {
  const task = taskById(desk, taskId)
  if (!task) throw new Error('找不到这个任务')
  if (task.status === 'done') throw new Error('任务已经收尾；需要继续请新开一个任务')
  const hasIndex = input.index !== undefined
  if (hasIndex && (!Number.isInteger(input.index) || input.index < 1)) throw new Error('step 必须是从 1 开始的整数')
  const addText = cleanLine(input.addStep, MAX_TASK_STEP_TITLE)
  const hasAdd = typeof input.addStep === 'string' && input.addStep.trim() !== ''
  if (!hasIndex && !hasAdd) throw new Error('需要提供 step（第几步，从 1 开始）或 addStep')
  if (input.status !== undefined && !TASK_STEP_STATUSES.includes(input.status)) {
    throw new Error('步骤状态必须是 pending、active、done、failed 或 skipped')
  }
  let target = null
  if (hasIndex) {
    target = task.steps[input.index - 1]
    if (!target) throw new Error(`没有第 ${input.index} 步（这个任务有 ${task.steps.length} 步）`)
  }
  if (hasAdd) {
    if (task.steps.length >= MAX_TASK_STEPS) throw new Error(`一个任务最多 ${MAX_TASK_STEPS} 步`)
    task.steps.push({ title: addText, status: 'pending' })
    if (!target) target = task.steps.at(-1)
  }
  if (target && typeof input.title === 'string') {
    const nextTitle = cleanLine(input.title, MAX_TASK_STEP_TITLE)
    if (nextTitle) target.title = nextTitle
  }
  if (target && typeof input.note === 'string') {
    const note = cleanBlock(input.note, MAX_TASK_NOTE)
    if (note) target.note = note
    else delete target.note
  }
  if (target && input.status !== undefined) {
    if (input.status === 'active') {
      for (const step of task.steps) if (step !== target && step.status === 'active') step.status = 'pending'
    }
    target.status = input.status
  }
  if (target && target.status === 'active') {
    task.status = 'running'
    task.waitingQuestion = null
    delete task.waitingSince
    task.error = ''
  } else if (target && target.status === 'failed') {
    task.status = 'failed'
    task.waitingQuestion = null
    delete task.waitingSince
    task.error = cleanBlock(target.note, MAX_TASK_ERROR) || `第 ${task.steps.indexOf(target) + 1} 步没有完成：${target.title}`.slice(0, MAX_TASK_ERROR)
  } else if (target && (target.status === 'done' || target.status === 'skipped')) {
    task.status = 'running'
    task.waitingQuestion = null
    delete task.waitingSince
    task.error = ''
    if (!task.steps.some((step) => step.status === 'active')) {
      const next = task.steps.find((step) => step.status === 'pending')
      if (next) next.status = 'active'
    }
  } else if (hasAdd && !hasIndex) {
    // A newly added step on an unfinished task that was not waiting becomes the active step.
    if (task.status !== 'waiting' && !task.steps.some((step) => step.status === 'active')) {
      target.status = 'active'
      task.status = 'running'
      task.error = ''
      task.waitingQuestion = null
      delete task.waitingSince
    }
  }
  task.updatedAt = nowIso()
  return task
}

/** Mark a task blocked on one explicit question from the user. */
export function waitTask(desk, taskId, question) {
  const task = taskById(desk, taskId)
  if (!task) throw new Error('找不到这个任务')
  if (task.status === 'done') throw new Error('任务已经收尾，不能再进入等待')
  const text = cleanBlock(question, MAX_TASK_QUESTION)
  if (text === '') throw new Error('写一句要等用户确认的问题')
  const now = nowIso()
  task.status = 'waiting'
  task.waitingQuestion = text
  task.waitingSince = now
  task.error = ''
  task.paperHidden = false
  task.updatedAt = now
  return task
}

/** Finish a task, optionally attaching a note from the desk as its deliverable. */
export function finishTask(desk, taskId, input = {}) {
  const task = taskById(desk, taskId)
  if (!task) throw new Error('找不到这个任务')
  if (task.status === 'done') throw new Error('任务已经收尾了')
  let deliverableId = task.deliverableNoteId
  if (Object.prototype.hasOwnProperty.call(input, 'deliverableNoteId')) {
    if (input.deliverableNoteId === null || input.deliverableNoteId === '') {
      deliverableId = null
    } else {
      const note = noteById(desk, String(input.deliverableNoteId))
      if (!note || objectKind(note) !== 'note' || !isCanvasNote(note)) {
        throw new Error('交付物必须是桌上的一张纸（成果卡、文档、清单或便签），不能是交接卡或进展')
      }
      deliverableId = note.id
    }
  }
  const summary = input.summary === undefined ? task.summary : cleanBlock(input.summary, MAX_TASK_SUMMARY)
  for (const step of task.steps) {
    if (step.status === 'active' || step.status === 'failed') step.status = 'done'
    else if (step.status === 'pending') step.status = 'skipped'
  }
  const now = nowIso()
  task.status = 'done'
  task.summary = summary
  task.error = ''
  task.waitingQuestion = null
  delete task.waitingSince
  task.deliverableNoteId = deliverableId
  task.paperHidden = false
  task.completedAt = now
  task.updatedAt = now
  const deliverable = deliverableId ? noteById(desk, deliverableId) : null
  if (deliverable) {
    deliverable.origin = {
      ...(deliverable.origin ?? {}),
      ...(task.sessionId && !deliverable.origin?.sessionId ? { sessionId: task.sessionId } : {}),
      taskId: task.id,
    }
  }
  // Completing a task is work history, not a memory. The outcome belongs to
  // the progress timeline (when it qualifies as a milestone); only reusable
  // conclusions are written to the memory book via desk_memory_write.
  // Older versions mirrored every completion here; those entries stay in
  // `desk.memory` so Agent search still finds them, but the user-facing
  // memory book leaves legacy `source.kind === 'task'` entries to progress.
  return task
}

/** Mark a task failed (a reason is required so retry has context). */
export function failTask(desk, taskId, reason) {
  const task = taskById(desk, taskId)
  if (!task) throw new Error('找不到这个任务')
  if (task.status === 'done') throw new Error('任务已经收尾了，不能再标记失败')
  const text = cleanBlock(reason, MAX_TASK_ERROR) || '任务没有完成'
  for (const step of task.steps) if (step.status === 'active') step.status = 'failed'
  const now = nowIso()
  task.status = 'failed'
  task.error = text
  task.waitingQuestion = null
  delete task.waitingSince
  task.updatedAt = now
  return task
}

/** Put a failed or interrupted task back in motion; the Host sends the retry prompt. */
export function retryTask(desk, taskId) {
  const task = taskById(desk, taskId)
  if (!task) throw new Error('找不到这个任务')
  if (task.status === 'done') throw new Error('已完成的任务不需要重试')
  task.attempts = clamp((task.attempts || 1) + 1, 1, 99)
  for (const step of task.steps) if (step.status === 'failed') step.status = 'pending'
  if (!task.steps.some((step) => step.status === 'active')) {
    const next = task.steps.find((step) => step.status === 'pending')
    if (next) next.status = 'active'
  }
  const now = nowIso()
  task.status = 'running'
  task.error = ''
  task.waitingQuestion = null
  delete task.waitingSince
  task.paperHidden = false
  task.updatedAt = now
  return task
}

/** User action: remove a task record. Its deliverable note and memory stay. */
export function deleteTask(desk, taskId) {
  const index = (desk?.tasks ?? []).findIndex((task) => task.id === taskId)
  if (index < 0) throw new Error('找不到这个任务')
  const [removed] = desk.tasks.splice(index, 1)
  return removed
}

// ------------------------------------------------------- shared desk memory

const MEMORY_SOURCE_KINDS = ['object', 'task', 'note', 'conversation', 'manual']

function normalizeMemorySource(raw) {
  if (!raw || typeof raw !== 'object' || !MEMORY_SOURCE_KINDS.includes(raw.kind)) return null
  const source = { kind: raw.kind }
  if (typeof raw.id === 'string' && raw.id !== '') source.id = raw.id.slice(0, 120)
  const title = cleanLine(raw.title, 120)
  if (title) source.title = title
  if (typeof raw.sessionId === 'string' && raw.sessionId !== '') source.sessionId = raw.sessionId.slice(0, 120)
  return source
}

function normalizeMemoryTags(raw) {
  const tags = []
  if (!Array.isArray(raw)) return tags
  for (const item of raw) {
    if (tags.length >= MAX_MEMORY_TAGS) break
    const tag = cleanLine(item, MAX_MEMORY_TAG_LENGTH)
    if (tag && !tags.includes(tag)) tags.push(tag)
  }
  return tags
}

function normalizeDeskMemory(raw) {
  const entries = []
  const seen = new Set()
  for (const item of Array.isArray(raw) ? raw : []) {
    if (entries.length >= MAX_DESK_MEMORY) break
    if (!item || typeof item !== 'object') continue
    const text = cleanBlock(item.text, MAX_MEMORY_ENTRY_TEXT)
    if (text === '') continue
    let id = typeof item.id === 'string' && item.id !== '' ? item.id : uid('m')
    while (seen.has(id)) id = uid('m')
    seen.add(id)
    const entry = {
      id,
      text,
      tags: normalizeMemoryTags(item.tags),
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : nowIso(),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : nowIso(),
    }
    const title = cleanLine(item.title, MAX_MEMORY_TITLE)
    if (title) entry.title = title
    const summary = cleanBlock(item.summary, MAX_MEMORY_SUMMARY)
    if (summary) entry.summary = summary
    const source = normalizeMemorySource(item.source)
    if (source) entry.source = source
    entries.push(entry)
  }
  return entries
}

/**
 * Add or update one shared desk-memory entry. Object/task-sourced entries are
 * keyed by their source so re-describing or finishing updates one entry rather
 * than piling duplicates; explicit text is deduplicated by exact text.
 */
export function addDeskMemory(desk, input = {}) {
  if (!desk) throw new Error('找不到这张桌子')
  if (!Array.isArray(desk.memory)) desk.memory = []
  const text = cleanBlock(input.text, MAX_MEMORY_ENTRY_TEXT)
  if (text === '') throw new Error('记忆内容不能为空')
  const tags = normalizeMemoryTags(input.tags)
  const source = normalizeMemorySource(input.source)
  const title = cleanLine(input.title, MAX_MEMORY_TITLE)
  const summary = cleanBlock(input.summary, MAX_MEMORY_SUMMARY)
  const now = nowIso()
  if (source && (source.kind === 'object' || source.kind === 'task') && source.id) {
    const existing = desk.memory.find((entry) => entry.source && entry.source.kind === source.kind && entry.source.id === source.id)
    if (existing) {
      existing.text = text
      if (tags.length > 0) existing.tags = tags
      existing.source = { ...existing.source, ...source }
      if (title) existing.title = title
      if (summary) existing.summary = summary
      existing.updatedAt = now
      return existing
    }
  }
  const same = desk.memory.find((entry) => entry.text === text)
  if (same) {
    for (const tag of tags) if (!same.tags.includes(tag) && same.tags.length < MAX_MEMORY_TAGS) same.tags.push(tag)
    if (source && !same.source) same.source = source
    if (title && !same.title) same.title = title
    if (summary && !same.summary) same.summary = summary
    same.updatedAt = now
    return same
  }
  if (desk.memory.length >= MAX_DESK_MEMORY) {
    let oldest = 0
    for (let i = 1; i < desk.memory.length; i += 1) {
      if (String(desk.memory[i].updatedAt) < String(desk.memory[oldest].updatedAt)) oldest = i
    }
    desk.memory.splice(oldest, 1)
  }
  const entry = { id: uid('m'), text, tags, createdAt: now, updatedAt: now }
  if (title) entry.title = title
  if (summary) entry.summary = summary
  if (source) entry.source = source
  desk.memory.push(entry)
  return entry
}

export function forgetDeskMemory(desk, id) {
  const index = (desk?.memory ?? []).findIndex((entry) => entry.id === id)
  if (index < 0) return false
  desk.memory.splice(index, 1)
  return true
}

/**
 * Put one remembered entry back after a forget. Used by the sheet's undo:
 * the original id, timestamps, tags, source and display fields are kept.
 */
export function restoreDeskMemory(desk, raw) {
  if (!desk) throw new Error('找不到这张桌子')
  if (!Array.isArray(desk.memory)) desk.memory = []
  const [entry] = normalizeDeskMemory([raw])
  if (!entry) throw new Error('找不到要放回的记忆')
  const same = desk.memory.find((item) => item.id === entry.id || item.text === entry.text)
  if (same) return same
  if (desk.memory.length >= MAX_DESK_MEMORY) {
    let oldest = 0
    for (let i = 1; i < desk.memory.length; i += 1) {
      if (String(desk.memory[i].updatedAt) < String(desk.memory[oldest].updatedAt)) oldest = i
    }
    desk.memory.splice(oldest, 1)
  }
  desk.memory.push(entry)
  return entry
}

function memoryTerms(query) {
  const text = String(query ?? '').toLowerCase().normalize('NFKC')
  const terms = new Map()
  const add = (term, weight, latin = false) => { if (term && !terms.has(term)) terms.set(term, { weight, latin }) }
  for (const match of text.matchAll(/[a-z0-9_]{2,}|[\u3400-\u9fff]+/g)) {
    const token = match[0]
    if (/^[a-z0-9_]+$/.test(token)) {
      add(token, 4, true)
    } else if (token.length <= 2) {
      add(token, 4)
    } else {
      add(token, 6)
      for (let i = 0; i < token.length - 1; i += 1) add(token.slice(i, i + 2), 2.5)
    }
  }
  return [...terms.entries()].slice(0, 24)
}

function memorySnippet(text, terms) {
  const flat = String(text ?? '').replace(/\s+/g, ' ').trim()
  const lower = flat.toLowerCase()
  let at = -1
  for (const [term] of terms) {
    const found = lower.indexOf(term)
    if (found >= 0 && (at < 0 || found < at)) at = found
  }
  if (at < 0 || flat.length <= 170) return truncate(flat, 190)
  const start = Math.max(0, at - 56)
  const end = Math.min(flat.length, at + 130)
  return `${start > 0 ? '…' : ''}${flat.slice(start, end)}${end < flat.length ? '…' : ''}`
}

/**
 * Keyword/bigram search over one desk's shared memory. Empty query returns
 * the latest entries. Each hit is `{ entry, score, snippet }`.
 */
export function searchDeskMemory(desk, query, limit = 6) {
  const entries = Array.isArray(desk?.memory) ? desk.memory : []
  const cap = clamp(Number.isFinite(limit) ? Math.round(limit) : 6, 1, 12)
  const full = String(query ?? '').trim().toLowerCase().normalize('NFKC')
  if (full === '') {
    return [...entries]
      .sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0))
      .slice(0, cap)
      .map((entry) => ({ entry, score: 0, snippet: memorySnippet(entry.text, []) }))
  }
  const terms = memoryTerms(full)
  if (terms.length === 0) return []
  const hits = []
  for (const entry of entries) {
    const haystack = `${entry.text} ${entry.title ?? ''} ${entry.summary ?? ''} ${(entry.tags ?? []).join(' ')} ${entry.source?.title ?? ''}`.toLowerCase()
    let score = haystack.includes(full) ? 12 : 0
    for (const [term, { weight, latin }] of terms) {
      let count = 0
      if (latin) {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const matches = haystack.match(new RegExp(`(?<![a-z0-9_])${escaped}(?![a-z0-9_])`, 'g'))
        count = Math.min(6, matches ? matches.length : 0)
      } else {
        let pos = haystack.indexOf(term)
        while (pos >= 0 && count < 6) {
          count += 1
          pos = haystack.indexOf(term, pos + term.length)
        }
      }
      if (count > 0) score += count * weight
    }
    if (score > 0) hits.push({ entry, score, snippet: memorySnippet(entry.text, terms) })
  }
  hits.sort((a, b) => (b.score - a.score) || ((Date.parse(b.entry.updatedAt) || 0) - (Date.parse(a.entry.updatedAt) || 0)))
  return hits.slice(0, cap)
}

/** The plugin-owned desk for a native WorkspaceId, if anything was put there yet. */
export const deskById = (state, workspaceId) => state?.desks?.[workspaceId]

/**
 * Get the desk for a WorkspaceId, creating its empty slot when a material or
 * memory is first written. The Host validates that the native workspace exists.
 */
export function ensureDesk(state, workspaceId) {
  if (typeof workspaceId !== 'string' || workspaceId === '') throw new Error('缺少工作区身份')
  if (!state.desks[workspaceId]) state.desks[workspaceId] = newDesk(workspaceId)
  return state.desks[workspaceId]
}

/** Archive a removed workspace's desk without deleting any user material. */
export function archiveDesk(state, workspaceId) {
  const desk = state.desks[workspaceId]
  if (!desk) return false
  if (!state.archivedDesks) state.archivedDesks = {}
  if (!state.archivedDesks[workspaceId]) {
    const meta = state.workspaceMeta?.[workspaceId] ?? {}
    state.archivedDesks[workspaceId] = {
      ...desk,
      archivedAt: nowIso(),
      title: typeof meta.title === 'string' ? meta.title : '',
      path: typeof meta.path === 'string' ? meta.path : '',
      sessionIds: cleanSessionIds(meta.sessionIds),
    }
  }
  delete state.desks[workspaceId]
  if (state.activeWorkspaceId === workspaceId) state.activeWorkspaceId = null
  return true
}

function deskHasContent(desk) {
  return Boolean(desk && (desk.notes.length > 0 || desk.tasks.length > 0 || desk.memory.length > 0
    || Object.keys(desk.refs ?? {}).length > 0))
}

/**
 * Move an archived desk onto a native workspace that DSH has just created or
 * re-added at the same path. Refuse to overwrite a workspace that already has
 * its own desk content; all user data stays untouched in that case.
 */
export function restoreArchivedDesk(state, archivedWorkspaceId, targetWorkspaceId) {
  const archived = state.archivedDesks?.[archivedWorkspaceId]
  if (!archived) throw new Error('找不到这张归档的桌子')
  if (typeof targetWorkspaceId !== 'string' || targetWorkspaceId === '') throw new Error('缺少目标工作区')
  if (deskHasContent(state.desks[targetWorkspaceId])) {
    throw new Error('这个 DSH 工作区已经有自己的桌面内容，不能再放上这张归档桌')
  }
  const archivedIcon = workspaceIconFields(archived)
  const targetIcon = workspaceIconFields(state.desks[targetWorkspaceId])
  state.desks[targetWorkspaceId] = {
    workspaceId: targetWorkspaceId,
    notes: archived.notes,
    refs: archived.refs,
    tasks: archived.tasks,
    memory: archived.memory,
    ...(Object.keys(archivedIcon).length > 0 ? archivedIcon : targetIcon),
  }
  delete state.archivedDesks[archivedWorkspaceId]
  state.activeWorkspaceId = targetWorkspaceId
  return { workspaceId: targetWorkspaceId, archivedWorkspaceId, sessionIds: cleanSessionIds(archived.sessionIds) }
}

export function noteById(desk, noteId) {
  return desk.notes.find((n) => n.id === noteId)
}

function truncate(value, max) {
  const text = String(value ?? '')
  return text.length > max ? `${text.slice(0, max)}…` : text
}

/** Hostname without a leading `www.` — the quiet second line of link cards. */
export function linkHost(url) {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}

/** Validate a user-supplied http(s) URL. A bare domain gets https://. */
export function normalizeLinkUrl(value) {
  if (typeof value !== 'string') throw new Error('请输入网址')
  let text = value.trim()
  if (text === '') throw new Error('请输入网址')
  if (text.length > MAX_LINK_URL) throw new Error('网址太长了')
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(text)) text = `https://${text}`
  let parsed
  try { parsed = new URL(text) } catch { throw new Error('请输入有效的 http 或 https 网址') }
  if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
    throw new Error('请输入有效的 http 或 https 网址')
  }
  return parsed.href
}

function tryLinkUrl(value) {
  try { return normalizeLinkUrl(value) } catch { return null }
}

export const objectKind = (object) => (object && OBJECT_KINDS.includes(object.kind) ? object.kind : 'note')

/**
 * What kind of paper is this? Notes remain the one storage shape; a small
 * role marker lets the desk tell a free sticky note from an Agent outcome,
 * a long document, a checklist, a handoff or the progress timeline.
 */
export function noteRole(note) {
  if (!note || objectKind(note) !== 'note') return 'object'
  if (note.handoff) return 'handoff'
  if (note.progress) return 'progress'
  return NOTE_ROLES.includes(note.role) && note.role !== 'note' ? note.role : 'note'
}

/** Handoffs and progress live in their own scannable layers, never on the canvas. */
export function isCanvasNote(note) {
  const role = noteRole(note)
  if (role === 'handoff' || role === 'progress') return false
  if (typeof note.stackedInto === 'string' && note.stackedInto !== '') return false
  return !(typeof note.archivedAt === 'string' && note.archivedAt !== '')
}

export function visibleNotes(desk) {
  return (desk?.notes ?? []).filter(isCanvasNote)
}

/**
 * A zone owns no id list: a paper belongs to it while its centre sits inside
 * the zone rectangle. Zones, stack cards, tucked papers and stacked papers are
 * never members (this mirrors the client's own geometric helper).
 */
export function zoneMembers(desk, zoneId) {
  const zone = typeof zoneId === 'string'
    ? noteById(desk, zoneId)
    : (zoneId && typeof zoneId === 'object' ? zoneId : null)
  if (!zone || objectKind(zone) !== 'zone') return []
  const left = zone.x
  const top = zone.y
  const right = zone.x + zone.w
  const bottom = zone.y + zone.h
  return (desk?.notes ?? []).filter((note) => {
    if (!note || note.id === zone.id) return false
    const kind = objectKind(note)
    if (kind === 'zone' || kind === 'stack') return false
    if (!isCanvasNote(note)) return false
    const cx = note.x + note.w / 2
    const cy = note.y + note.h / 2
    return cx >= left && cx <= right && cy >= top && cy <= bottom
  })
}

export function handoffNotes(desk) {
  return (desk?.notes ?? []).filter((note) => objectKind(note) === 'note' && note.handoff)
}

export function progressNote(desk) {
  return (desk?.notes ?? []).find((note) => objectKind(note) === 'note' && note.progress) || null
}

export function progressEntries(desk) {
  const note = progressNote(desk)
  return note && Array.isArray(note.progress?.entries) ? note.progress.entries : []
}

/** True while a paper only shows its cover. User sticky notes are always open. */
export function isFoldedNote(note) {
  const role = noteRole(note)
  if (role === 'handoff' || role === 'progress') return true
  if (role === 'receipt' || role === 'live' || role === 'clip' || role === 'compare') return false
  if (role === 'doc' && note.draft === true) return false
  if (role === 'note' && note.by !== 'agent') return false
  return note.folded !== false
}

/** Whether an outcome card has more than its title + one-line result. */
export function outcomeHasDetail(note) {
  if (noteRole(note) !== 'outcome') return false
  const points = Array.isArray(note.outcome?.points) ? note.outcome.points : []
  const lines = String(note.body ?? '').split('\n').map((line) => line.trim()).filter(Boolean)
  return points.length > 0 || lines.length > 2
}

export function checklistItems(note) {
  if (noteRole(note) !== 'checklist') return []
  const items = Array.isArray(note.checklist?.items) ? note.checklist.items : []
  return items.filter((item) => item && typeof item.text === 'string' && item.text.trim() !== '')
}

function paperRank(note) {
  const kind = objectKind(note)
  if (kind !== 'note') return 6
  const role = noteRole(note)
  if (role === 'handoff' || role === 'progress') return 7
  if (role === 'note' && note.by !== 'agent') return 0
  if (role === 'clip') return 0
  if (role === 'outcome') return 1
  if (role === 'receipt') return 1
  if (role === 'doc') return 2
  if (role === 'live' || role === 'compare') return 2
  if (role === 'checklist') return 3
  return 4
}

/** New play objects (roles, files, zones, stacks) follow their own geometry rules. */
function isPlayObject(note) {
  const kind = objectKind(note)
  if (kind === 'zone' || kind === 'stack' || kind === 'file') return true
  const role = noteRole(note)
  return role === 'receipt' || role === 'live' || role === 'clip' || role === 'compare'
}

/** One tidy shelf layout for the first load after the workbench redesign. */
function reflowDesk(notes) {
  const visible = notes.filter(isCanvasNote)
  if (visible.length === 0) return
  const ordered = [...visible].sort((a, b) => (paperRank(a) - paperRank(b))
    || ((Number(a.y) || 0) - (Number(b.y) || 0)) || ((Number(a.x) || 0) - (Number(b.x) || 0)))
  const left = 44
  const right = SCENE_WIDTH - 44
  const gapX = 20
  const gapY = 22
  let x = left
  let y = 88
  let rowH = 0
  for (const note of ordered) {
    if (x > left && x + note.w > right) {
      x = left
      y += rowH + gapY
      rowH = 0
    }
    note.x = Math.round(x)
    note.y = Math.round(y)
    x += note.w + gapX
    rowH = Math.max(rowH, note.h)
  }
}

export function noteTitle(note, max = 26) {
  const kind = objectKind(note)
  if (kind === 'link' || kind === 'app') return truncate(note.title || linkHost(note.url) || (kind === 'app' ? '应用入口' : '链接'), max)
  if (kind === 'image') return truncate(note.name || '图片', max)
  if (kind === 'file') return truncate(note.name || String(note.path ?? '').split('/').pop() || '文件', max)
  if (kind === 'zone') return truncate(note.title || '桌区', max)
  if (kind === 'stack') return truncate(note.title || '一叠', max)
  const line = String(note.body ?? '').split('\n').map((s) => s.trim()).find((s) => s !== '')
  if (!line) return '空白便签'
  const plain = line.replace(/^#{1,6}\s*/, '').replace(/^[《「【]\s*/, '').replace(/\s*[》」】]$/, '')
  return truncate(plain, max)
}

function shortMoment(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getMonth() + 1}月${date.getDate()}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Human label for any desk object (used by references, manifests and look). */
export function objectSummary(note, max = 90) {
  const kind = objectKind(note)
  if (kind === 'link' || kind === 'app') return truncate(note.url ?? '', max)
  if (kind === 'image') return `${note.naturalW ?? '?'}×${note.naturalH ?? '?'}`
  if (kind === 'file') return truncate(note.path || note.name || '', max)
  if (kind === 'zone') return truncate(note.title || '桌区', max)
  if (kind === 'stack') {
    const count = Array.isArray(note.noteIds) ? note.noteIds.length : 0
    return truncate(`${note.title || '一叠'} · ${count} 张`, max)
  }
  const role = noteRole(note)
  if (role === 'clip') return noteExcerpt(note, max)
  if (role === 'receipt') {
    const title = noteTitle(note, Math.min(max, MAX_RECEIPT_TITLE))
    const prompt = String(note.receipt?.prompt ?? '').replace(/\s+/g, ' ').trim()
    return truncate(prompt ? `${title} · ${prompt}` : title, max)
  }
  if (role === 'live') {
    const title = noteTitle(note, Math.min(max, MAX_RECEIPT_TITLE))
    const when = shortMoment(note.live?.updatedAt)
    return truncate(when ? `${title} · 更新于 ${when}` : title, max)
  }
  if (role === 'compare') {
    const title = noteTitle(note, Math.min(max, MAX_COMPARE_TITLE))
    return truncate(`${title} · ${note.compare?.mode === 'image' ? '图片对照' : '文字对照'}`, max)
  }
  return noteExcerpt(note, max)
}

export function noteExcerpt(note, max = 90) {
  const text = String(note.body ?? '').replace(/\s+/g, ' ').trim()
  return truncate(text, max)
}

/**
 * A rough initial height so a note that already holds text is not clipped
 * when it first appears. The user can still drag the resize handle later.
 */
export function estimateNoteHeight(body, width = 286) {
  const usable = Math.max(80, width - 40)
  let lines = 0
  for (const raw of String(body ?? '').split('\n')) {
    if (raw === '') { lines += 1; continue }
    let px = 0
    for (const ch of raw) px += ch.codePointAt(0) < 128 ? 8.6 : 17
    lines += Math.max(1, Math.ceil(px / usable))
  }
  // 2px sheet border + 34px bar + 12px/17px text padding + 17px × 1.8 lines
  // and a small breathing buffer for the Desvis-aligned note chrome.
  return Math.round(71 + lines * 30.6)
}

function overlaps(x, y, w, h, n) {
  return x < n.x + n.w + GAP && x + w + GAP > n.x && y < n.y + n.h + GAP && y + h + GAP > n.y
}

/**
 * Find a spot for a new note on the left side of the desk, leaving the right
 * side for the floating conversation window. Falls back to a small cascade.
 */
export function placeNote(desk, w, h, ignoreId = null) {
  const top = 88
  const step = 24
  const others = (ignoreId ? desk.notes.filter((n) => n.id !== ignoreId) : desk.notes).filter(isCanvasNote)
  const fits = (x, y) => !others.some((n) => overlaps(x, y, w, h, n))
  const maxY = Math.max(top, Math.min(SCENE_HEIGHT - h, SCENE_HEIGHT - 60))
  // First try the familiar left-hand home patch, then extend sideways while
  // still inside the stage. Wide reading notes need more than the old 486px
  // start grid, but should not be pushed below the fold while room remains.
  for (let y = top; y <= maxY; y += step) {
    for (let x = 44; x <= 486; x += step) if (fits(x, y)) return { x, y }
  }
  const visibleMaxX = Math.max(486, SCENE_WIDTH - w)
  for (let y = top; y <= maxY; y += step) {
    for (let x = 44; x <= visibleMaxX; x += step) if (fits(x, y)) return { x, y }
  }
  // The desk is an infinite canvas. If the old home patch and visible width
  // are full, continue below (then far right) rather than stacking on a note.
  for (let y = top; y <= top + step * 120; y += step) {
    for (let x = 44; x <= visibleMaxX; x += step) if (fits(x, y)) return { x, y }
  }
  for (let y = top; y <= top + step * 120; y += step) {
    for (let x = visibleMaxX + step; x <= Math.max(visibleMaxX, 6000); x += step) if (fits(x, y)) return { x, y }
  }
  const i = others.length
  return { x: 44 + (i % 5) * 26, y: top + (i % 5) * 24 }
}

function cleanBody(value) {
  if (typeof value !== 'string') throw new Error('body must be a string')
  if (value.length > MAX_NOTE_BODY) throw new Error(`便签太长了（最多 ${MAX_NOTE_BODY} 字）`)
  return value
}

function cleanColor(value, fallback) {
  if (value === undefined) return fallback
  if (!Number.isInteger(value) || value < 0 || value >= NOTE_COLORS) throw new Error(`纸色必须是 0 到 ${NOTE_COLORS - 1} 的整数`)
  return value
}

function assertRoom(desk) {
  if (desk.notes.length >= MAX_OBJECTS_PER_DESK) throw new Error('这张桌子上的东西已经很多了，先拿走一些再放新的')
}

function readingUnits(text) {
  let units = 0
  for (const char of String(text ?? '')) units += char.codePointAt(0) > 0x2e7f ? 2 : 1
  return units
}

/**
 * A note keeps a comfortable reading measure as it grows. Short notes stay
 * compact; long prose opens sideways before it becomes a narrow column.
 */
export function preferredNoteWidth(body) {
  const text = String(body ?? '').replace(/\r\n/g, '\n')
  let total = 0
  let longest = 0
  for (const line of text.split('\n')) {
    const units = readingUnits(line)
    total += Math.max(1, units)
    if (units > longest) longest = units
  }
  if (total <= 140 && longest <= 46) return NOTE_AUTO_MIN_WIDTH
  const byVolume = NOTE_AUTO_MIN_WIDTH + Math.round((total - 140) * 0.7)
  const byLongestLine = Math.ceil(longest * 8.6 + 56)
  return Math.round(clamp(Math.max(NOTE_AUTO_MIN_WIDTH, byVolume, byLongestLine), NOTE_AUTO_MIN_WIDTH, NOTE_AUTO_MAX_WIDTH))
}

function wrappedLineCount(text, usable, size) {
  let lines = 0
  for (const raw of String(text ?? '').split('\n')) {
    if (raw === '') { lines += 1; continue }
    let px = 0
    for (const ch of raw) px += ch.codePointAt(0) < 128 ? size * 0.52 : size
    lines += Math.max(1, Math.ceil(px / Math.max(40, usable)))
  }
  return lines
}

function estimateAgentPaperHeight(note, width) {
  const role = noteRole(note)
  const folded = isFoldedNote(note)
  const inner = width - 44
  if (role === 'outcome') {
    if (!folded) return Math.round(clamp(estimateNoteHeight(note.body, width) * 0.8 + 24, 190, 620))
    const titleLines = clamp(wrappedLineCount(noteTitle(note, 100), inner, 20), 1, 2)
    const resultLines = clamp(wrappedLineCount(note.outcome?.result || '', inner, 14.5), 1, 2)
    return Math.round(34 + 18 + titleLines * 27 + 8 + resultLines * 23 + 12 + 26 + 14)
  }
  if (role === 'doc') {
    if (!folded) return Math.round(clamp(estimateNoteHeight(note.body, width) * 0.81 + 18, 220, 620))
    const titleLines = clamp(wrappedLineCount(noteTitle(note, 100), inner, 21), 1, 2)
    const previewLines = clamp(wrappedLineCount(noteExcerpt(note, 180), inner, 14), 1, 2)
    return Math.round(34 + 20 + titleLines * 29 + 8 + previewLines * 23 + 16 + 22 + 16)
  }
  if (role === 'checklist') {
    const items = checklistItems(note)
    const shown = folded ? Math.min(3, items.length) : items.length
    const titleLines = clamp(wrappedLineCount(noteTitle(note, 100), inner, 17), 1, 2)
    const more = folded && items.length > 3 ? 24 : 0
    return Math.round(clamp(34 + 22 + titleLines * 26 + 8 + shown * 31 + more + 24 + 18, 140, 620))
  }
  // Plain Agent paper: a cover with title + two-line preview.
  if (folded) {
    const titleLines = clamp(wrappedLineCount(noteTitle(note, 100), inner, 16), 1, 2)
    const previewLines = clamp(wrappedLineCount(noteExcerpt(note, 180), inner, 14), 1, 2)
    return Math.round(34 + 16 + titleLines * 24 + 8 + previewLines * 22 + 12 + 22 + 12)
  }
  return Math.round(clamp(estimateNoteHeight(note.body, width) * 0.81 + 14, 150, 620))
}

/**
 * Resize an automatically sized note to fit its current body. A user resize
 * sets `autoSize = false`, so this never argues with a deliberate geometry.
 * Agent papers use fixed reading widths so the desk keeps a calm rhythm:
 * outcome 380, document 420, checklist 360, plain Agent note 340.
 */
export function fitNoteSize(note) {
  if (!note || objectKind(note) !== 'note' || note.autoSize === false) return note
  const role = noteRole(note)
  if (role === 'receipt') {
    note.w = RECEIPT_WIDTH
    const optionCount = Array.isArray(note.receipt?.options) ? note.receipt.options.length : 0
    note.h = Math.round(clamp(estimateNoteHeight(note.body, note.w) + optionCount * 44 + 56, 200, 760))
    return note
  }
  if (role === 'live') {
    note.w = LIVE_WIDTH
    note.h = Math.round(clamp(estimateNoteHeight(note.body, note.w) + 36, 200, 760))
    return note
  }
  if (role === 'clip') {
    note.w = CLIP_WIDTH
    note.h = Math.round(clamp(estimateNoteHeight(note.body, note.w), 140, 720))
    return note
  }
  if (role === 'compare') {
    const compare = note.compare ?? {}
    if (compare.mode === 'image') {
      note.w = COMPARE_IMAGE_WIDTH
      note.h = 440
    } else {
      note.w = COMPARE_TEXT_WIDTH
      const column = Math.max(120, Math.floor((note.w - 92) / 2))
      const lines = Math.max(
        wrappedLineCount(compare.before ?? '', column, 14),
        wrappedLineCount(compare.after ?? '', column, 14),
        1,
      )
      note.h = Math.round(clamp(170 + lines * 23, 240, 760))
    }
    return note
  }
  const agentPaper = role === 'outcome' || role === 'doc' || role === 'checklist'
    || (role === 'note' && note.by === 'agent' && !note.handoff && !note.progress)
  if (agentPaper) {
    note.w = role === 'outcome' ? OUTCOME_WIDTH
      : role === 'doc' ? DOC_WIDTH
        : role === 'checklist' ? CHECKLIST_WIDTH : AGENT_NOTE_WIDTH
    note.h = Math.round(clamp(
      note.draft === true
        ? Math.max(note.h || 0, 300, estimateNoteHeight(note.body, note.w))
        : estimateAgentPaperHeight(note, note.w),
      120, 620,
    ))
    return note
  }
  const width = preferredNoteWidth(note.body)
  note.w = width
  const natural = estimateNoteHeight(note.body, width)
  // A handoff has a real 30px resume row under its textarea; the generic note
  // estimate covers the bar but not that row. Without the buffer the final
  // line clips after a handoff is compacted and auto-fitted.
  const extra = note.handoff ? 34 : 0
  const minHeight = note.scratch === true ? 220 : 120
  note.h = note.draft
    ? Math.round(clamp(Math.max(note.h || 0, 300, natural + extra), 120, 620))
    : Math.round(clamp(natural + extra, minHeight, 620))
  return note
}

/** Let an auto-growing note push its overlapping neighbours to free paper. */
export function makeRoomForNote(desk, noteId) {
  const active = noteById(desk, noteId)
  if (!active || !isCanvasNote(active)) return
  for (const other of desk.notes) {
    if (other.id === active.id || !isCanvasNote(other)) continue
    // A zone is a background tray: papers are meant to sit inside it, so a
    // growing paper never pushes the zone away.
    if (objectKind(other) === 'zone') continue
    if (!overlaps(active.x, active.y, active.w, active.h, other)) continue
    const spot = placeNote(desk, other.w, other.h, other.id)
    other.x = spot.x
    other.y = spot.y
  }
}

/**
 * One-time migration after content-aware widths arrive. Grow legacy long
 * notes without ever narrowing a paper someone made wide, then make room for
 * any collision the grown width caused. `autoWidthSeeded` keeps later manual
 * arrangements untouched.
 */
export function seedAutoWidths(state) {
  let changed = false
  for (const desk of Object.values(state?.desks ?? {})) {
    if (!desk || desk.autoWidthSeeded === true) continue
    desk.autoWidthSeeded = true
    changed = true
    // Play papers are created with the current geometry rules already. The
    // legacy widening/reflow pass must never resize or relocate a desk that
    // holds any of them (zones would otherwise move out from under papers).
    if (desk.notes.some(isPlayObject)) continue
    for (const note of desk.notes) {
      if (!isCanvasNote(note) || objectKind(note) !== 'note' || note.by === 'agent' || note.autoSize === false) continue
      const wanted = Math.max(note.w, preferredNoteWidth(note.body))
      const natural = estimateNoteHeight(note.body, wanted)
      note.w = wanted
      note.h = Math.round(clamp(Math.max(note.h || 0, natural), 120, 620))
    }
    for (let index = 0; index < desk.notes.length; index += 1) {
      const note = desk.notes[index]
      if (!isCanvasNote(note)) continue
      if (!desk.notes.slice(0, index).filter(isCanvasNote).some((earlier) => overlaps(note.x, note.y, note.w, note.h, earlier))) continue
      const spot = placeNote(desk, note.w, note.h, note.id)
      note.x = spot.x
      note.y = spot.y
    }
  }
  return changed
}

/** Bounds for a desk object. Links stay short slips; photos and notes are taller. */
function shapeObject(note) {
  const kind = objectKind(note)
  let minW = 190, maxW = 560, minH = 120, maxH = 620
  if (kind === 'image') { minW = 180; maxW = 520; minH = 130; maxH = 620 }
  else if (kind === 'link' || kind === 'app') { minW = 220; maxW = 420; minH = 82; maxH = 180 }
  else if (kind === 'zone') { minW = 260; maxW = 1600; minH = 180; maxH = 1000 }
  else if (kind === 'stack') { minW = 220; maxW = 460; minH = 100; maxH = 280 }
  else if (kind === 'file') { minW = 240; maxW = 460; minH = 100; maxH = 260 }
  else if (kind === 'note') {
    const role = noteRole(note)
    if (role === 'compare') { minW = 320; maxW = 680; minH = 160; maxH = 760 }
    else if (role === 'receipt' || role === 'live') { minW = 300; maxW = 560; minH = 140; maxH = 760 }
    else if (role === 'clip') { minW = 280; maxW = 560; minH = 120; maxH = 720 }
  }
  const w = Math.round(clamp(Number(note.w), minW, maxW))
  const h = Math.round(clamp(Number(note.h), minH, maxH))
  return {
    ...note,
    x: Math.round(clamp(Number(note.x), -SCENE_LIMIT, SCENE_LIMIT - w)),
    y: Math.round(clamp(Number(note.y), -SCENE_LIMIT, SCENE_LIMIT - h)),
    w,
    h,
  }
}

export function createNote(desk, input = {}, by = 'user') {
  assertRoom(desk)
  const body = input.body === undefined ? '' : cleanBody(input.body)
  const color = cleanColor(input.color, 0)
  const autoSize = input.autoSize === undefined ? !Number.isFinite(input.w) : input.autoSize !== false
  const agent = by === 'agent'
  const draft = by === 'agent' && input.draft === true
  const at = nowIso()
  // New play roles are only ever created by their own creators; create-note
  // keeps its old behaviour and can never produce a malformed receipt or live page.
  const role = agent && ['note', 'outcome', 'doc', 'checklist'].includes(input.role) ? input.role : 'note'
  const origin = normalizeOrigin(input.origin)
  const note = {
    id: uid('n'), kind: 'note', body, color,
    x: 44, y: 88, w: Number.isFinite(input.w) ? input.w : 286, h: Number.isFinite(input.h) ? input.h : 200,
    by: agent ? 'agent' : 'user', createdAt: at, updatedAt: at, autoSize,
  }
  if (agent) note.role = role
  if (origin) note.origin = origin
  if (agent && typeof input.folded === 'boolean') note.folded = input.folded
  if (agent && role === 'outcome') note.outcome = normalizeOutcome(input.outcome, body)
  if (agent && role === 'checklist') note.checklist = normalizeChecklist(input.checklist, body)
  if (draft) {
    note.role = 'doc'
    note.draft = true
    note.draftSessionId = typeof input.draftSessionId === 'string' && input.draftSessionId !== '' ? input.draftSessionId : null
  }
  if (agent && role !== 'note' && typeof note.folded !== 'boolean') note.folded = !draft
  if (agent && role === 'note' && typeof note.folded !== 'boolean') note.folded = true
  if (autoSize) fitNoteSize(note)
  const spot = Number.isFinite(input.x) && Number.isFinite(input.y)
    ? { x: input.x, y: input.y }
    : placeNote(desk, note.w, note.h)
  Object.assign(note, spot)
  const shaped = shapeObject(note)
  desk.notes.push(shaped)
  return shaped
}

function cleanOutcomePoints(value) {
  const points = []
  for (const item of Array.isArray(value) ? value : []) {
    if (points.length >= MAX_OUTCOME_POINTS) break
    const text = cleanLine(item, MAX_OUTCOME_POINT)
    if (text !== '') points.push(text)
  }
  return points
}

function outcomeBody(title, result, points, detail) {
  const lines = [title, '', result]
  if (points.length > 0) lines.push('', ...points.map((point) => `· ${point}`))
  if (detail) lines.push('', detail)
  return lines.join('\n')
}

/**
 * Put a glanceable result card on the desk: title, one-line result, optional
 * points and details. Passing `noteId` revises that card in place.
 */
export function createOutcome(desk, input = {}, origin = null) {
  if (!desk) throw new Error('找不到这张桌子')
  const title = cleanLine(input.title, MAX_OUTCOME_TITLE)
  const result = cleanLine(input.result, MAX_OUTCOME_RESULT)
  if (title === '') throw new Error('成果卡需要一个标题')
  if (result === '') throw new Error('成果卡需要一句结果')
  const points = cleanOutcomePoints(input.points)
  const detail = cleanBlock(input.detail, MAX_OUTCOME_DETAIL)
  const body = outcomeBody(title, result, points, detail)
  const verdict = { result, ...(points.length > 0 ? { points } : {}), detail }
  const noteId = typeof input.noteId === 'string' ? input.noteId : ''
  if (noteId !== '') {
    const note = noteById(desk, noteId)
    if (!note || objectKind(note) !== 'note') throw new Error('找不到这张成果卡')
    if (note.by !== 'agent' || note.handoff || note.progress || noteRole(note) !== 'outcome') {
      throw new Error('只能更新 Agent 留在桌上的成果卡')
    }
    note.body = body
    note.outcome = verdict
    if (origin) note.origin = { ...(note.origin ?? {}), ...origin }
    note.updatedAt = nowIso()
    if (note.autoSize !== false) { fitNoteSize(note); makeRoomForNote(desk, note.id) }
    return note
  }
  return createNote(desk, {
    body, color: 4, role: 'outcome', outcome: verdict, folded: true,
    ...(origin ? { origin } : {}),
  }, 'agent')
}

function checklistBody(title, items) {
  return [title, '', ...items.map((item) => `${item.done ? '☑' : '☐'} ${item.text}`)].join('\n')
}

function cleanChecklistItems(value) {
  const items = []
  for (const raw of Array.isArray(value) ? value : []) {
    if (items.length >= MAX_CHECKLIST_ITEMS) break
    const text = cleanLine(typeof raw === 'string' ? raw : raw?.text, MAX_CHECKLIST_ITEM)
    if (text === '') continue
    items.push({ text, done: Boolean(raw && typeof raw === 'object' && raw.done === true) })
  }
  return items
}

/**
 * A short, checkable list on the desk. Passing `noteId` replaces its items in
 * place so an Agent can keep one list current instead of stacking copies.
 */
export function createChecklist(desk, input = {}, origin = null) {
  if (!desk) throw new Error('找不到这张桌子')
  const title = cleanLine(input.title, MAX_OUTCOME_TITLE)
  if (title === '') throw new Error('清单需要一个标题')
  const items = cleanChecklistItems(input.items)
  if (items.length === 0) throw new Error('清单至少需要一项')
  const body = checklistBody(title, items)
  const noteId = typeof input.noteId === 'string' ? input.noteId : ''
  if (noteId !== '') {
    const note = noteById(desk, noteId)
    if (!note || objectKind(note) !== 'note') throw new Error('找不到这张清单')
    if (note.by !== 'agent' || note.handoff || note.progress || noteRole(note) !== 'checklist') {
      throw new Error('只能更新 Agent 留在桌上的清单')
    }
    const prior = new Map(checklistItems(note).map((item) => [item.text, item.done]))
    const merged = items.map((item) => ({ ...item, done: prior.has(item.text) ? prior.get(item.text) : item.done }))
    note.body = body
    note.checklist = { items: merged }
    note.body = checklistBody(title, merged)
    if (origin) note.origin = { ...(note.origin ?? {}), ...origin }
    note.updatedAt = nowIso()
    if (note.autoSize !== false) { fitNoteSize(note); makeRoomForNote(desk, note.id) }
    return note
  }
  return createNote(desk, {
    body, color: 4, role: 'checklist', checklist: { items }, folded: true,
    ...(origin ? { origin } : {}),
  }, 'agent')
}

/** User (or Agent through the client) ticks one checklist row. */
export function toggleChecklistItem(desk, noteId, index, done) {
  const note = noteById(desk, noteId)
  if (!note || objectKind(note) !== 'note' || noteRole(note) !== 'checklist') throw new Error('找不到这张清单')
  const items = checklistItems(note).map((item) => ({ ...item }))
  const at = Number(index)
  if (!Number.isInteger(at) || at < 0 || at >= items.length) throw new Error('找不到这一项')
  if (typeof done === 'boolean') items[at].done = done
  else items[at].done = !items[at].done
  note.checklist = { ...(note.checklist ?? {}), items }
  note.body = checklistBody(noteTitle(note, MAX_OUTCOME_TITLE), items)
  note.updatedAt = nowIso()
  return note
}

/**
 * Turn what a conversation actually accomplished into a tangible handoff
 * paper on its workspace desk. One Session owns at most one handoff paper;
 * asking again rewrites that paper instead of stacking duplicates.
 */
export function writeHandoff(desk, input = {}, sessionId) {
  if (!desk) throw new Error('找不到这张桌子')
  if (typeof sessionId !== 'string' || sessionId === '') throw new Error('只有工作区里的对话才能写收工')
  const title = cleanLine(input.title, 60)
  const done = cleanHandoffList(input.done, MAX_HANDOFF_ITEMS)
  const decided = cleanHandoffList(input.decided, 2)
  const open = cleanHandoffList(input.open, 2)
  const next = cleanLine(input.next, MAX_HANDOFF_NEXT)
  if (done.length === 0) throw new Error('收工至少需要写一件做成的事；没有就如实说明，不要编造')
  if (next === '') throw new Error('收工需要写一个具体的下一步')
  const parts = [`收工 · ${title || '这一段'}`, '', '完成']
  for (const item of done) parts.push(`· ${item}`)
  if (decided.length > 0) {
    parts.push('', '决定')
    for (const item of decided) parts.push(`· ${item}`)
  }
  if (open.length > 0) {
    parts.push('', '未完成')
    for (const item of open) parts.push(`· ${item}`)
  }
  parts.push('', '下一步', next)
  const body = parts.join('\n')
  const now = nowIso()
  const structured = { sessionId, generatedAt: now, formatVersion: 3, title, done, decided, open, next }
  const existing = desk.notes.find((note) => objectKind(note) === 'note' && note.handoff?.sessionId === sessionId)
  if (existing) {
    existing.body = body
    existing.by = 'agent'
    existing.handoff = structured
    existing.origin = { ...(existing.origin ?? {}), sessionId }
    existing.updatedAt = now
    fitNoteSize(existing)
    makeRoomForNote(desk, existing.id)
    return existing
  }
  const note = createNote(desk, { body, color: 4, origin: { sessionId } }, 'agent')
  note.handoff = structured
  return note
}

function cleanHandoffList(value, limit = MAX_HANDOFF_ITEMS) {
  const out = []
  for (const item of Array.isArray(value) ? value : []) {
    if (out.length >= limit) break
    const text = cleanLine(item, MAX_HANDOFF_ITEM)
    if (text !== '') out.push(text)
  }
  return out
}

function progressDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

function progressBody(entries) {
  const lines = ['进展', '', '这张桌在往前走。']
  for (const entry of entries) {
    const text = entry.line || entry.title
    lines.push('', `${progressDate(entry.at) ? `${progressDate(entry.at)} · ` : ''}${text}`)
  }
  return lines.join('\n')
}

/**
 * Keep one quiet, living progress paper per workspace. A qualifying finished
 * task adds one entry; repeating the same task updates its entry in place.
 * This is a normal editable note with a `progress` marker, never a new type.
 */
export function recordProgressMilestone(desk, task, options = {}) {
  if (!desk || !task || task.status !== 'done') return null
  const at = typeof task.completedAt === 'string' ? task.completedAt : nowIso()
  const deliverable = task.deliverableNoteId ? noteById(desk, task.deliverableNoteId) : null
  const line = cleanLine(options.line, MAX_PROGRESS_LINE)
    || (deliverable && objectKind(deliverable) === 'note' ? noteTitle(deliverable, MAX_PROGRESS_LINE) : '')
  const entry = {
    taskId: task.id,
    title: cleanLine(task.title, 100) || '完成了一件事',
    summary: truncate(cleanLine(task.summary, 400), MAX_PROGRESS_SUMMARY),
    ...(line ? { line } : {}),
    at,
  }
  let note = desk.notes.find((item) => objectKind(item) === 'note' && item.progress)
  const entries = note && Array.isArray(note.progress?.entries) ? [...note.progress.entries] : []
  const existingIndex = entries.findIndex((item) => item.taskId === task.id)
  if (existingIndex >= 0) entries[existingIndex] = entry
  else entries.unshift(entry)
  const kept = entries.slice(0, MAX_PROGRESS_ENTRIES)
  const now = nowIso()
  const body = progressBody(kept)
  if (!note) {
    note = createNote(desk, { body, color: 4 }, 'agent')
  } else {
    note.body = body
    note.by = 'agent'
    note.updatedAt = now
    fitNoteSize(note)
    makeRoomForNote(desk, note.id)
  }
  note.progress = { entries: kept, updatedAt: now, version: 2 }
  return note
}

/**
 * The same gate used by desk_task_finish. The progress paper should stay
 * sparse: routine completions never reach it, while a visible capability or
 * complete delivery does. `milestone: true` is the Agent's explicit signal;
 * the fallback keeps a substantial multi-step outcome from disappearing just
 * because nobody called it a milestone.
 */
export function taskQualifiesForProgress(task, milestoneRequested) {
  if (!task || task.status !== 'done') return false
  if (milestoneRequested === true) return true
  const steps = Array.isArray(task.steps) ? task.steps : []
  const completed = steps.filter((step) => step.status === 'done' || step.status === 'skipped').length
  const summary = typeof task.summary === 'string' ? task.summary.trim() : ''
  return steps.length >= 3 && completed >= 3 && summary.length >= 24
    && (Boolean(task.deliverableNoteId) || summary.length >= 60)
}

/**
 * One-time backfill after this feature arrives: existing substantial completed
 * tasks deserve the same visibility as future ones. The persisted flag also
 * means a paper the user later deletes is not resurrected on every startup.
 */
export function seedProgressPapers(state) {
  let changed = false
  for (const desk of Object.values(state?.desks ?? {})) {
    if (!desk || desk.progressSeeded === true) continue
    desk.progressSeeded = true
    changed = true
    if (desk.notes.some((note) => objectKind(note) === 'note' && note.progress)) continue
    const outcomes = desk.tasks
      .filter((task) => taskQualifiesForProgress(task, false))
      .slice()
      .sort((a, b) => String(a.completedAt ?? a.updatedAt ?? '').localeCompare(String(b.completedAt ?? b.updatedAt ?? '')))
    for (const task of outcomes) recordProgressMilestone(desk, task)
  }
  return changed
}

/** A link card or an app entry: both open an http(s) URL, with different skin and glyph. */
export function createLink(desk, input = {}, by = 'user') {
  assertRoom(desk)
  const kind = input.kind === 'app' ? 'app' : 'link'
  const url = normalizeLinkUrl(input.url)
  const title = typeof input.title === 'string' && input.title.trim() !== ''
    ? input.title.trim().slice(0, 80)
    : linkHost(url)
  const w = Number.isFinite(input.w) ? input.w : 292
  const h = Number.isFinite(input.h) ? input.h : LINK_DEFAULT_HEIGHT
  const spot = Number.isFinite(input.x) && Number.isFinite(input.y)
    ? { x: input.x, y: input.y }
    : placeNote(desk, clamp(w, 220, 420), clamp(h, 82, 180))
  const at = nowIso()
  const link = shapeObject({
    id: uid('n'), kind, title: title || linkHost(url), url, ...spot, w, h,
    by: by === 'agent' ? 'agent' : 'user', createdAt: at, updatedAt: at,
  })
  desk.notes.push(link)
  return link
}

/** A photo-like picture on the desk. The bytes live in the Host's asset folder, not in state. */
export function createImage(desk, input = {}, by = 'user') {
  assertRoom(desk)
  if (!IMAGE_MIMES.includes(input.mime)) throw new Error('只支持 PNG、JPEG、WebP 和 GIF 图片')
  const naturalW = Math.round(Number(input.naturalW))
  const naturalH = Math.round(Number(input.naturalH))
  if (!Number.isFinite(naturalW) || !Number.isFinite(naturalH) || naturalW < 1 || naturalH < 1) throw new Error('图片尺寸无效')
  const safeW = clamp(naturalW, 1, 20000)
  const safeH = clamp(naturalH, 1, 20000)
  const ratio = safeW / safeH
  const autoW = ratio > 1.45 ? 300 : ratio < 0.82 ? 220 : 264
  const w = Number.isFinite(input.w) ? input.w : autoW
  const h = Number.isFinite(input.h)
    ? input.h
    : clamp(Math.round(74 + (w - 22) / ratio), 140, 460)
  const spot = Number.isFinite(input.x) && Number.isFinite(input.y)
    ? {
        x: Math.round(clamp(input.x, -SCENE_LIMIT, SCENE_LIMIT - w)),
        y: Math.round(clamp(input.y, -SCENE_LIMIT, SCENE_LIMIT - h)),
      }
    : placeNote(desk, clamp(w, 180, 520), clamp(h, 130, 620))
  const at = nowIso()
  let id = typeof input.id === 'string' && input.id !== '' && /^[a-zA-Z0-9_-]+$/.test(input.id) ? input.id : uid('n')
  while (desk.notes.some((n) => n.id === id)) id = uid('n')
  const image = shapeObject({
    id, kind: 'image',
    name: typeof input.name === 'string' && input.name.trim() !== '' ? input.name.trim().slice(0, 120) : '图片',
    mime: input.mime, naturalW: safeW, naturalH: safeH, ...spot, w, h,
    by: by === 'agent' ? 'agent' : 'user', createdAt: at, updatedAt: at,
  })
  desk.notes.push(image)
  return image
}

// ------------------------------------------------------- play paper creators

function requireDesk(desk) {
  if (!desk || typeof desk !== 'object' || !Array.isArray(desk.notes)) throw new Error('找不到这张桌子')
  return desk
}

/** Who put this paper down: explicit third argument first, then input.by, else the user. */
function paperAuthor(input, by) {
  if (by === 'agent' || by === 'user') return by
  return input?.by === 'agent' ? 'agent' : 'user'
}

/** Fit a new play paper, place it (or honour explicit x/y), bound it and push it. */
function addPlayPaper(desk, note, input = {}) {
  note.autoSize = true
  fitNoteSize(note)
  if (Number.isFinite(input.x) && Number.isFinite(input.y)) {
    note.x = input.x
    note.y = input.y
  } else {
    const spot = placeNote(desk, note.w, note.h)
    note.x = spot.x
    note.y = spot.y
  }
  const shaped = shapeObject(note)
  desk.notes.push(shaped)
  return shaped
}

function sentence(text) {
  const value = String(text ?? '').trim()
  return /[。！？!?…]$/.test(value) ? value : `${value}。`
}

export function createReceipt(desk, input = {}, by = 'user') {
  requireDesk(desk)
  assertRoom(desk)
  const author = paperAuthor(input, by)
  const title = cleanLine(input.title, MAX_RECEIPT_TITLE)
  if (title === '') throw new Error('回执需要一个标题')
  const rawKind = input.kind === undefined || input.kind === null || input.kind === '' ? 'decision' : input.kind
  if (!RECEIPT_KINDS.includes(rawKind)) throw new Error('回执类型无效')
  const kind = rawKind
  const prompt = cleanBlock(input.prompt, MAX_RECEIPT_PROMPT)
  let options = []
  if (kind === 'decision') {
    const labels = cleanReceiptLabels(input.options)
    if (labels.length < 2) throw new Error('拍板卡至少需要 2 个选项')
    if (labels.length > MAX_RECEIPT_OPTIONS) throw new Error(`拍板卡最多 ${MAX_RECEIPT_OPTIONS} 个选项`)
    options = receiptOptionsFromLabels(labels)
  }
  const sessionId = typeof input.sessionId === 'string' && input.sessionId.trim() !== ''
    ? input.sessionId.trim().slice(0, 160) : ''
  const at = nowIso()
  const body = prompt === '' ? title : `${title}\n\n${prompt}`
  const note = {
    id: uid('n'), kind: 'note', body, color: author === 'agent' ? 4 : 0,
    x: 44, y: 88, w: RECEIPT_WIDTH, h: 220,
    by: author, createdAt: at, updatedAt: at, role: 'receipt',
    receipt: {
      kind, status: 'open',
      ...(prompt ? { prompt } : {}),
      ...(options.length > 0 ? { options } : {}),
      ...(sessionId ? { sessionId } : {}),
      createdAt: at,
      ...(input.demo === true ? { demo: true } : {}),
    },
  }
  return addPlayPaper(desk, note, input)
}

/**
 * Record the user's answer on a receipt and compose the short message that
 * goes back to the conversation it came from.
 */
export function respondReceipt(desk, noteId, response = {}) {
  requireDesk(desk)
  const note = noteById(desk, String(noteId ?? ''))
  if (!note || objectKind(note) !== 'note' || noteRole(note) !== 'receipt' || !note.receipt) {
    throw new Error('找不到这张回执')
  }
  const receipt = note.receipt
  const action = response && typeof response === 'object' ? response.action : ''
  const at = nowIso()
  const title = noteTitle(note, MAX_RECEIPT_TITLE) || '回执'
  let replyText = ''
  if (receipt.kind === 'decision') {
    if (action !== 'choose' && action !== 'custom') throw new Error('拍板卡只能选择或另说一句')
    if (receipt.status !== 'open') throw new Error('这张回执已经拍过板了')
    if (action === 'choose') {
      const choiceId = typeof response.choiceId === 'string' ? response.choiceId : ''
      const option = (Array.isArray(receipt.options) ? receipt.options : []).find((item) => item.id === choiceId)
      if (!option) throw new Error('找不到这个选项')
      receipt.status = 'chosen'
      receipt.choiceId = option.id
      delete receipt.response
      replyText = `【拍板 · 《${title}》】我选了：「${option.label}」。请按这个继续。`
    } else {
      const text = cleanBlock(response.text, MAX_RECEIPT_RESPONSE)
      if (text === '') throw new Error('请写一句你的选择')
      receipt.status = 'chosen'
      delete receipt.choiceId
      receipt.response = text
      replyText = `【拍板 · 《${title}》】都不行：${sentence(text)}请按这个继续。`
    }
  } else {
    if (action !== 'accept' && action !== 'rework') throw new Error('签收条只能收下或再改改')
    if (action === 'accept') {
      receipt.status = 'accepted'
      delete receipt.response
      replyText = `【验收 · 《${title}》】我收下了。`
    } else {
      const text = cleanBlock(response.text, MAX_RECEIPT_RESPONSE)
      if (text === '') throw new Error('请写一句要改的地方')
      receipt.status = 'rework'
      delete receipt.choiceId
      receipt.response = text
      replyText = `【验收 · 《${title}》】再改改：${text}`
    }
  }
  receipt.decidedAt = at
  note.updatedAt = at
  if (note.autoSize !== false) fitNoteSize(note)
  return { note, replyText, sessionId: typeof receipt.sessionId === 'string' && receipt.sessionId !== '' ? receipt.sessionId : null }
}

function liveBodyWithTitle(title, rawBody) {
  const cleaned = String(rawBody ?? '').replace(/\r\n/g, '\n').trim()
  if (cleaned === '') return title
  return noteTitleFromBody(cleaned) === title ? cleaned : `${title}\n\n${cleaned}`
}

export function createLive(desk, input = {}, by = 'user') {
  requireDesk(desk)
  assertRoom(desk)
  const author = paperAuthor(input, by)
  const title = cleanLine(input.title, MAX_RECEIPT_TITLE)
  if (title === '') throw new Error('活页需要一个标题')
  const prompt = cleanBlock(input.prompt, MAX_LIVE_PROMPT)
  if (prompt === '') throw new Error('活页需要写清刷新要求')
  const rawCadence = input.cadence === undefined || input.cadence === null || input.cadence === '' ? 'manual' : input.cadence
  if (!LIVE_CADENCES.includes(rawCadence)) throw new Error('刷新频率无效')
  const cadence = rawCadence
  let time
  let weekday
  if (cadence !== 'manual') {
    if (input.time !== undefined && input.time !== null && input.time !== '') {
      if (!LIVE_TIME_RE.test(String(input.time))) throw new Error('刷新时间要写成 HH:MM')
      time = String(input.time)
    } else {
      time = DEFAULT_LIVE_TIME
    }
    if (cadence === 'weekly') {
      if (input.weekday !== undefined && input.weekday !== null && input.weekday !== '') {
        if (!Number.isInteger(input.weekday) || input.weekday < 0 || input.weekday > 6) throw new Error('星期几必须是 0 到 6')
        weekday = input.weekday
      } else {
        weekday = DEFAULT_LIVE_WEEKDAY
      }
    }
  }
  if (input.body !== undefined && typeof input.body !== 'string') throw new Error('活页内容必须是文字')
  const body = liveBodyWithTitle(title, input.body ?? '')
  if (body.length > MAX_LIVE_BODY) throw new Error(`活页内容太长了（最多 ${MAX_LIVE_BODY} 字）`)
  const sessionId = typeof input.sessionId === 'string' && input.sessionId.trim() !== ''
    ? input.sessionId.trim().slice(0, 160) : ''
  const at = nowIso()
  const note = {
    id: uid('n'), kind: 'note', body, color: author === 'agent' ? 4 : 0,
    x: 44, y: 88, w: LIVE_WIDTH, h: 220,
    by: author, createdAt: at, updatedAt: at, role: 'live',
    live: {
      prompt, cadence,
      ...(cadence !== 'manual' ? { time } : {}),
      ...(cadence === 'weekly' ? { weekday } : {}),
      auto: cadence !== 'manual' && input.auto !== false,
      updatedAt: at,
      createdAt: at,
      ...(sessionId ? { sessionId } : {}),
    },
  }
  return addPlayPaper(desk, note, input)
}

/** Write a fresh version into a live page, keeping up to five old bodies. */
export function updateLive(desk, noteId, input = {}) {
  requireDesk(desk)
  const note = noteById(desk, String(noteId ?? ''))
  if (!note || objectKind(note) !== 'note' || noteRole(note) !== 'live' || !note.live) throw new Error('找不到这张活页')
  if (typeof input?.body !== 'string') throw new Error('缺少新的活页内容')
  const rawBody = input.body.replace(/\r\n/g, '\n').trim()
  if (rawBody === '') throw new Error('活页内容不能为空')
  const title = noteTitleFromBody(note.body) || '活页'
  const nextBody = liveBodyWithTitle(title, rawBody)
  if (nextBody.length > MAX_LIVE_BODY) throw new Error(`活页内容太长了（最多 ${MAX_LIVE_BODY} 字）`)
  const live = note.live
  const at = nowIso()
  if (note.body !== nextBody) {
    const history = Array.isArray(live.history) ? [...live.history] : []
    history.push({ at: typeof live.updatedAt === 'string' && live.updatedAt !== '' ? live.updatedAt : at, body: note.body })
    live.history = history.slice(-MAX_LIVE_HISTORY)
  }
  live.updatedAt = at
  delete live.pendingAt
  note.body = nextBody
  note.updatedAt = at
  if (note.autoSize !== false) {
    fitNoteSize(note)
    makeRoomForNote(desk, note.id)
  }
  return note
}

function compareImage(input, desk, label) {
  const rawId = label === 'before' ? input.beforeImageId : input.afterImageId
  const id = typeof rawId === 'string' ? rawId.trim() : ''
  if (id === '') throw new Error('图片对照需要两张图片')
  const image = noteById(desk, id)
  if (!image || objectKind(image) !== 'image') throw new Error(label === 'before' ? '找不到改前图片' : '找不到改后图片')
  return image
}

export function createCompare(desk, input = {}, by = 'user') {
  requireDesk(desk)
  assertRoom(desk)
  const author = paperAuthor(input, by)
  const title = cleanLine(input.title, MAX_COMPARE_TITLE) || '前后对照'
  const rawBeforeId = typeof input.beforeImageId === 'string' ? input.beforeImageId.trim() : ''
  const rawAfterId = typeof input.afterImageId === 'string' ? input.afterImageId.trim() : ''
  const wantsImage = input.mode === 'image' || (input.mode !== 'text' && (rawBeforeId !== '' || rawAfterId !== ''))
  const at = nowIso()
  if (wantsImage) {
    const before = compareImage(input, desk, 'before')
    const after = compareImage(input, desk, 'after')
    const beforeLabel = cleanLine(input.beforeLabel, MAX_COMPARE_LABEL) || '改前'
    const afterLabel = cleanLine(input.afterLabel, MAX_COMPARE_LABEL) || '改后'
    const body = `${title}\n\n改前图：${before.name || '图片'}；改后图：${after.name || '图片'}`
    const note = {
      id: uid('n'), kind: 'note', body, color: author === 'agent' ? 4 : 0,
      x: 44, y: 88, w: COMPARE_IMAGE_WIDTH, h: 440,
      by: author, createdAt: at, updatedAt: at, role: 'compare',
      compare: { mode: 'image', beforeImageId: before.id, afterImageId: after.id, beforeLabel, afterLabel },
    }
    return addPlayPaper(desk, note, input)
  }
  if (typeof input.before !== 'string' || typeof input.after !== 'string') {
    throw new Error('文字对照需要「改前」和「改后」两段文字')
  }
  const before = input.before.replace(/\r\n/g, '\n').trim()
  const after = input.after.replace(/\r\n/g, '\n').trim()
  if (before === '' || after === '') throw new Error('文字对照需要「改前」和「改后」两段文字')
  if (before.length > MAX_COMPARE_SIDE || after.length > MAX_COMPARE_SIDE) {
    throw new Error(`对照文字太长了（每侧最多 ${MAX_COMPARE_SIDE} 字）`)
  }
  const beforeLabel = cleanLine(input.beforeLabel, MAX_COMPARE_LABEL) || '改前'
  const afterLabel = cleanLine(input.afterLabel, MAX_COMPARE_LABEL) || '改后'
  const body = `${title}\n\n改前\n${before}\n\n改后\n${after}`
  const note = {
    id: uid('n'), kind: 'note', body, color: author === 'agent' ? 4 : 0,
    x: 44, y: 88, w: COMPARE_TEXT_WIDTH, h: 280,
    by: author, createdAt: at, updatedAt: at, role: 'compare',
    compare: { mode: 'text', before, after, beforeLabel, afterLabel },
  }
  return addPlayPaper(desk, note, input)
}

export function createClip(desk, input = {}, by = 'user') {
  requireDesk(desk)
  assertRoom(desk)
  const author = paperAuthor(input, by)
  const quote = typeof input.quote === 'string' ? input.quote.replace(/\r\n/g, '\n').trim() : ''
  if (quote === '') throw new Error('剪报需要一段引文')
  if (quote.length > MAX_CLIP_QUOTE) throw new Error(`引文太长了（最多 ${MAX_CLIP_QUOTE} 字）`)
  const sessionId = typeof input.sessionId === 'string' && input.sessionId.trim() !== '' ? input.sessionId.trim().slice(0, 160) : ''
  const noteId = typeof input.noteId === 'string' && input.noteId.trim() !== '' ? input.noteId.trim().slice(0, 160) : ''
  let url = ''
  if (typeof input.url === 'string' && input.url.trim() !== '') {
    try { url = normalizeLinkUrl(input.url) } catch { throw new Error('来源网址无效') }
  }
  let sourceKind = CLIP_SOURCE_KINDS.includes(input.sourceKind) ? input.sourceKind : ''
  if (sourceKind === '') sourceKind = sessionId ? 'session' : url ? 'link' : noteId ? 'note' : 'manual'
  const sourceLabel = cleanLine(input.sourceLabel, MAX_CLIP_SOURCE)
  const at = nowIso()
  const note = {
    id: uid('n'), kind: 'note', body: quote, color: author === 'agent' ? 4 : 0,
    x: 44, y: 88, w: CLIP_WIDTH, h: 180,
    by: author, createdAt: at, updatedAt: at, role: 'clip',
    clip: {
      ...(sourceLabel ? { sourceLabel } : {}),
      sourceKind,
      ...(sessionId ? { sessionId } : {}),
      ...(url ? { url } : {}),
      ...(noteId ? { noteId } : {}),
    },
  }
  return addPlayPaper(desk, note, input)
}

/** An empty (or pre-filled) scratch note: user-owned plain paper that never stays. */
export function createScratch(desk, input = {}) {
  requireDesk(desk)
  assertRoom(desk)
  if (input.body !== undefined && typeof input.body !== 'string') throw new Error('草稿内容必须是文字')
  const body = input.body === undefined ? '' : cleanBody(input.body)
  const color = cleanColor(input.color, 0)
  const at = nowIso()
  const note = {
    id: uid('n'), kind: 'note', body, color,
    x: 44, y: 88, w: 286, h: 220,
    by: 'user', createdAt: at, updatedAt: at, role: 'note', scratch: true,
  }
  return addPlayPaper(desk, note, input)
}

export function createStack(desk, input = {}, by = undefined) {
  requireDesk(desk)
  assertRoom(desk)
  const author = paperAuthor(input, by)
  const title = cleanLine(input.title, MAX_STACK_TITLE) || '一叠'
  let color
  if (input.color !== undefined && input.color !== null) {
    if (!Number.isInteger(input.color) || input.color < 0 || input.color >= NOTE_COLORS) {
      throw new Error(`颜色必须是 0 到 ${NOTE_COLORS - 1} 的整数`)
    }
    color = input.color
  }
  const wanted = Array.isArray(input.noteIds) ? input.noteIds : []
  const members = []
  for (const id of wanted) {
    if (members.length >= MAX_STACK_MEMBERS) break
    if (typeof id !== 'string' || id === '' || members.some((note) => note.id === id)) continue
    const candidate = noteById(desk, id)
    if (!candidate) continue
    const kind = objectKind(candidate)
    if (kind === 'zone' || kind === 'stack') continue
    if (!isCanvasNote(candidate) || candidate.stackedInto) continue
    members.push(candidate)
  }
  if (members.length === 0) throw new Error('一叠至少需要一张纸')
  const id = uid('n')
  const at = nowIso()
  for (const member of members) member.stackedInto = id
  const w = Math.round(clamp(Number.isFinite(input.w) ? input.w : 300, 220, 460))
  const h = Math.round(clamp(Number.isFinite(input.h) ? input.h : 150, 100, 280))
  const spot = Number.isFinite(input.x) && Number.isFinite(input.y) ? { x: input.x, y: input.y } : placeNote(desk, w, h)
  const stack = shapeObject({
    id, kind: 'stack', title, noteIds: members.map((note) => note.id),
    ...spot, w, h,
    ...(color !== undefined ? { color } : {}),
    by: author, createdAt: at, updatedAt: at,
  })
  desk.notes.push(stack)
  return stack
}

/** Take a stack apart: its member papers come back to the canvas, the stack card goes away. */
export function unstack(desk, stackId) {
  requireDesk(desk)
  const stack = noteById(desk, String(stackId ?? ''))
  if (!stack || objectKind(stack) !== 'stack') throw new Error('找不到这一叠')
  for (const note of desk.notes) {
    if (note.stackedInto === stack.id) delete note.stackedInto
  }
  desk.notes = desk.notes.filter((note) => note.id !== stack.id)
  purgeObjectLinks(desk, stack.id)
  return stack
}

export function createZone(desk, input = {}, by = undefined) {
  requireDesk(desk)
  assertRoom(desk)
  const author = paperAuthor(input, by)
  const title = cleanLine(input.title, MAX_ZONE_TITLE) || '新桌区'
  let color = 0
  if (input.color !== undefined && input.color !== null) {
    if (!Number.isInteger(input.color) || input.color < 0 || input.color > MAX_ZONE_COLOR) {
      throw new Error(`桌区颜色必须是 0 到 ${MAX_ZONE_COLOR} 的整数`)
    }
    color = input.color
  }
  const w = Math.round(clamp(Number.isFinite(input.w) ? input.w : 560, 260, 1600))
  const h = Math.round(clamp(Number.isFinite(input.h) ? input.h : 380, 180, 1000))
  const spot = Number.isFinite(input.x) && Number.isFinite(input.y) ? { x: input.x, y: input.y } : placeNote(desk, w, h)
  const at = nowIso()
  const zone = shapeObject({
    id: uid('n'), kind: 'zone', title, color, ...spot, w, h,
    by: author, createdAt: at, updatedAt: at,
  })
  desk.notes.push(zone)
  return zone
}

/** A file card: metadata only. The Host validates and reads the workspace file; the store never touches disk. */
export function createFile(desk, input = {}, by = undefined) {
  requireDesk(desk)
  assertRoom(desk)
  const author = paperAuthor(input, by)
  const path = normalizeFilePath(input.path)
  if (path === '') throw new Error('文件路径无效')
  const name = cleanFileName(input.name) || cleanFileName(path.slice(path.lastIndexOf('/') + 1)) || '文件'
  const ext = cleanFileExt(input.ext, name)
  const size = Number.isFinite(Number(input.size)) ? Math.max(0, Math.round(Number(input.size))) : 0
  const preview = typeof input.preview === 'string' ? input.preview.replace(/\r\n/g, '\n').slice(0, MAX_FILE_PREVIEW) : ''
  const at = nowIso()
  const mtime = typeof input.mtime === 'string' && input.mtime !== '' ? input.mtime : at
  const w = Math.round(clamp(Number.isFinite(input.w) ? input.w : 300, 240, 460))
  const h = Math.round(clamp(Number.isFinite(input.h) ? input.h : 150, 100, 260))
  const spot = Number.isFinite(input.x) && Number.isFinite(input.y) ? { x: input.x, y: input.y } : placeNote(desk, w, h)
  const file = shapeObject({
    id: uid('n'), kind: 'file', path, name, ext, size, mtime, preview, ...spot, w, h,
    by: author, createdAt: at, updatedAt: at,
  })
  desk.notes.push(file)
  return file
}

/** Stamp or dog-ear a paper. `null` clears one mark; an empty result drops `marks` entirely. */
export function setMarks(desk, noteId, patch = {}) {
  requireDesk(desk)
  const note = noteById(desk, String(noteId ?? ''))
  if (!note) throw new Error('找不到这件物品')
  if (objectKind(note) !== 'note') throw new Error('只有纸才能盖章或折角')
  if (!patch || typeof patch !== 'object') throw new Error('无效的操作')
  const marks = { ...(note.marks ?? {}) }
  if (patch.stamp !== undefined) {
    if (patch.stamp === null || patch.stamp === '') delete marks.stamp
    else if (STAMP_IDS.includes(patch.stamp)) marks.stamp = patch.stamp
    else throw new Error('找不到这个印章')
  }
  if (patch.corner !== undefined) {
    if (patch.corner === null || patch.corner === '') delete marks.corner
    else if (CORNER_IDS.includes(patch.corner)) marks.corner = patch.corner
    else throw new Error('找不到这个折角')
  }
  if (Object.keys(marks).length > 0) note.marks = marks
  else delete note.marks
  note.updatedAt = nowIso()
  return note
}

export function setReminder(desk, noteId, input = {}) {
  requireDesk(desk)
  const note = noteById(desk, String(noteId ?? ''))
  if (!note) throw new Error('找不到这件物品')
  if (objectKind(note) !== 'note') throw new Error('只有纸才能设约定')
  const rawAt = input && typeof input === 'object' ? input.at : undefined
  const date = rawAt instanceof Date ? rawAt : typeof rawAt === 'string' ? new Date(rawAt) : null
  if (!date || Number.isNaN(date.getTime())) throw new Error('约定时间无效')
  const reminder = { at: date.toISOString() }
  const text = cleanLine(input.text, MAX_REMINDER_TEXT)
  if (text !== '') reminder.text = text
  reminder.done = false
  note.reminder = reminder
  note.updatedAt = nowIso()
  return note
}

export function ackReminder(desk, noteId) {
  requireDesk(desk)
  const note = noteById(desk, String(noteId ?? ''))
  if (!note) throw new Error('找不到这件物品')
  if (objectKind(note) !== 'note' || !note.reminder) throw new Error('这张纸没有约定')
  if (note.reminder.done !== true) {
    const at = nowIso()
    note.reminder.done = true
    note.reminder.doneAt = at
    note.updatedAt = at
  }
  return note
}

export function clearReminder(desk, noteId) {
  requireDesk(desk)
  const note = noteById(desk, String(noteId ?? ''))
  if (!note) throw new Error('找不到这件物品')
  if (objectKind(note) !== 'note') throw new Error('只有纸才能设约定')
  if (note.reminder) {
    delete note.reminder
    note.updatedAt = nowIso()
  }
  return note
}

/**
 * Is a recurring live page due for its next refresh? The most recent
 * scheduled moment must be newer than `updatedAt`, so a manual refresh also
 * postpones the next automatic one.
 */
export function liveIsDue(live, now = new Date()) {
  if (!live || typeof live !== 'object') return false
  if (live.cadence !== 'daily' && live.cadence !== 'weekly') return false
  if (live.auto === false) return false
  const at = now instanceof Date ? now : new Date(now)
  if (Number.isNaN(at.getTime())) return false
  const time = LIVE_TIME_RE.test(String(live.time ?? '')) ? live.time : DEFAULT_LIVE_TIME
  const [hour, minute] = time.split(':').map(Number)
  const occurrence = new Date(at.getFullYear(), at.getMonth(), at.getDate(), hour, minute, 0, 0)
  if (live.cadence === 'weekly') {
    const weekday = Number.isInteger(live.weekday) && live.weekday >= 0 && live.weekday <= 6 ? live.weekday : DEFAULT_LIVE_WEEKDAY
    occurrence.setDate(occurrence.getDate() - ((at.getDay() - weekday + 7) % 7))
    if (occurrence.getTime() > at.getTime()) occurrence.setDate(occurrence.getDate() - 7)
  } else if (occurrence.getTime() > at.getTime()) {
    occurrence.setDate(occurrence.getDate() - 1)
  }
  const updatedAt = Date.parse(String(live.updatedAt ?? ''))
  return occurrence.getTime() > (Number.isNaN(updatedAt) ? 0 : updatedAt)
}

// ---------------------------------------------- scratch / stack / ref helpers

/** Drop dangling links for one removed object: refs, task deliverables and memory sources. */
function purgeObjectLinks(desk, noteId) {
  for (const [sessionId, ids] of Object.entries(desk.refs ?? {})) {
    const next = ids.filter((id) => id !== noteId)
    if (next.length > 0) desk.refs[sessionId] = next
    else delete desk.refs[sessionId]
  }
  for (const task of desk.tasks ?? []) {
    if (task.deliverableNoteId === noteId) task.deliverableNoteId = null
  }
  if (Array.isArray(desk.memory)) {
    desk.memory = desk.memory.filter((entry) => !(entry.source && entry.source.kind === 'object' && entry.source.id === noteId))
  }
}

/** Remove every scratch paper on one desk, keeping stacks consistent. Returns how many went. */
function purgeDeskScratch(desk) {
  const targets = desk.notes.filter((note) => objectKind(note) === 'note' && note.scratch === true)
  if (targets.length === 0) return 0
  const targetIds = new Set(targets.map((note) => note.id))
  const at = nowIso()
  const dropStacks = new Set()
  for (const stack of desk.notes) {
    if (objectKind(stack) !== 'stack') continue
    const current = Array.isArray(stack.noteIds) ? stack.noteIds : []
    const kept = current.filter((id) => !targetIds.has(id))
    if (kept.length === current.length) continue
    stack.noteIds = kept
    stack.updatedAt = at
    if (kept.length === 0) dropStacks.add(stack.id)
  }
  const removeIds = new Set([...targetIds, ...dropStacks])
  desk.notes = desk.notes.filter((note) => !removeIds.has(note.id))
  for (const id of removeIds) purgeObjectLinks(desk, id)
  return targets.length
}

/** Clear every scratch paper on every desk (active and archived). Returns how many went. */
export function purgeScratchNotes(state) {
  let removed = 0
  const desks = [...Object.values(state?.desks ?? {}), ...Object.values(state?.archivedDesks ?? {})]
  for (const desk of desks) {
    if (!desk || typeof desk !== 'object' || !Array.isArray(desk.notes)) continue
    removed += purgeDeskScratch(desk)
  }
  return removed
}

/** Resolve reference targets: a stack expands to its member papers, never the stack card itself. */
function expandRefIds(desk, ids) {
  const out = []
  const add = (id) => { if (!out.includes(id)) out.push(id) }
  for (const rawId of Array.isArray(ids) ? ids : []) {
    if (typeof rawId !== 'string' || rawId === '') continue
    const note = noteById(desk, rawId)
    if (!note) continue
    if (objectKind(note) === 'stack') {
      for (const memberId of Array.isArray(note.noteIds) ? note.noteIds : []) {
        const member = noteById(desk, memberId)
        if (!member) continue
        const kind = objectKind(member)
        if (kind === 'zone' || kind === 'stack') continue
        add(memberId)
      }
    } else {
      add(rawId)
    }
  }
  return out
}

/** Append references to a session, deduped, keeping the last MAX_REFS_PER_SESSION. */
function appendRefIds(desk, sessionId, ids) {
  if (!desk.refs || typeof desk.refs !== 'object') desk.refs = {}
  const current = Array.isArray(desk.refs[sessionId]) ? desk.refs[sessionId] : []
  const merged = [...current]
  for (const id of ids) if (!merged.includes(id)) merged.push(id)
  const next = merged.slice(-MAX_REFS_PER_SESSION)
  if (next.length === current.length && next.every((id, index) => id === current[index])) return
  if (next.length > 0) desk.refs[sessionId] = next
  else delete desk.refs[sessionId]
}

/** Per-role body cap used when a paper's text is edited through update-note. */
function roleBodyLimit(note) {
  const role = noteRole(note)
  if (role === 'live') return MAX_LIVE_BODY
  if (role === 'clip') return MAX_CLIP_QUOTE
  if (role === 'compare') return MAX_COMPARE_BODY
  if (role === 'receipt') return MAX_RECEIPT_BODY
  return MAX_NOTE_BODY
}

function cleanRoleBody(note, value) {
  if (typeof value !== 'string') throw new Error('body must be a string')
  const max = roleBodyLimit(note)
  if (value.length > max) {
    throw new Error(max === MAX_NOTE_BODY ? `便签太长了（最多 ${MAX_NOTE_BODY} 字）` : `内容太长了（最多 ${max} 字）`)
  }
  return value
}

const PATCH_KEYS = ['body', 'color', 'x', 'y', 'w', 'h']

/** Apply one UI or tool operation in place. Workspace membership is checked by the Host. */
export function applyOp(state, op) {
  if (!op || typeof op !== 'object' || typeof op.type !== 'string') throw new Error('无效的操作')
  const workspaceId = typeof op.workspaceId === 'string' ? op.workspaceId : ''
  const required = (create = false) => {
    if (workspaceId === '') throw new Error('缺少工作区身份')
    const desk = create ? ensureDesk(state, workspaceId) : deskById(state, workspaceId)
    if (!desk) throw new Error('找不到这个工作区的桌面')
    return desk
  }
  switch (op.type) {
    case 'set-active-workspace': {
      if (workspaceId === '') throw new Error('缺少工作区身份')
      state.activeWorkspaceId = workspaceId
      return state
    }
    case 'set-workspace-icon': {
      if (workspaceId === '') throw new Error('缺少工作区身份')
      const rawIcon = op.iconId !== undefined ? op.iconId : op.icon
      if (rawIcon === undefined || rawIcon === null || rawIcon === '' || rawIcon === 'default') {
        const desk = deskById(state, workspaceId)
        if (desk) {
          delete desk.icon
          delete desk.iconColor
        }
        return state
      }
      const icon = normalizeWorkspaceIcon(rawIcon)
      if (!icon) throw new Error('找不到这个工作区图标')
      if (icon.startsWith('glyph:')) {
        const colorId = op.colorId
        const iconColor = colorId === undefined || colorId === null || colorId === ''
          ? null
          : normalizeWorkspaceTone(colorId)
        if (colorId !== undefined && colorId !== null && colorId !== '' && iconColor === null) {
          throw new Error('找不到这个工作区图标颜色')
        }
        const desk = ensureDesk(state, workspaceId)
        desk.icon = icon
        if (iconColor) desk.iconColor = iconColor
        else delete desk.iconColor
      } else {
        const desk = ensureDesk(state, workspaceId)
        desk.icon = icon
        delete desk.iconColor
      }
      return state
    }
    case 'create-note': {
      const desk = required(true)
      createNote(desk, { ...op, draft: op.draft === true, draftSessionId: op.draftSessionId }, op.by === 'agent' ? 'agent' : 'user')
      return state
    }
    case 'create-link': {
      const desk = required(true)
      createLink(desk, { title: op.title, url: op.url, kind: op.app === true || op.kind === 'app' ? 'app' : 'link' }, 'user')
      return state
    }
    case 'update-note': {
      const desk = required()
      const note = noteById(desk, op.noteId)
      if (!note) throw new Error('找不到这件物品')
      const kind = objectKind(note)
      const patch = op.patch && typeof op.patch === 'object' ? op.patch : {}
      const appendGiven = op.append !== undefined
      if (kind === 'file') {
        if (patch.body !== undefined || patch.color !== undefined || patch.title !== undefined || patch.name !== undefined || appendGiven) {
          throw new Error('文件卡不能改名字或正文')
        }
      } else if (kind === 'zone' || kind === 'stack') {
        if (patch.body !== undefined || patch.color !== undefined || appendGiven) throw new Error('桌区和一叠不能当便签改字')
      } else if (kind !== 'note' && (patch.body !== undefined || patch.color !== undefined || appendGiven)) {
        throw new Error(kind === 'image' ? '图片没有可改的文字' : '链接和应用入口不能当便签改字')
      }
      let changed = false
      let bodyChanged = false
      if (kind === 'note') {
        if (patch.autoSize !== undefined) {
          if (typeof patch.autoSize !== 'boolean') throw new Error('autoSize must be a boolean')
          note.autoSize = patch.autoSize
          changed = true
        } else if (patch.w !== undefined || patch.h !== undefined) {
          // An old client may resize without sending the flag; a manual resize
          // always takes the paper off automatic sizing.
          note.autoSize = false
        }
        if (patch.folded !== undefined) {
          if (typeof patch.folded !== 'boolean') throw new Error('folded must be a boolean')
          note.folded = patch.folded
          changed = true
        }
        for (const key of PATCH_KEYS) {
          if (patch[key] === undefined) continue
          if (key === 'body') { note.body = cleanRoleBody(note, patch.body); bodyChanged = true }
          else if (key === 'color') note.color = cleanColor(patch.color, note.color)
          else if (Number.isFinite(patch[key])) note[key] = patch[key]
          else throw new Error(`${key} must be a number`)
          changed = true
        }
      } else {
        // Zones and stacks only let their title change; file cards only move and resize.
        if ((kind === 'zone' || kind === 'stack') && patch.title !== undefined) {
          if (typeof patch.title !== 'string') throw new Error('title must be a string')
          const title = cleanLine(patch.title, kind === 'zone' ? MAX_ZONE_TITLE : MAX_STACK_TITLE)
          if (title === '') throw new Error('标题不能为空')
          if (note.title !== title) { note.title = title; changed = true }
        }
        for (const key of ['x', 'y', 'w', 'h']) {
          if (patch[key] === undefined) continue
          if (!Number.isFinite(patch[key])) throw new Error(`${key} must be a number`)
          note[key] = patch[key]
          changed = true
        }
      }
      if (!changed) return state
      // Append keeps the note as a growing piece of paper: one body, not history.
      if (op.append !== undefined) {
        note.body = cleanRoleBody(note, note.body + (typeof op.append === 'string' ? op.append : ''))
        bodyChanged = true
      }
      // A hand edit at the desk takes the page over from an Agent draft.
      if (kind === 'note' && patch.body !== undefined && note.draft) {
        delete note.draft
        delete note.draftSessionId
      }
      if (kind === 'note' && note.autoSize !== false
        && (bodyChanged || patch.autoSize === true || patch.folded !== undefined)) {
        fitNoteSize(note)
        makeRoomForNote(desk, note.id)
      }
      Object.assign(note, shapeObject(note))
      note.updatedAt = nowIso()
      return state
    }
    case 'toggle-checklist': {
      const desk = required()
      toggleChecklistItem(desk, String(op.noteId ?? ''), op.index, typeof op.done === 'boolean' ? op.done : undefined)
      return state
    }
    case 'delete-note': {
      const desk = required()
      const index = desk.notes.findIndex((n) => n.id === op.noteId)
      if (index < 0) throw new Error('找不到这件物品')
      const target = desk.notes[index]
      const kind = objectKind(target)
      const at = nowIso()
      const dropStacks = new Set()
      if (kind === 'stack') {
        // Deleting a stack is "taking the clip off": members come back to the canvas.
        for (const note of desk.notes) {
          if (note.stackedInto === target.id) delete note.stackedInto
        }
      } else {
        for (const stack of desk.notes) {
          if (objectKind(stack) !== 'stack') continue
          const current = Array.isArray(stack.noteIds) ? stack.noteIds : []
          if (target.stackedInto !== stack.id && !current.includes(target.id)) continue
          stack.noteIds = current.filter((id) => id !== target.id)
          stack.updatedAt = at
          if (stack.noteIds.length === 0) dropStacks.add(stack.id)
        }
      }
      const removeIds = new Set([target.id, ...dropStacks])
      desk.notes = desk.notes.filter((note) => !removeIds.has(note.id))
      for (const id of removeIds) purgeObjectLinks(desk, id)
      return state
    }
    case 'archive-note': {
      const desk = required()
      const note = noteById(desk, String(op.noteId ?? ''))
      if (!note || objectKind(note) !== 'note') throw new Error('找不到这张纸')
      if (!isCanvasNote(note)) throw new Error('这张纸不在画布上')
      note.archivedAt = nowIso()
      note.updatedAt = note.archivedAt
      return state
    }
    case 'restore-note': {
      const desk = required()
      const note = noteById(desk, String(op.noteId ?? ''))
      if (!note || objectKind(note) !== 'note') throw new Error('找不到这张纸')
      if (!note.archivedAt) throw new Error('这张纸没有被收起')
      delete note.archivedAt
      const spot = placeNote(desk, note.w, note.h, note.id)
      note.x = spot.x
      note.y = spot.y
      Object.assign(note, shapeObject(note))
      note.updatedAt = nowIso()
      return state
    }
    case 'tidy-desk': {
      const desk = required()
      const at = nowIso()
      for (const note of desk.notes) {
        if (objectKind(note) !== 'note' || !isCanvasNote(note)) continue
        if (note.by === 'agent' && isFoldedNote(note)) {
          note.archivedAt = at
          note.updatedAt = at
        }
      }
      return state
    }
    case 'add-ref': {
      const desk = required()
      const sessionId = String(op.sessionId ?? '')
      if (sessionId === '') throw new Error('缺少对话身份')
      const note = noteById(desk, String(op.noteId ?? ''))
      if (!note) throw new Error('找不到这件物品')
      // A stack stands for its members: never pin the stack card itself to a conversation.
      appendRefIds(desk, sessionId, expandRefIds(desk, [note.id]))
      return state
    }
    case 'remove-ref': {
      const desk = required()
      const sessionId = String(op.sessionId ?? '')
      const noteId = String(op.noteId ?? '')
      const next = (desk.refs[sessionId] ?? []).filter((id) => id !== noteId)
      if (next.length > 0) desk.refs[sessionId] = next
      else delete desk.refs[sessionId]
      return state
    }
    case 'clear-refs': {
      const desk = required()
      delete desk.refs[String(op.sessionId ?? '')]
      return state
    }
    case 'remember': {
      const text = typeof op.text === 'string' ? op.text.trim() : ''
      if (text === '') throw new Error('要记住的内容不能为空')
      if (text.length > MAX_MEMORY_TEXT) throw new Error(`要记住的内容太长了（最多 ${MAX_MEMORY_TEXT} 字）`)
      if (!Array.isArray(state.memories)) state.memories = []
      if (state.memories.some((m) => m.text === text)) return state
      state.memories.push({ id: uid('m'), text, createdAt: nowIso() })
      if (state.memories.length > MAX_MEMORIES) state.memories.splice(0, state.memories.length - MAX_MEMORIES)
      return state
    }
    case 'forget-memory': {
      const index = (state.memories ?? []).findIndex((m) => m.id === op.id)
      if (index < 0) throw new Error('找不到这条记忆')
      state.memories.splice(index, 1)
      return state
    }
    case 'forget-desk-memory': {
      const desk = required()
      if (!forgetDeskMemory(desk, String(op.id ?? ''))) throw new Error('找不到这条桌面记忆')
      return state
    }
    case 'restore-desk-memory': {
      const desk = required()
      restoreDeskMemory(desk, op.entry)
      return state
    }
    case 'move-task-paper': {
      const desk = required()
      const task = taskById(desk, String(op.taskId ?? ''))
      if (!task) throw new Error('找不到这个任务')
      if (Number.isFinite(op.x) && Number.isFinite(op.y)) {
        task.paper = {
          x: Math.round(clamp(op.x, -SCENE_LIMIT, SCENE_LIMIT - 80)),
          y: Math.round(clamp(op.y, -SCENE_LIMIT, SCENE_LIMIT - 80)),
        }
      }
      return state
    }
    case 'hide-task-paper': {
      const desk = required()
      const task = taskById(desk, String(op.taskId ?? ''))
      if (!task) throw new Error('找不到这个任务')
      task.paperHidden = true
      return state
    }
    case 'show-task-paper': {
      const desk = required()
      const task = taskById(desk, String(op.taskId ?? ''))
      if (!task) throw new Error('找不到这个任务')
      task.paperHidden = false
      return state
    }
    case 'delete-task': {
      const desk = required()
      deleteTask(desk, String(op.taskId ?? ''))
      return state
    }
    // -------------------------------------------------------- play papers
    case 'respond-receipt': {
      const desk = required()
      respondReceipt(desk, String(op.noteId ?? ''), { action: op.action, choiceId: op.choiceId, text: op.text })
      return state
    }
    case 'create-receipt': {
      const desk = required(true)
      createReceipt(desk, op, op.by === 'agent' ? 'agent' : 'user')
      return state
    }
    case 'create-live': {
      const desk = required(true)
      createLive(desk, op, op.by === 'agent' ? 'agent' : 'user')
      return state
    }
    case 'update-live': {
      const desk = required()
      updateLive(desk, String(op.noteId ?? ''), { body: op.body })
      return state
    }
    case 'create-compare': {
      const desk = required(true)
      createCompare(desk, op, op.by === 'agent' ? 'agent' : 'user')
      return state
    }
    case 'create-clip': {
      const desk = required(true)
      createClip(desk, op, op.by === 'agent' ? 'agent' : 'user')
      return state
    }
    case 'create-stack': {
      const desk = required(true)
      createStack(desk, op, op.by === 'agent' ? 'agent' : 'user')
      return state
    }
    case 'unstack': {
      const desk = required()
      unstack(desk, String(op.noteId ?? ''))
      return state
    }
    case 'create-zone': {
      const desk = required(true)
      createZone(desk, op, op.by === 'agent' ? 'agent' : 'user')
      return state
    }
    case 'create-scratch': {
      const desk = required(true)
      createScratch(desk, op)
      return state
    }
    case 'keep-scratch': {
      const desk = required()
      const note = noteById(desk, String(op.noteId ?? ''))
      if (!note || objectKind(note) !== 'note' || note.scratch !== true) throw new Error('找不到这张草稿纸')
      delete note.scratch
      note.updatedAt = nowIso()
      return state
    }
    case 'purge-scratch': {
      const desk = required()
      purgeDeskScratch(desk)
      return state
    }
    case 'set-marks': {
      const desk = required()
      setMarks(desk, String(op.noteId ?? ''), op.marks && typeof op.marks === 'object' ? op.marks : {})
      return state
    }
    case 'set-reminder': {
      const desk = required()
      setReminder(desk, String(op.noteId ?? ''), { at: op.at, text: op.text })
      return state
    }
    case 'ack-reminder': {
      const desk = required()
      ackReminder(desk, String(op.noteId ?? ''))
      return state
    }
    case 'clear-reminder': {
      const desk = required()
      clearReminder(desk, String(op.noteId ?? ''))
      return state
    }
    case 'add-refs': {
      const desk = required()
      const sessionId = String(op.sessionId ?? '')
      if (sessionId === '') throw new Error('缺少对话身份')
      if (!Array.isArray(op.noteIds) || op.noteIds.length === 0) throw new Error('缺少要引用的纸')
      const ids = expandRefIds(desk, op.noteIds)
      if (ids.length === 0) throw new Error('找不到要引用的纸')
      appendRefIds(desk, sessionId, ids)
      return state
    }
    default:
      throw new Error(`未知操作：${op.type}`)
  }
}
