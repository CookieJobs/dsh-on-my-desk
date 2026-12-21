import test from 'node:test'
import assert from 'node:assert/strict'

import {
  STATE_VERSION, applyOp, archiveDesk, createImage, createLink, createNote, deskById, ensureDesk,
  linkHost, normalizeState, noteExcerpt, noteTitle, objectKind, objectSummary, placeNote, seedState,
  addDeskMemory, createTask, deleteTask, failTask, finishTask, restoreArchivedDesk, retryTask, searchDeskMemory, taskById,
  taskPaperHeight, taskPaperVisible, updateTaskStep, waitTask, writeHandoff,
} from '../lib/store.js'

const WS = 'ws-daily'
const WS2 = 'ws-product'

function dailyState() {
  const state = seedState()
  const daily = ensureDesk(state, WS)
  createNote(daily, { body: '下次打开时\n\n昨天摊开的草稿还在。' }, 'user')
  return { state, daily }
}

test('seed state has no plugin-owned desk list; DSH workspaces are the only source', () => {
  const state = seedState()
  assert.equal(state.version, STATE_VERSION)
  assert.deepEqual(state.desks, {})
  assert.deepEqual(state.archivedDesks, {})
  assert.equal(state.activeWorkspaceId, null)
  assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(state))), state)
})

test('normalizeState is v5-only and never mistakes prototype desks for workspaces', () => {
  assert.equal(normalizeState(null), null)
  assert.equal(normalizeState({ version: 4, desks: [{ id: 'daily', name: '日常' }] }), null)
  assert.equal(normalizeState({ version: STATE_VERSION, desks: [] }), null)
  assert.equal(normalizeState({ version: STATE_VERSION, desks: 'nope' }), null)
  const empty = normalizeState({ version: STATE_VERSION, desks: {}, activeWorkspaceId: null })
  assert.deepEqual(empty, seedState())
})

test('a desk is lazily created per native WorkspaceId and normalized with its id', () => {
  const state = seedState()
  assert.equal(deskById(state, WS), undefined)
  const desk = ensureDesk(state, WS)
  assert.equal(desk.workspaceId, WS)
  assert.deepEqual(desk.notes, [])
  assert.equal(ensureDesk(state, WS), desk)
  assert.throws(() => ensureDesk(state, ''), /工作区/)

  applyOp(state, { type: 'create-note', workspaceId: WS2, body: '另一张桌' })
  assert.equal(deskById(state, WS2).notes.length, 1)
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(deskById(restored, WS2).workspaceId, WS2)
  assert.equal(deskById(restored, WS2).notes[0].body, '另一张桌')
})

test('note create, edit and delete are scoped by workspaceId; old desk-management ops are gone', () => {
  const { state, daily } = dailyState()
  const note = applyOp(state, { type: 'create-note', workspaceId: WS, body: '标题行\n正文' }).desks[WS].notes.at(-1)
  assert.equal(note.by, 'user')
  assert.equal(noteTitle(note), '标题行')
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: note.id, patch: { body: '新标题\n新正文', color: 3 } })
  assert.equal(note.body, '新标题\n新正文')
  assert.equal(note.color, 3)
  applyOp(state, { type: 'delete-note', workspaceId: WS, noteId: note.id })
  assert.equal(daily.notes.some((n) => n.id === note.id), false)
  assert.throws(() => applyOp(state, { type: 'update-note', workspaceId: WS, noteId: 'missing', patch: { body: 'x' } }), /找不到/)
  assert.throws(() => applyOp(state, { type: 'create-desk', name: '周末' }), /未知操作/)
  assert.throws(() => applyOp(state, { type: 'rename-desk', workspaceId: WS, name: 'x' }), /未知操作/)
  assert.throws(() => applyOp(state, { type: 'delete-desk', workspaceId: WS }), /未知操作/)
  assert.throws(() => applyOp(state, { type: 'set-active-desk', deskId: WS }), /未知操作/)
})

test('active tab is only a workspace id, not a copy of the workspace record', () => {
  const state = seedState()
  applyOp(state, { type: 'set-active-workspace', workspaceId: WS2 })
  assert.equal(state.activeWorkspaceId, WS2)
  assert.throws(() => applyOp(state, { type: 'set-active-workspace' }), /工作区/)
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(restored.activeWorkspaceId, WS2)
})

