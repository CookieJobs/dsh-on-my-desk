import test from 'node:test'
import assert from 'node:assert/strict'

import {
  STATE_VERSION, applyOp, createImage, createLink, createNote, deskById, deskOfSession, linkHost, normalizeState, noteTitle,
  noteExcerpt, objectKind, objectSummary, seedState, placeNote,
  addDeskMemory, createTask, deleteTask, failTask, finishTask, retryTask, searchDeskMemory, taskById, taskPaperHeight,
  taskPaperVisible, updateTaskStep, waitTask,
} from '../lib/store.js'

test('seed state has two desks with notes and no conversations', () => {
  const state = seedState()
  assert.equal(state.desks.length, 2)
  assert.equal(state.activeDeskId, 'daily')
  assert.equal(state.desks[0].name, '日常')
  assert.ok(state.desks[0].notes.length >= 1)
  assert.equal(state.desks[0].sessionIds.length, 0)
  assert.equal(normalizeState(JSON.parse(JSON.stringify(state))).activeDeskId, 'daily')
})

test('normalizeState rejects unusable data and tolerates missing fields', () => {
  assert.equal(normalizeState(null), null)
  assert.equal(normalizeState({ desks: [] }), null)
  const fixed = normalizeState({ desks: [{ id: 'x', notes: [{ id: 'n1', body: 'hello' }] }] })
  assert.equal(fixed.desks[0].name, '未命名桌子')
  assert.equal(fixed.desks[0].notes[0].by, 'user')
  assert.equal(fixed.activeDeskId, 'x')
})

test('create, update, delete a note; text is the source of the title', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  const before = daily.notes.length
  applyOp(state, { type: 'create-note', deskId: 'daily', body: '标题行\n正文' })
  assert.equal(daily.notes.length, before + 1)
  const note = daily.notes.at(-1)
  assert.equal(note.by, 'user')
  assert.equal(noteTitle(note), '标题行')
  applyOp(state, { type: 'update-note', deskId: 'daily', noteId: note.id, patch: { body: '新标题\n新正文', color: 3 } })
  assert.equal(note.body, '新标题\n新正文')
  assert.equal(note.color, 3)
  assert.equal(noteTitle(note), '新标题')
  applyOp(state, { type: 'delete-note', deskId: 'daily', noteId: note.id })
  assert.equal(daily.notes.some((n) => n.id === note.id), false)
})

test('a duplicated note is rejected without corrupting state', () => {
  const state = seedState()
  assert.throws(() => applyOp(state, { type: 'update-note', deskId: 'daily', noteId: 'missing', patch: { body: 'x' } }))
  assert.throws(() => applyOp(state, { type: 'bogus-operation' }))
})

test('create-desk activates it and the last desk cannot be deleted', () => {
  const state = seedState()
  applyOp(state, { type: 'create-desk', name: '  周末  ' })
  const created = state.desks.at(-1)
  assert.equal(created.name, '周末')
  assert.equal(state.activeDeskId, created.id)
  assert.equal(created.notes.length, 0)
  for (const desk of state.desks.filter((d) => d.id !== 'daily')) {
    applyOp(state, { type: 'delete-desk', deskId: desk.id })
  }
  assert.equal(state.activeDeskId, 'daily')
  assert.throws(() => applyOp(state, { type: 'delete-desk', deskId: 'daily' }))
})

test('sessions bind to the desk they started on and only one is active', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  daily.sessionIds.push('s1', 's2')
  daily.activeSessionId = 's1'
  assert.equal(deskOfSession(state, 's1'), daily)
  assert.equal(deskOfSession(state, 'nope'), undefined)
  applyOp(state, { type: 'set-active-session', deskId: 'daily', sessionId: 's2' })
  assert.equal(daily.activeSessionId, 's2')
  assert.throws(() => applyOp(state, { type: 'set-active-session', deskId: 'daily', sessionId: 'not-in-desk' }))
})

test('a new note lands without covering an existing note', () => {
  const state = seedState()
  const desk = deskById(state, 'daily')
  const fresh = createNote(desk, { body: '另一张便签' }, 'agent')
  for (const other of desk.notes) {
    if (other.id === fresh.id) continue
    const overlaps = fresh.x < other.x + other.w && fresh.x + fresh.w > other.x
      && fresh.y < other.y + other.h && fresh.y + fresh.h > other.y
    assert.equal(overlaps, false, `overlaps ${other.id}`)
  }
  assert.equal(fresh.by, 'agent')
})

