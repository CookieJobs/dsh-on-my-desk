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
export const NOTE_COLORS = 5
export const MAX_NOTE_BODY = 40000
export const MAX_MEMORY_TEXT = 1200
export const MAX_REFS_PER_SESSION = 16
export const MAX_MEMORIES = 200
export const OBJECT_KINDS = ['note', 'link', 'app', 'image']
export const IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export const MAX_OBJECTS_PER_DESK = 200
export const MAX_LINK_URL = 2000
export const MAX_DRAFT_APPEND = 800
export const LINK_DEFAULT_HEIGHT = 112
export const MAX_HANDOFF_ITEMS = 8
export const MAX_HANDOFF_ITEM = 220
export const MAX_HANDOFF_NEXT = 420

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
  return { workspaceId, notes: [], refs: {}, tasks: [], memory: [] }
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
    const common = {
      id: n.id,
      kind,
      x: Number.isFinite(n.x) ? n.x : 60,
      y: Number.isFinite(n.y) ? n.y : 96,
      w: Number.isFinite(n.w) ? n.w : (kind === 'image' ? 264 : kind === 'note' ? 286 : 292),
      h: Number.isFinite(n.h) ? n.h : (kind === 'image' ? 238 : kind === 'note' ? 210 : LINK_DEFAULT_HEIGHT),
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
    } else {
      const note = {
        ...common,
        body: typeof n.body === 'string' ? n.body.slice(0, MAX_NOTE_BODY) : '',
        color: Number.isInteger(n.color) ? clamp(n.color, 0, NOTE_COLORS - 1) : 0,
      }
      if (n.draft === true) {
        note.draft = true
        note.draftSessionId = typeof n.draftSessionId === 'string' ? n.draftSessionId : null
      }
      const handoff = normalizeHandoff(n.handoff)
      if (handoff) note.handoff = handoff
      notes.push(note)
    }
  }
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
  return { workspaceId, notes, refs, tasks, memory: normalizeDeskMemory(source.memory) }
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