test('a desk can handle several session-owned objects without a plugin session ledger', () => {
  const state = seedState()
  const daily = ensureDesk(state, WS)
  daily.sessionIds = ['should-not-be-used']
  daily.activeSessionId = 'should-not-be-used'
  const note = createNote(daily, { body: '引用测试' }, 'user')
  applyOp(state, { type: 'add-ref', workspaceId: WS, sessionId: 'new-native-session', noteId: note.id })
  assert.deepEqual(daily.refs['new-native-session'], [note.id])
  assert.throws(() => applyOp(state, { type: 'add-ref', workspaceId: WS, sessionId: '', noteId: note.id }), /对话/)
  assert.equal(createTask(daily, { title: '来自原生工作区会话', steps: ['第一步'] }, 'new-native-session').sessionId, 'new-native-session')
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(restored.desks[WS].sessionIds, undefined)
  assert.equal(restored.desks[WS].activeSessionId, undefined)
  assert.deepEqual(restored.desks[WS].refs['new-native-session'], [note.id])
})

test('a new note lands without covering an existing note and stays in bounds', () => {
  const { daily } = dailyState()
  const fresh = createNote(daily, { body: '另一张便签' }, 'agent')
  for (const other of daily.notes) {
    if (other.id === fresh.id) continue
    const overlaps = fresh.x < other.x + other.w && fresh.x + fresh.w > other.x
      && fresh.y < other.y + other.h && fresh.y + fresh.h > other.y
    assert.equal(overlaps, false, `overlaps ${other.id}`)
  }
  assert.equal(fresh.by, 'agent')
  for (let i = 0; i < 20; i += 1) createNote(daily, { body: `n${i}` })
  for (const note of daily.notes) {
    assert.ok(note.x >= 0 && note.x <= 1120 - 60)
    assert.ok(note.y >= 0 && note.y <= 760 - 60)
  }
  const desk = { notes: [] }
  const spot = placeNote(desk, 286, 212)
  assert.ok(spot.x >= 44 && spot.y >= 88)
})

test('notes reject invalid colour and oversized content', () => {
  const { state } = dailyState()
  assert.throws(() => applyOp(state, { type: 'create-note', workspaceId: WS, body: 'x', color: 99 }))
  assert.throws(() => applyOp(state, { type: 'create-note', workspaceId: WS, body: 'x'.repeat(40001) }))
})

test('references are per session, dedupe, survive normalize, and disappear with their note', () => {
  const { state, daily } = dailyState()
  const note = daily.notes[0]
  applyOp(state, { type: 'add-ref', workspaceId: WS, sessionId: 's1', noteId: note.id })
  applyOp(state, { type: 'add-ref', workspaceId: WS, sessionId: 's1', noteId: note.id })
  applyOp(state, { type: 'add-ref', workspaceId: WS, sessionId: 's2', noteId: note.id })
  assert.deepEqual(daily.refs.s1, [note.id])
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.deepEqual(restored.desks[WS].refs.s1, [note.id])
  applyOp(restored, { type: 'remove-ref', workspaceId: WS, sessionId: 's1', noteId: note.id })
  assert.equal(restored.desks[WS].refs.s1, undefined)
  assert.deepEqual(restored.desks[WS].refs.s2, [note.id])
  applyOp(restored, { type: 'delete-note', workspaceId: WS, noteId: note.id })
  assert.equal(restored.desks[WS].refs.s2, undefined)
})

test('normalizeState keeps valid refs only and drops unusable memories', () => {
  const { state, daily } = dailyState()
  daily.refs = { s1: [daily.notes[0].id, 'ghost-note'], s2: ['ghost-note'] }
  state.memories = [{ id: 'm1', text: ' 记住这个 ' }, { text: '' }, { id: 'm1', text: '重复 id' }, null]
  const fixed = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.deepEqual(fixed.desks[WS].refs.s1, [daily.notes[0].id])
  assert.equal(fixed.desks[WS].refs.s2, undefined)
  assert.equal(fixed.memories.length, 2)
  assert.equal(fixed.memories[0].text, '记住这个')
  assert.notEqual(fixed.memories[0].id, fixed.memories[1].id)
})