test('placement stays inside the desk and never returns outside coordinates', () => {
  const state = seedState()
  const desk = deskById(state, 'daily')
  for (let i = 0; i < 20; i += 1) createNote(desk, { body: `n${i}` })
  for (const note of desk.notes) {
    assert.ok(note.x >= 0 && note.x <= 1120 - 60)
    assert.ok(note.y >= 0 && note.y <= 760 - 60)
  }
})

test('notes reject invalid colour and oversized content', () => {
  const state = seedState()
  assert.throws(() => applyOp(state, { type: 'create-note', deskId: 'daily', body: 'x', color: 99 }))
  assert.throws(() => applyOp(state, { type: 'create-note', deskId: 'daily', body: 'x'.repeat(40001) }))
})

test('placeNote finds a free spot on an empty desk', () => {
  const desk = { notes: [] }
  const spot = placeNote(desk, 286, 212)
  assert.ok(spot.x >= 44 && spot.y >= 88)
})

test('references belong to one session, dedupe and disappear with their note', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  daily.sessionIds.push('s1', 's2')
  const note = daily.notes[0]
  assert.throws(() => applyOp(state, { type: 'add-ref', deskId: 'daily', sessionId: 'missing', noteId: note.id }))
  assert.throws(() => applyOp(state, { type: 'add-ref', deskId: 'daily', sessionId: 's1', noteId: 'missing' }))
  applyOp(state, { type: 'add-ref', deskId: 'daily', sessionId: 's1', noteId: note.id })
  applyOp(state, { type: 'add-ref', deskId: 'daily', sessionId: 's1', noteId: note.id })
  assert.deepEqual(daily.refs.s1, [note.id])
  assert.equal(daily.refs.s2, undefined)
  applyOp(state, { type: 'remove-ref', deskId: 'daily', sessionId: 's1', noteId: note.id })
  assert.equal(daily.refs.s1, undefined)
  applyOp(state, { type: 'add-ref', deskId: 'daily', sessionId: 's2', noteId: note.id })
  applyOp(state, { type: 'delete-note', deskId: 'daily', noteId: note.id })
  assert.equal(daily.refs.s2, undefined)
})

test('memories survive normalization and can be forgotten', () => {
  const state = seedState()
  applyOp(state, { type: 'remember', text: '  我习惯先看材料再提问  ' })
  applyOp(state, { type: 'remember', text: '我习惯先看材料再提问' })
  assert.equal(state.memories.length, 1)
  assert.equal(state.memories[0].text, '我习惯先看材料再提问')
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(restored.memories.length, 1)
  applyOp(restored, { type: 'forget-memory', id: restored.memories[0].id })
  assert.equal(restored.memories.length, 0)
  assert.throws(() => applyOp(restored, { type: 'remember', text: '   ' }))
  assert.throws(() => applyOp(restored, { type: 'forget-memory', id: 'missing' }))
})

test('normalizeState keeps valid references only and drops unusable memories', () => {
  const raw = seedState()
  const daily = deskById(raw, 'daily')
  daily.sessionIds.push('s1')
  daily.activeSessionId = 's1'
  daily.refs = { s1: [daily.notes[0].id, 'ghost'], ghost: [daily.notes[0].id] }
  raw.memories = [{ id: 'm1', text: ' 记住这个 ' }, { text: '' }, { id: 'm1', text: '重复 id' }, null]
  const fixed = normalizeState(JSON.parse(JSON.stringify(raw)))
  assert.deepEqual(fixed.desks[0].refs.s1, [daily.notes[0].id])
  assert.equal(fixed.desks[0].refs.ghost, undefined)
  assert.equal(fixed.memories.length, 2)
  assert.equal(fixed.memories[0].text, '记住这个')
  assert.notEqual(fixed.memories[0].id, fixed.memories[1].id)
})