function normalizeHandoff(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.sessionId !== 'string' || raw.sessionId === '') return null
  return {
    sessionId: raw.sessionId,
    generatedAt: typeof raw.generatedAt === 'string' ? raw.generatedAt : nowIso(),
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
      x: clamp(Math.round(raw.paper.x), 0, SCENE_WIDTH - 60),
      y: clamp(Math.round(raw.paper.y), 0, SCENE_HEIGHT - 60),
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
    task.paper = { x: clamp(Math.round(input.paper.x), 0, SCENE_WIDTH - 60), y: clamp(Math.round(input.paper.y), 0, SCENE_HEIGHT - 60) }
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
      if (!note || objectKind(note) !== 'note') throw new Error('交付物必须是一张仍在桌上的便签')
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
  const text = `完成了任务《${task.title}》${summary ? `：${summary}` : ''}${deliverable ? `\n交付物：《${noteTitle(deliverable, 40)}》` : ''}`
  addDeskMemory(desk, {
    text: text.slice(0, MAX_MEMORY_ENTRY_TEXT),
    tags: ['任务'],
    source: { kind: 'task', id: task.id, title: task.title, sessionId: task.sessionId },
  })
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
  const now = nowIso()
  if (source && (source.kind === 'object' || source.kind === 'task') && source.id) {
    const existing = desk.memory.find((entry) => entry.source && entry.source.kind === source.kind && entry.source.id === source.id)
    if (existing) {
      existing.text = text
      if (tags.length > 0) existing.tags = tags
      existing.source = { ...existing.source, ...source }
      existing.updatedAt = now
      return existing
    }
  }
  const same = desk.memory.find((entry) => entry.text === text)
  if (same) {
    for (const tag of tags) if (!same.tags.includes(tag) && same.tags.length < MAX_MEMORY_TAGS) same.tags.push(tag)
    if (source && !same.source) same.source = source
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
    const haystack = `${entry.text} ${(entry.tags ?? []).join(' ')} ${entry.source?.title ?? ''}`.toLowerCase()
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
  state.desks[targetWorkspaceId] = {
    workspaceId: targetWorkspaceId,
    notes: archived.notes,
    refs: archived.refs,
    tasks: archived.tasks,
    memory: archived.memory,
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

export function noteTitle(note, max = 26) {
  const kind = objectKind(note)
  if (kind === 'link' || kind === 'app') return truncate(note.title || linkHost(note.url) || (kind === 'app' ? '应用入口' : '链接'), max)
  if (kind === 'image') return truncate(note.name || '图片', max)
  const line = String(note.body ?? '').split('\n').map((s) => s.trim()).find((s) => s !== '')
  if (!line) return '空白便签'
  const plain = line.replace(/^#{1,6}\s*/, '').replace(/^[《「【]\s*/, '').replace(/\s*[》」】]$/, '')
  return truncate(plain, max)
}

/** Human label for any desk object (used by references, manifests and look). */
export function objectSummary(note, max = 90) {
  const kind = objectKind(note)
  if (kind === 'link' || kind === 'app') return truncate(note.url ?? '', max)
  if (kind === 'image') return `${note.naturalW ?? '?'}×${note.naturalH ?? '?'}`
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
export function placeNote(desk, w, h) {
  const top = 88
  const maxY = Math.max(top, Math.min(SCENE_HEIGHT - h, SCENE_HEIGHT - 60))
  for (let y = top; y <= maxY; y += 24) {
    for (let x = 44; x <= 486; x += 24) {
      if (!desk.notes.some((n) => overlaps(x, y, w, h, n))) return { x, y }
    }
  }
  const i = desk.notes.length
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

/** Bounds for a desk object. Links stay short slips; photos and notes are taller. */
function shapeObject(note) {
  const kind = objectKind(note)
  let minW = 190, maxW = 560, minH = 120, maxH = 620
  if (kind === 'image') { minW = 180; maxW = 520; minH = 130; maxH = 620 }
  else if (kind === 'link' || kind === 'app') { minW = 220; maxW = 420; minH = 82; maxH = 180 }
  return {
    ...note,
    x: Math.round(clamp(Number(note.x), 0, SCENE_WIDTH - 60)),
    y: Math.round(clamp(Number(note.y), 0, SCENE_HEIGHT - 60)),
    w: Math.round(clamp(Number(note.w), minW, maxW)),
    h: Math.round(clamp(Number(note.h), minH, maxH)),
  }
}

export function createNote(desk, input = {}, by = 'user') {
  assertRoom(desk)
  const body = input.body === undefined ? '' : cleanBody(input.body)
  const color = cleanColor(input.color, 0)
  const w = Number.isFinite(input.w) ? input.w : 286
  const draft = by === 'agent' && input.draft === true
  const h = Number.isFinite(input.h)
    ? input.h
    : draft
      ? Math.max(300, Math.min(460, estimateNoteHeight(body, w)))
      : Math.max(120, Math.min(520, estimateNoteHeight(body, w)))
  const spot = Number.isFinite(input.x) && Number.isFinite(input.y)
    ? { x: input.x, y: input.y }
    : placeNote(desk, w, h)
  const at = nowIso()
  const note = shapeObject({
    id: uid('n'), kind: 'note', body, color, ...spot, w, h,
    by: by === 'agent' ? 'agent' : 'user', createdAt: at, updatedAt: at,
  })
  if (draft) {
    note.draft = true
    note.draftSessionId = typeof input.draftSessionId === 'string' && input.draftSessionId !== '' ? input.draftSessionId : null
  }
  desk.notes.push(note)
  return note
}

/**
 * Turn what a conversation actually accomplished into a tangible handoff
 * paper on its workspace desk. One Session owns at most one handoff paper;
 * asking again rewrites that paper instead of stacking duplicates.
 */
export function writeHandoff(desk, input = {}, sessionId) {
  if (!desk) throw new Error('找不到这张桌子')
  if (typeof sessionId !== 'string' || sessionId === '') throw new Error('只有工作区里的对话才能写收工纸')
  const title = cleanLine(input.title, 60)
  const done = cleanHandoffList(input.done)
  const decided = cleanHandoffList(input.decided)
  const open = cleanHandoffList(input.open)
  const next = cleanLine(input.next, MAX_HANDOFF_NEXT)
  if (done.length === 0) throw new Error('收工纸至少需要写一件做成的事；没有就如实说明，不要编造')
  if (next === '') throw new Error('收工纸需要写一个具体的下一步')
  const parts = [`收工纸 · ${title || '这一段'}`, '', '做成的事']
  for (const item of done) parts.push(`· ${item}`)
  if (decided.length > 0) {
    parts.push('', '定下的事')
    for (const item of decided) parts.push(`· ${item}`)
  }
  if (open.length > 0) {
    parts.push('', '还没完')
    for (const item of open) parts.push(`· ${item}`)
  }
  parts.push('', '下一步', next)
  const body = parts.join('\n')
  const now = nowIso()
  const existing = desk.notes.find((note) => objectKind(note) === 'note' && note.handoff?.sessionId === sessionId)
  if (existing) {
    existing.body = body
    existing.by = 'agent'
    existing.handoff = { sessionId, generatedAt: now }
    existing.updatedAt = now
    existing.h = Math.round(Math.min(620, Math.max(existing.h, 240, estimateNoteHeight(body, existing.w))))
    return existing
  }
  const note = createNote(desk, { body, color: 4 }, 'agent')
  note.handoff = { sessionId, generatedAt: now }
  return note
}

function cleanHandoffList(value) {
  const out = []
  for (const item of Array.isArray(value) ? value : []) {
    if (out.length >= MAX_HANDOFF_ITEMS) break
    const text = cleanLine(item, MAX_HANDOFF_ITEM)
    if (text !== '') out.push(text)
  }
  return out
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
    ? { x: input.x, y: input.y }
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
      if (kind !== 'note' && (patch.body !== undefined || patch.color !== undefined || op.append !== undefined)) {
        throw new Error(kind === 'image' ? '图片没有可改的文字' : '链接和应用入口不能当便签改字')
      }
      let changed = false
      for (const key of PATCH_KEYS) {
        if (patch[key] === undefined) continue
        if (key === 'body') note.body = cleanBody(patch.body)
        else if (key === 'color') note.color = cleanColor(patch.color, note.color)
        else if (Number.isFinite(patch[key])) note[key] = patch[key]
        else throw new Error(`${key} must be a number`)
        changed = true
      }
      if (!changed) return state
      // Append keeps the note as a growing piece of paper: one body, not history.
      if (op.append !== undefined) {
        note.body = cleanBody(note.body + (typeof op.append === 'string' ? op.append : ''))
      }
      // A hand edit at the desk takes the page over from an Agent draft.
      if (kind === 'note' && patch.body !== undefined && note.draft) {
        delete note.draft
        delete note.draftSessionId
      }
      Object.assign(note, shapeObject(note))
      note.updatedAt = nowIso()
      return state
    }
    case 'delete-note': {
      const desk = required()
      const index = desk.notes.findIndex((n) => n.id === op.noteId)
      if (index < 0) throw new Error('找不到这件物品')
      desk.notes.splice(index, 1)
      for (const [sessionId, ids] of Object.entries(desk.refs ?? {})) {
        const next = ids.filter((id) => id !== op.noteId)
        if (next.length > 0) desk.refs[sessionId] = next
        else delete desk.refs[sessionId]
      }
      for (const task of desk.tasks ?? []) {
        if (task.deliverableNoteId === op.noteId) task.deliverableNoteId = null
      }
      if (Array.isArray(desk.memory)) {
        desk.memory = desk.memory.filter((entry) => !(entry.source && entry.source.kind === 'object' && entry.source.id === op.noteId))
      }
      return state
    }
    case 'add-ref': {
      const desk = required()
      const sessionId = String(op.sessionId ?? '')
      if (sessionId === '') throw new Error('缺少对话身份')
      const note = noteById(desk, String(op.noteId ?? ''))
      if (!note) throw new Error('找不到这件物品')
      const current = desk.refs[sessionId] ?? []
      if (!current.includes(note.id)) desk.refs[sessionId] = [...current, note.id].slice(-MAX_REFS_PER_SESSION)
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
    case 'move-task-paper': {
      const desk = required()
      const task = taskById(desk, String(op.taskId ?? ''))
      if (!task) throw new Error('找不到这个任务')
      if (Number.isFinite(op.x) && Number.isFinite(op.y)) {
        task.paper = {
          x: Math.round(clamp(op.x, 0, SCENE_WIDTH - 80)),
          y: Math.round(clamp(op.y, 0, SCENE_HEIGHT - 80)),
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
    default:
      throw new Error(`未知操作：${op.type}`)
  }
}