test('global remember is shared across workspaces and can be forgotten', () => {
  const state = seedState()
  applyOp(state, { type: 'remember', text: '  我习惯先看材料再提问  ' })
  applyOp(state, { type: 'remember', text: '我习惯先看材料再提问' })
  assert.equal(state.memories.length, 1)
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(restored.memories.length, 1)
  applyOp(restored, { type: 'forget-memory', id: restored.memories[0].id })
  assert.equal(restored.memories.length, 0)
  assert.throws(() => applyOp(restored, { type: 'remember', text: '   ' }))
})

test('links and app entries are typed paper with validated URLs and geometry', () => {
  const { state, daily } = dailyState()
  const link = createLink(daily, { url: 'example.com/docs', title: '  设计参考  ' })
  assert.equal(link.kind, 'link')
  assert.equal(link.url, 'https://example.com/docs')
  assert.equal(link.title, '设计参考')
  assert.equal(noteTitle(link), '设计参考')
  assert.equal(objectSummary(link), 'https://example.com/docs')
  const app = createLink(daily, { url: 'https://www.figma.com/files', kind: 'app' })
  assert.equal(app.kind, 'app')
  assert.equal(app.title, 'figma.com')
  assert.equal(linkHost(app.url), 'figma.com')
  assert.throws(() => createLink(daily, { url: 'javascript:alert(1)' }))
  assert.throws(() => createLink(daily, { url: 'not a url' }))
  assert.throws(() => applyOp(state, { type: 'update-note', workspaceId: WS, noteId: link.id, patch: { body: 'x' } }))
  assert.throws(() => applyOp(state, { type: 'update-note', workspaceId: WS, noteId: app.id, patch: { color: 2 } }))
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: link.id, patch: { x: 12, y: 34, w: 900, h: 20 } })
  assert.equal(link.x, 12)
  assert.equal(link.w, 420)
  assert.equal(link.h, 82)
  applyOp(state, { type: 'create-link', workspaceId: WS, url: 'https://example.org/a', title: '', app: true })
  assert.equal(daily.notes.at(-1).kind, 'app')
  assert.equal(daily.notes.at(-1).title, 'example.org')
})

test('images are placed as paper objects while bytes stay outside state; refs accept every kind', () => {
  const { state, daily } = dailyState()
  const image = createImage(daily, { name: ' 白板.png ', mime: 'image/png', naturalW: 1200, naturalH: 800 })
  assert.equal(image.kind, 'image')
  assert.equal(image.name, '白板.png')
  assert.equal(noteTitle(image), '白板.png')
  assert.equal(objectSummary(image), '1200×800')
  assert.ok(image.w === 300 && image.h >= 140)
  assert.equal(image.h, 259, 'picture auto height follows the 36px bar, 36px caption and 10px gutters')
  assert.throws(() => createImage(daily, { name: 'x', mime: 'image/svg+xml', naturalW: 10, naturalH: 10 }))
  const link = createLink(daily, { url: 'https://example.com', title: 'Example' })
  applyOp(state, { type: 'add-ref', workspaceId: WS, sessionId: 's1', noteId: image.id })
  applyOp(state, { type: 'add-ref', workspaceId: WS, sessionId: 's1', noteId: link.id })
  assert.deepEqual(daily.refs.s1, [image.id, link.id])
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  const rdesk = deskById(restored, WS)
  assert.equal(rdesk.notes.find((n) => n.id === image.id).naturalW, 1200)
  assert.deepEqual(rdesk.refs.s1, [image.id, link.id])
  applyOp(restored, { type: 'delete-note', workspaceId: WS, noteId: link.id })
  assert.deepEqual(rdesk.refs.s1, [image.id])
  applyOp(restored, { type: 'delete-note', workspaceId: WS, noteId: image.id })
  assert.equal(rdesk.refs.s1, undefined)
})

test('drafts round-trip, carry their writer session, and a hand edit releases the page', () => {
  const { state, daily } = dailyState()
  const draft = createNote(daily, { body: '第一版功能清单', color: 4, draft: true, draftSessionId: 's1' }, 'agent')
  assert.equal(draft.draft, true)
  assert.equal(draft.draftSessionId, 's1')
  assert.ok(draft.h >= 300)
  assert.equal(draft.h, 300, 'a fresh long-writing sheet still opens at the 300px minimum')
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  const rdraft = deskById(restored, WS).notes.find((n) => n.id === draft.id)
  assert.equal(rdraft.draft, true)
  applyOp(restored, { type: 'update-note', workspaceId: WS, noteId: draft.id, patch: { body: '我改过的标题\n正文' } })
  assert.equal(rdraft.draft, undefined)
  assert.equal(rdraft.draftSessionId, undefined)
  assert.equal(noteExcerpt(rdraft, 5), '我改过的标…')
})