test('links and app entries are typed paper: validated URLs, default titles, geometry and no text edits', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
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
  assert.equal(noteTitle(app), 'figma.com')
  assert.throws(() => createLink(daily, { url: 'javascript:alert(1)' }))
  assert.throws(() => createLink(daily, { url: 'not a url' }))
  assert.throws(() => applyOp(state, { type: 'update-note', deskId: 'daily', noteId: link.id, patch: { body: 'x' } }))
  assert.throws(() => applyOp(state, { type: 'update-note', deskId: 'daily', noteId: app.id, patch: { color: 2 } }))
  applyOp(state, { type: 'update-note', deskId: 'daily', noteId: link.id, patch: { x: 12, y: 34, w: 900, h: 20 } })
  assert.equal(link.x, 12)
  assert.equal(link.w, 420)
  assert.equal(link.h, 82)
  const viaOp = applyOp(state, { type: 'create-link', deskId: 'daily', url: 'https://example.org/a', title: '', app: true })
  const created = daily.notes.at(-1)
  assert.equal(created.kind, 'app')
  assert.equal(created.title, 'example.org')
  assert.equal(viaOp, state)
})

test('images are placed as paper objects while their bytes stay outside state; refs accept every kind', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  const image = createImage(daily, { name: ' 白板.png ', mime: 'image/png', naturalW: 1200, naturalH: 800 })
  assert.equal(image.kind, 'image')
  assert.equal(image.name, '白板.png')
  assert.equal(objectKind(image), 'image')
  assert.equal(noteTitle(image), '白板.png')
  assert.equal(objectSummary(image), '1200×800')
  assert.ok(image.w === 300 && image.h >= 140)
  assert.throws(() => createImage(daily, { name: 'x', mime: 'image/svg+xml', naturalW: 10, naturalH: 10 }))
  assert.throws(() => createImage(daily, { name: 'x', mime: 'image/png', naturalW: 0, naturalH: 10 }))
  const link = createLink(daily, { url: 'https://example.com', title: 'Example' })
  daily.sessionIds.push('s1')
  daily.activeSessionId = 's1'
  applyOp(state, { type: 'add-ref', deskId: 'daily', sessionId: 's1', noteId: image.id })
  applyOp(state, { type: 'add-ref', deskId: 'daily', sessionId: 's1', noteId: link.id })
  assert.deepEqual(daily.refs.s1, [image.id, link.id])
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  const rdesk = deskById(restored, 'daily')
  const rimage = rdesk.notes.find((n) => n.id === image.id)
  assert.equal(rimage.kind, 'image')
  assert.equal(rimage.mime, 'image/png')
  assert.equal(rimage.naturalW, 1200)
  assert.deepEqual(rdesk.refs.s1, [image.id, link.id])
  applyOp(restored, { type: 'delete-note', deskId: 'daily', noteId: link.id })
  assert.deepEqual(rdesk.refs.s1, [image.id])
  applyOp(restored, { type: 'delete-note', deskId: 'daily', noteId: image.id })
  assert.equal(rdesk.refs.s1, undefined)
  assert.equal(restored.version, STATE_VERSION)
})

test('drafts round-trip, carry their writer session, and a hand edit releases the page', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  const draft = createNote(daily, { body: '第一版功能清单', color: 4, draft: true, draftSessionId: 's1' }, 'agent')
  assert.equal(draft.draft, true)
  assert.equal(draft.draftSessionId, 's1')
  assert.ok(draft.h >= 300)
  assert.equal(noteTitle(draft), '第一版功能清单')
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  const rdraft = deskById(restored, 'daily').notes.find((n) => n.id === draft.id)
  assert.equal(rdraft.draft, true)
  assert.equal(rdraft.draftSessionId, 's1')
  applyOp(restored, { type: 'update-note', deskId: 'daily', noteId: draft.id, patch: { body: '我改过的标题\n正文' } })
  assert.equal(rdraft.draft, undefined)
  assert.equal(rdraft.draftSessionId, undefined)
  assert.equal(rdraft.body, '我改过的标题\n正文')
  assert.equal(noteExcerpt(rdraft, 5), '我改过的标…')
})