test('normalization keeps valid paper objects and drops unsafe links or non-raster images', () => {
  const { state, daily } = dailyState()
  for (const note of Object.values(state.desks).flatMap((d) => d.notes)) delete note.kind
  daily.notes.push({ id: 'bad-link', kind: 'link', url: 'javascript:alert(1)', title: 'x' })
  daily.notes.push({ id: 'bad-img', kind: 'image', mime: 'image/svg+xml', naturalW: 10, naturalH: 10, name: 'x.svg' })
  const fixed = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(fixed.desks[WS].notes.find((n) => n.kind === 'note').kind, 'note')
  assert.equal(fixed.desks[WS].notes.some((n) => n.id === 'bad-link'), false)
  assert.equal(fixed.desks[WS].notes.some((n) => n.id === 'bad-img'), false)
})

test('desk memory is isolated by workspace, source-keyed, searchable and forgettable', () => {
  const { state, daily } = dailyState()
  const product = ensureDesk(state, WS2)
  const a = addDeskMemory(daily, { text: '发布前先冻结文案，等设计确认。', tags: ['发布', '流程'], source: { kind: 'conversation', title: '发布讨论', sessionId: 's1' } })
  const b = addDeskMemory(daily, { text: 'Launch checklist lives in Notion.', tags: ['release'], source: { kind: 'manual' } })
  assert.equal(addDeskMemory(daily, { text: '发布前先冻结文案，等设计确认。' }).id, a.id, 'exact text dedupes')
  const first = addDeskMemory(daily, { text: '图片里是一张晨光山景。', source: { kind: 'object', id: 'n-img', title: '晨光.png' } })
  const again = addDeskMemory(daily, { text: '图片是一幅晨光山景，有太阳和湖。', source: { kind: 'object', id: 'n-img', title: '晨光.png' } })
  assert.equal(again.id, first.id, 'same object source updates in place')
  assert.equal(product.memory.length, 0, 'memory is scoped to one workspace desk')
  assert.ok(searchDeskMemory(daily, '发布 文案')[0].score > 0)
  assert.equal(searchDeskMemory(product, '发布').length, 0)
  assert.equal(searchDeskMemory(daily, 'notion')[0].entry.id, b.id)
  assert.equal(searchDeskMemory(daily, 'release checklist')[0].entry.id, b.id)
  assert.equal(searchDeskMemory(daily, 'zzzz-no-such-term').length, 0)
  applyOp(state, { type: 'forget-desk-memory', workspaceId: WS, id: a.id })
  assert.equal(daily.memory.some((entry) => entry.id === a.id), false)
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(deskById(restored, WS).memory.length, daily.memory.length)
  assert.equal(deskById(restored, WS2).memory.length, 0)
})

test('real tasks: one conversation owns several; steps, waiting, finish and deliverable reset', () => {
  const { state, daily } = dailyState()
  assert.throws(() => createTask(daily, { title: '   ' }, 's1'), /标题/)
  const first = createTask(daily, { title: '发布准备', brief: '把发布前的材料整理齐', steps: ['整理清单', '写公告', '复盘'] }, 's1')
  assert.equal(first.status, 'running')
  assert.equal(first.sessionId, 's1')
  assert.deepEqual(first.steps.map((step) => step.status), ['active', 'pending', 'pending'])
  assert.equal(first.paperHidden, false)
  assert.ok(first.paper.x >= 0 && first.paper.y >= 0)
  assert.ok(taskPaperHeight(first) >= 150)
  const second = createTask(daily, { title: '另一条线', steps: ['只在对话里推进'] }, 's1')
  assert.equal(daily.tasks.length, 2)
  assert.notDeepEqual(first.paper, second.paper)
  updateTaskStep(daily, first.id, { index: 1, status: 'done', note: '清单已确认' })
  assert.equal(first.steps[0].status, 'done')
  assert.equal(first.steps[1].status, 'active')
  waitTask(daily, first.id, '公告先发内部还是外部？')
  assert.equal(first.status, 'waiting')
  assert.equal(taskPaperVisible(first, daily), true)
  updateTaskStep(daily, first.id, { index: 2, status: 'done' })
  assert.equal(first.status, 'running')
  assert.equal(first.waitingQuestion, null)
  updateTaskStep(daily, first.id, { index: 3, status: 'failed', note: '渠道没有确认' })
  assert.equal(first.status, 'failed')
  assert.throws(() => finishTask(daily, first.id, { deliverableNoteId: 'missing' }), /便签/)
  const deliverable = createNote(daily, { body: '发布公告\n\n周五上午十点发布。' }, 'agent')
  finishTask(daily, first.id, { summary: '公告定稿，等发布。', deliverableNoteId: deliverable.id })
  assert.equal(first.status, 'done')
  assert.equal(first.deliverableNoteId, deliverable.id)
  assert.equal(taskPaperVisible(first, daily), true)
  assert.ok(daily.memory.some((entry) => entry.source?.kind === 'task' && entry.source.id === first.id))
  assert.throws(() => updateTaskStep(daily, first.id, { index: 1, status: 'active' }), /已经收尾/)
  const doneAlone = createTask(daily, { title: '顺手收尾' }, 's1')
  finishTask(daily, doneAlone.id, { summary: '无交付物的短任务' })
  assert.equal(taskPaperVisible(doneAlone, daily), false)
  updateTaskStep(daily, second.id, { index: 1, status: 'failed', note: '超时' })
  assert.equal(second.status, 'failed')
  assert.throws(() => failTask(daily, doneAlone.id, '不让已完成的失败'), /已经收尾/)
})

test('task retry, paper controls, deliverable cleanup and normalization round-trip', () => {
  const { state, daily } = dailyState()
  const task = createTask(daily, { title: '跟进设计稿', steps: ['收初稿', '对细节', '定稿'] }, 's1')
  updateTaskStep(daily, task.id, { index: 1, status: 'done' })
  updateTaskStep(daily, task.id, { index: 2, status: 'failed', note: '等设计师回复' })
  retryTask(daily, task.id)
  assert.equal(task.status, 'running')
  assert.equal(task.attempts, 2)
  assert.deepEqual(task.steps.map((step) => step.status), ['done', 'active', 'pending'])
  applyOp(state, { type: 'hide-task-paper', workspaceId: WS, taskId: task.id })
  assert.equal(taskPaperVisible(task, daily), false)
  applyOp(state, { type: 'show-task-paper', workspaceId: WS, taskId: task.id })
  assert.equal(taskPaperVisible(task, daily), true)
  applyOp(state, { type: 'move-task-paper', workspaceId: WS, taskId: task.id, x: 120.4, y: 250.6 })
  assert.deepEqual(task.paper, { x: 120, y: 251 })
  updateTaskStep(daily, task.id, { addStep: '发布定稿' })
  assert.equal(task.steps.length, 4)
  const note = createNote(daily, { body: '设计定稿\n\n黑暗模式版。' }, 'agent')
  finishTask(daily, task.id, { summary: '定稿完成。', deliverableNoteId: note.id })
  applyOp(state, { type: 'delete-note', workspaceId: WS, noteId: note.id })
  assert.equal(task.deliverableNoteId, null)
  assert.equal(taskPaperVisible(task, daily), false)
  assert.equal(daily.tasks.some((entry) => entry.id === task.id), true)
  deleteTask(daily, task.id)
  assert.equal(taskById(daily, task.id), undefined)
})

test('task normalization keeps nonempty session owners, clamps values and rejects junk', () => {
  const { state, daily } = dailyState()
  const kept = createTask(daily, { title: '保留的任务', steps: ['第一步', '第二步'], paper: { x: 700, y: 90 } }, 's1')
  updateTaskStep(daily, kept.id, { index: 1, status: 'done' })
  const second = createTask(daily, { title: '等待确认的任务' }, 's1')
  waitTask(daily, second.id, '继续吗？')
  const raw = JSON.parse(JSON.stringify(state))
  raw.desks[WS].tasks.push({ id: 't-ghost', sessionId: '', title: '幽灵', status: 'running' })
  raw.desks[WS].tasks.push({ id: 't-junk', sessionId: 's1', title: '  ', status: 'nonsense', steps: [{ title: 'x', status: 'weird' }], deliverableNoteId: 'n-welcome' })
  const link = createLink(daily, { url: 'https://example.com', title: '只是链接' })
  raw.desks[WS].tasks.find((t) => t.id === 't-junk').deliverableNoteId = link.id
  const fixed = normalizeState(raw)
  const rd = deskById(fixed, WS)
  assert.equal(rd.tasks.length, 3)
  assert.equal(rd.tasks.some((t) => t.id === 't-ghost'), false)
  assert.deepEqual(rd.tasks.find((t) => t.id === kept.id).paper, { x: 700, y: 90 })
  const junk = rd.tasks.find((t) => t.id === 't-junk')
  assert.equal(junk.title, '未命名任务')
  assert.equal(junk.status, 'failed')
  assert.equal(junk.deliverableNoteId, null)
  assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(fixed))), fixed)
})