test('normalization upgrades v2 notes, keeps valid new objects and drops unsafe links or non-raster images', () => {
  const raw = seedState()
  const daily = deskById(raw, 'daily')
  assert.equal(raw.version, STATE_VERSION)
  for (const note of raw.desks.flatMap((d) => d.notes)) delete note.kind
  daily.notes.push({ id: 'bad-link', kind: 'link', url: 'javascript:alert(1)', title: 'x' })
  daily.notes.push({ id: 'bad-img', kind: 'image', mime: 'image/svg+xml', naturalW: 10, naturalH: 10, name: 'x.svg' })
  const fixed = normalizeState(JSON.parse(JSON.stringify(raw)))
  assert.equal(fixed.desks[0].notes.find((n) => n.id === 'n-welcome').kind, 'note')
  assert.equal(fixed.desks[0].notes.some((n) => n.id === 'bad-link'), false)
  assert.equal(fixed.desks[0].notes.some((n) => n.id === 'bad-img'), false)
})

test('real tasks: one conversation can own several; steps advance, waiting clears, finish attaches a deliverable', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  daily.sessionIds.push('s1', 's2')
  daily.activeSessionId = 's1'
  assert.throws(() => createTask(daily, { title: '没有归属' }, 'ghost'), /这张桌子上的对话/)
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
  assert.equal(second.steps[0].status, 'active')
  assert.notDeepEqual(first.paper, second.paper)

  updateTaskStep(daily, first.id, { index: 1, status: 'done', note: '清单已确认' })
  assert.equal(first.steps[0].status, 'done')
  assert.equal(first.steps[0].note, '清单已确认')
  assert.equal(first.steps[1].status, 'active')

  waitTask(daily, first.id, '公告先发内部还是外部？')
  assert.equal(first.status, 'waiting')
  assert.match(first.waitingQuestion, /内部还是外部/)
  assert.equal(taskPaperVisible(first, daily), true)
  // Answering the question resumes the next active step and clears the waiting block.
  updateTaskStep(daily, first.id, { index: 2, status: 'done' })
  assert.equal(first.status, 'running')
  assert.equal(first.waitingQuestion, null)
  assert.equal(first.steps[2].status, 'active')
  updateTaskStep(daily, first.id, { index: 3, status: 'failed', note: '渠道没有确认' })
  assert.equal(first.status, 'failed')
  assert.match(first.error, /渠道没有确认/)
  assert.equal(first.steps[2].status, 'failed')
  assert.throws(() => finishTask(daily, first.id, { deliverableNoteId: 'missing' }), /便签/)
  const deliverable = createNote(daily, { body: '发布公告\n\n周五上午十点发布。' }, 'agent')
  finishTask(daily, first.id, { summary: '公告定稿，等发布。', deliverableNoteId: deliverable.id })
  assert.equal(first.status, 'done')
  assert.equal(first.deliverableNoteId, deliverable.id)
  assert.equal(first.steps[2].status, 'done')
  assert.ok(first.completedAt)
  assert.equal(taskPaperVisible(first, daily), true, 'done task with a deliverable keeps its paper')
  const outcome = daily.memory.find((entry) => entry.source?.kind === 'task' && entry.source.id === first.id)
  assert.ok(outcome)
  assert.match(outcome.text, /完成了任务《发布准备》/)
  assert.match(outcome.text, /发布公告/)
  assert.ok(searchDeskMemory(daily, '发布公告').some((hit) => hit.entry.id === outcome.id))
  assert.throws(() => updateTaskStep(daily, first.id, { index: 1, status: 'active' }), /已经收尾/)

  const doneAlone = createTask(daily, { title: '顺手收尾' }, 's1')
  finishTask(daily, doneAlone.id, { summary: '无交付物的短任务' })
  assert.equal(taskPaperVisible(doneAlone, daily), false, 'done task without a deliverable leaves the paper to the tray')

  updateTaskStep(daily, second.id, { index: 1, status: 'failed', note: '超时' })
  assert.equal(second.status, 'failed')
  assert.throws(() => failTask(daily, doneAlone.id, '不让已完成的失败'), /已经收尾/)
})