test('objects cache what the Agent understood and fetched link previews; pending or junk is dropped', () => {
  const { state, daily } = dailyState()
  const link = createLink(daily, { url: 'https://example.com/a', title: '示例' })
  link.linkMeta = { status: 'ready', title: '  Example Domain  ', description: ' A sample page ', excerpt: 'This domain is for use in illustrative examples.', statusCode: 200, fetchedAt: '2026-12-20T09:00:00.000Z' }
  link.understanding = '页面介绍示例域名，正文很短。'
  link.understoodAt = '2026-12-20T09:01:00.000Z'
  const image = createImage(daily, { id: 'n-pic', name: '晨光.png', mime: 'image/png', naturalW: 1600, naturalH: 1000 })
  image.understanding = '晨光里的层叠山峦和湖面。'
  image.understoodAt = '2026-12-20T09:02:00.000Z'
  const pending = createLink(daily, { url: 'https://example.org', title: '进行中' })
  pending.linkMeta = { status: 'pending', title: '还没抓完' }
  const junk = createLink(daily, { url: 'https://example.net', title: '脏数据' })
  junk.linkMeta = { status: 'ready', title: 'x'.repeat(500), excerpt: ' y '.repeat(1000), statusCode: 9999, error: 'e'.repeat(500) }
  junk.understanding = 'z'.repeat(5000)
  const fixed = normalizeState(JSON.parse(JSON.stringify(state)))
  const rlink = fixed.desks[WS].notes.find((n) => n.id === link.id)
  assert.deepEqual(rlink.linkMeta, {
    status: 'ready', title: 'Example Domain', description: 'A sample page',
    excerpt: 'This domain is for use in illustrative examples.', statusCode: 200, fetchedAt: '2026-12-20T09:00:00.000Z',
  })
  assert.equal(rlink.understanding, '页面介绍示例域名，正文很短。')
  assert.equal(fixed.desks[WS].notes.find((n) => n.id === image.id).understanding, '晨光里的层叠山峦和湖面。')
  assert.equal(fixed.desks[WS].notes.find((n) => n.id === pending.id).linkMeta, undefined)
  const rjunk = fixed.desks[WS].notes.find((n) => n.id === junk.id)
  assert.equal(rjunk.linkMeta.title.length, 180)
  assert.equal(rjunk.linkMeta.statusCode, 599)
  assert.equal(rjunk.understanding.length, 1200)
  assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(fixed))), fixed)
})

test('archiving a removed native workspace preserves its desk and clears the active id', () => {
  const { state, daily } = dailyState()
  applyOp(state, { type: 'set-active-workspace', workspaceId: WS })
  applyOp(state, { type: 'remember', text: '全局记忆不受工作区移除影响' })
  const raw = JSON.stringify(state)
  const restored = normalizeState(JSON.parse(raw))
  restored.workspaceMeta[WS] = { title: '日常工作区', path: '/work/daily', sessionIds: ['s1', 's2'] }
  assert.equal(archiveDesk(restored, WS), true)
  assert.equal(deskById(restored, WS), undefined)
  assert.equal(restored.activeWorkspaceId, null)
  assert.equal(restored.archivedDesks[WS].notes.length, daily.notes.length)
  assert.equal(restored.archivedDesks[WS].workspaceId, WS)
  assert.equal(restored.archivedDesks[WS].tasks.length, daily.tasks.length)
  assert.equal(restored.archivedDesks[WS].title, '日常工作区')
  assert.equal(restored.archivedDesks[WS].path, '/work/daily')
  assert.deepEqual(restored.archivedDesks[WS].sessionIds, ['s1', 's2'])
  assert.equal(restored.memories.length, 1)
  assert.equal(archiveDesk(restored, 'ghost'), false)
  const roundTrip = normalizeState(JSON.parse(JSON.stringify(restored)))
  assert.equal(roundTrip.archivedDesks[WS].notes[0].body, daily.notes[0].body)
  assert.deepEqual(roundTrip.archivedDesks[WS].sessionIds, ['s1', 's2'])
})