test('task retry, paper controls, deliverable cleanup and normalization round-trip', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  daily.sessionIds.push('s1')
  daily.activeSessionId = 's1'
  const task = createTask(daily, { title: '跟进设计稿', steps: ['收初稿', '对细节', '定稿'] }, 's1')
  updateTaskStep(daily, task.id, { index: 1, status: 'done' })
  updateTaskStep(daily, task.id, { index: 2, status: 'failed', note: '等设计师回复' })
  assert.equal(task.status, 'failed')
  retryTask(daily, task.id)
  assert.equal(task.status, 'running')
  assert.equal(task.attempts, 2)
  assert.equal(task.error, '')
  assert.deepEqual(task.steps.map((step) => step.status), ['done', 'active', 'pending'])
  assert.throws(() => retryTask(daily, 'missing'), /找不到/)

  applyOp(state, { type: 'hide-task-paper', deskId: 'daily', taskId: task.id })
  assert.equal(taskPaperVisible(task, daily), false)
  applyOp(state, { type: 'show-task-paper', deskId: 'daily', taskId: task.id })
  assert.equal(taskPaperVisible(task, daily), true)
  applyOp(state, { type: 'move-task-paper', deskId: 'daily', taskId: task.id, x: 120.4, y: 250.6 })
  assert.deepEqual(task.paper, { x: 120, y: 251 })
  updateTaskStep(daily, task.id, { addStep: '发布定稿' })
  assert.equal(task.steps.length, 4)
  assert.equal(task.steps[3].title, '发布定稿')
  assert.equal(task.steps[3].status, 'pending')

  const note = createNote(daily, { body: '设计定稿\n\n黑暗模式版。' }, 'agent')
  finishTask(daily, task.id, { summary: '定稿完成。', deliverableNoteId: note.id })
  applyOp(state, { type: 'delete-note', deskId: 'daily', noteId: note.id })
  assert.equal(task.deliverableNoteId, null)
  assert.equal(taskPaperVisible(task, daily), false)
  assert.equal(daily.tasks.some((entry) => entry.id === task.id), true)
  assert.throws(() => finishTask(daily, task.id, { summary: '重复收尾？' }), /已经收尾/)
})

test('tasks survive normalization; invalid owners and non-note deliverables are dropped', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  daily.sessionIds.push('s1')
  daily.activeSessionId = 's1'
  const kept = createTask(daily, { title: '保留的任务', steps: ['第一步', '第二步'], paper: { x: 700, y: 90 } }, 's1')
  updateTaskStep(daily, kept.id, { index: 1, status: 'done' })
  const second = createTask(daily, { title: '等待确认的任务' }, 's1')
  waitTask(daily, second.id, '继续吗？')
  const raw = JSON.parse(JSON.stringify(state))
  raw.desks[0].tasks.push({ id: 't-ghost', sessionId: 'not-on-desk', title: '幽灵', status: 'running' })
  raw.desks[0].tasks.push({ id: 't-junk', sessionId: 's1', title: '  ', status: 'nonsense', steps: [{ title: 'x', status: 'weird' }], deliverableNoteId: 'n-welcome' })
  const link = createLink(daily, { url: 'https://example.com', title: '只是链接' })
  raw.desks[0].tasks.find((t) => t.id === 't-junk').deliverableNoteId = link.id
  const fixed = normalizeState(raw)
  const rd = deskById(fixed, 'daily')
  assert.equal(rd.tasks.length, 3)
  assert.equal(rd.tasks.some((t) => t.id === 't-ghost'), false)
  const rk = rd.tasks.find((t) => t.id === kept.id)
  assert.deepEqual(rk.paper, { x: 700, y: 90 })
  assert.deepEqual(rk.steps.map((step) => step.status), ['done', 'active'])
  const junk = rd.tasks.find((t) => t.id === 't-junk')
  assert.equal(junk.title, '未命名任务')
  assert.equal(junk.status, 'failed')
  assert.equal(junk.deliverableNoteId, null, 'a link is not a deliverable note')
  assert.ok(rd.tasks.every((t) => t.sessionId === 's1'))
  assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(fixed))), fixed)
})