test('an archived desk can move back onto the replacement native workspace id', () => {
  const { state, daily } = dailyState()
  state.workspaceMeta[WS] = { title: '日常工作区', path: '/work/daily', sessionIds: ['s1', 's2'] }
  archiveDesk(state, WS)
  const moved = restoreArchivedDesk(state, WS, 'ws-replacement')
  assert.equal(moved.workspaceId, 'ws-replacement')
  assert.deepEqual(moved.sessionIds, ['s1', 's2'])
  assert.equal(state.activeWorkspaceId, 'ws-replacement')
  assert.equal(state.archivedDesks[WS], undefined)
  assert.equal(deskById(state, 'ws-replacement').notes.length, daily.notes.length)
  assert.equal(deskById(state, 'ws-replacement').workspaceId, 'ws-replacement')
  assert.equal(deskById(state, 'ws-replacement').notes[0].body, daily.notes[0].body)
})

test('restoring refuses to overwrite a workspace that already has its own desk content', () => {
  const { state } = dailyState()
  state.workspaceMeta[WS] = { title: '日常工作区', path: '/work/daily', sessionIds: [] }
  archiveDesk(state, WS)
  const existing = ensureDesk(state, 'ws-occupied')
  createNote(existing, { body: '这个工作区已经有一张有自己的东西的桌' }, 'user')
  assert.throws(() => restoreArchivedDesk(state, WS, 'ws-occupied'), /已经有自己的桌面内容/)
  assert.ok(state.archivedDesks[WS])
  assert.equal(state.desks['ws-occupied'].notes.length, 1)
  assert.throws(() => restoreArchivedDesk(state, 'missing', 'ws-new'), /找不到/)
})

test('a Session can leave one handoff paper; asking again rewrites that paper', () => {
  const { state, daily } = dailyState()
  const first = writeHandoff(daily, {
    title: '发布准备收尾',
    done: ['完成发布清单', '写出公告初稿'],
    decided: ['周五上午发布'],
    open: ['外部渠道还没确认'],
    next: '先向用户确认外部渠道，再定稿公告。',
  }, 's1')
  assert.equal(first.by, 'agent')
  assert.equal(first.color, 4)
  assert.equal(first.handoff.sessionId, 's1')
  assert.ok(first.handoff.generatedAt)
  assert.match(first.body, /^收工纸 · 发布准备收尾\n\n做成的事\n· 完成发布清单\n· 写出公告初稿/)
  assert.match(first.body, /定下的事\n· 周五上午发布/)
  assert.match(first.body, /还没完\n· 外部渠道还没确认/)
  assert.match(first.body, /下一步\n先向用户确认外部渠道，再定稿公告。/)
  const count = daily.notes.length
  const second = writeHandoff(daily, { title: '发布收尾 v2', done: ['完成清单'], decided: [], open: [], next: '直接发内部渠道。' }, 's1')
  assert.equal(second.id, first.id)
  assert.equal(daily.notes.length, count)
  assert.match(second.body, /发布收尾 v2/)
  assert.doesNotMatch(second.body, /外部渠道还没确认/)
  assert.doesNotMatch(second.body, /定下的事/)
  const other = writeHandoff(daily, { title: '另一段', done: ['只做了一点'], next: '继续。' }, 's2')
  assert.notEqual(other.id, first.id)
  assert.equal(daily.notes.filter((note) => note.handoff).length, 2)
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(restored.desks[WS].notes.find((note) => note.id === first.id).handoff.sessionId, 's1')
  assert.throws(() => writeHandoff(daily, { title: '空', done: [], next: '继续' }, 's1'), /至少需要写一件/)
  assert.throws(() => writeHandoff(daily, { title: '空', done: ['做了'], next: '   ' }, 's1'), /下一步/)
  assert.throws(() => writeHandoff(daily, { title: '空', done: ['做了'], next: '继续' }, ''), /工作区里的对话/)
})