test('shared desk memory: per-desk isolation, source-keyed updates, keyword search and forgetting', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  const product = deskById(state, 'product')
  const a = addDeskMemory(daily, { text: '发布前先冻结文案，等设计确认。', tags: ['发布', '流程'], source: { kind: 'conversation', title: '发布讨论', sessionId: 's1' } })
  const b = addDeskMemory(daily, { text: 'Launch checklist lives in Notion.', tags: ['release'], source: { kind: 'manual' } })
  assert.equal(addDeskMemory(daily, { text: '发布前先冻结文案，等设计确认。' }).id, a.id, 'exact text dedupes')
  const first = addDeskMemory(daily, { text: '图片里是一张晨光山景。', source: { kind: 'object', id: 'n-img', title: '晨光.png' } })
  const again = addDeskMemory(daily, { text: '图片是一幅晨光山景，有太阳和湖。', source: { kind: 'object', id: 'n-img', title: '晨光.png' } })
  assert.equal(again.id, first.id, 'same object source updates in place')
  assert.match(again.text, /太阳和湖/)
  assert.equal(daily.memory.filter((entry) => entry.source?.id === 'n-img').length, 1)
  assert.equal(product.memory.length, 0, 'memory is scoped to one desk')

  const zh = searchDeskMemory(daily, '发布 文案')
  assert.equal(zh[0].entry.id, a.id)
  assert.ok(zh[0].score > 0)
  assert.match(zh[0].snippet, /冻结/)
  assert.equal(searchDeskMemory(product, '发布').length, 0)
  assert.equal(searchDeskMemory(daily, 'notion')[0].entry.id, b.id)
  assert.equal(searchDeskMemory(daily, 'release checklist')[0].entry.id, b.id)
  assert.equal(searchDeskMemory(daily, '晨光 太阳')[0].entry.id, first.id)
  const latest = searchDeskMemory(daily, '', 2)
  assert.equal(latest.length, 2)
  assert.ok((Date.parse(latest[0].entry.updatedAt) || 0) >= (Date.parse(latest[1].entry.updatedAt) || 0))
  assert.equal(searchDeskMemory(daily, 'zzzz-no-such-term').length, 0)

  applyOp(state, { type: 'forget-desk-memory', deskId: 'daily', id: a.id })
  assert.equal(daily.memory.some((entry) => entry.id === a.id), false)
  assert.throws(() => applyOp(state, { type: 'forget-desk-memory', deskId: 'daily', id: 'missing' }))

  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(deskById(restored, 'daily').memory.length, daily.memory.length)
  const raw = JSON.parse(JSON.stringify(state))
  raw.desks[0].memory.push({ id: 'm-bad', text: '  ' }, { id: 'm-long', text: 'x'.repeat(5000), tags: ['a', 'a', 'b', 4], source: { kind: 'weird' } })
  const fixed = normalizeState(raw)
  assert.equal(fixed.desks[0].memory.some((entry) => entry.id === 'm-bad'), false)
  const long = fixed.desks[0].memory.find((entry) => entry.id === 'm-long')
  assert.equal(long.text.length, 1600)
  assert.deepEqual(long.tags, ['a', 'b'])
  assert.equal(long.source, undefined)
})

test('objects cache what the Agent understood and fetched link previews; pending or junk metadata is dropped', () => {
  const state = seedState()
  const daily = deskById(state, 'daily')
  daily.sessionIds.push('s1')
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
  const rlink = fixed.desks[0].notes.find((n) => n.id === link.id)
  assert.deepEqual(rlink.linkMeta, {
    status: 'ready', title: 'Example Domain', description: 'A sample page',
    excerpt: 'This domain is for use in illustrative examples.', statusCode: 200, fetchedAt: '2026-12-20T09:00:00.000Z',
  })
  assert.equal(rlink.understanding, '页面介绍示例域名，正文很短。')
  const rimg = fixed.desks[0].notes.find((n) => n.id === 'n-pic')
  assert.equal(rimg.understanding, '晨光里的层叠山峦和湖面。')
  assert.equal(fixed.desks[0].notes.find((n) => n.id === pending.id).linkMeta, undefined)
  const rjunk = fixed.desks[0].notes.find((n) => n.id === junk.id)
  assert.equal(rjunk.linkMeta.title.length, 180)
  assert.ok(rjunk.linkMeta.excerpt.length <= 600 && rjunk.linkMeta.excerpt.length > 580)
  assert.equal(rjunk.linkMeta.statusCode, 599)
  assert.equal(rjunk.linkMeta.error.length, 240)
  assert.equal(rjunk.understanding.length, 1200)
  assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(fixed))), fixed)
  // Creating a new link defaults to the taller card that can show a fetched excerpt.
  assert.equal(createLink(daily, { url: 'https://example.dev' }).h, 112)
})
