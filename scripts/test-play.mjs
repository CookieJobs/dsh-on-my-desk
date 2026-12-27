import test from 'node:test'
import assert from 'node:assert/strict'

import {
  STATE_VERSION, MAX_REFS_PER_SESSION, MAX_STACK_MEMBERS, MAX_LIVE_HISTORY,
  OBJECT_KINDS, NOTE_ROLES, STAMP_IDS, CORNER_IDS, LIVE_CADENCES, RECEIPT_KINDS, RECEIPT_STATUSES,
  MAX_RECEIPT_OPTIONS, MAX_RECEIPT_OPTION, MAX_RECEIPT_TITLE, MAX_LIVE_BODY, MAX_LIVE_PROMPT,
  MAX_CLIP_QUOTE, MAX_CLIP_SOURCE, MAX_COMPARE_SIDE, MAX_ZONE_TITLE, MAX_STACK_TITLE, MAX_FILE_PREVIEW,
  MAX_REMINDER_TEXT, RECEIPT_WIDTH, LIVE_WIDTH, CLIP_WIDTH, COMPARE_TEXT_WIDTH, COMPARE_IMAGE_WIDTH,
  applyOp, seedState, ensureDesk, deskById, normalizeState, archiveDesk,
  createNote, createLink, createImage, createOutcome, createChecklist, createTask, finishTask, addDeskMemory,
  createReceipt, respondReceipt, createLive, updateLive, createCompare, createClip, createStack, unstack,
  createZone, createFile, createScratch, purgeScratchNotes, setMarks, setReminder, ackReminder, clearReminder,
  liveIsDue, zoneMembers, noteById, noteRole, noteTitle, objectSummary, objectKind, isCanvasNote, isFoldedNote,
  visibleNotes, noteExcerpt, seedAutoWidths,
} from '../lib/store.js'

const WS = 'ws-play'
const WS2 = 'ws-other'
const CREATED = '2026-12-26T01:00:00.000Z'

function playState() {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  return { state, desk }
}

function op(state, payload) {
  return applyOp(state, { workspaceId: WS, ...payload })
}

function saved(state) {
  return normalizeState(JSON.parse(JSON.stringify(state)))
}

function again(value) {
  return normalizeState(JSON.parse(JSON.stringify(value)))
}

function noteOf(state, noteId, workspaceId = WS) {
  return deskById(state, workspaceId)?.notes.find((note) => note.id === noteId)
}

/** A user note with fixed geometry so zone-centre assertions are exact. */
function fixedNote(desk, body, x, y, w = 286, h = 200) {
  return createNote(desk, { body, x, y, w, h, autoSize: false }, 'user')
}

const local = (y, m, d, h, min) => new Date(y, m - 1, d, h, min, 0, 0)
const localIso = (...args) => local(...args).toISOString()

// ---------------------------------------------------------------- constants

test('play constants are exported with the contract names and values', () => {
  assert.deepEqual(OBJECT_KINDS, ['note', 'link', 'app', 'image', 'file', 'zone', 'stack'])
  assert.deepEqual(NOTE_ROLES, ['note', 'outcome', 'doc', 'checklist', 'receipt', 'live', 'clip', 'compare'])
  assert.deepEqual(STAMP_IDS, ['agreed', 'accepted', 'void'])
  assert.deepEqual(CORNER_IDS, ['focus', 'later'])
  assert.deepEqual(LIVE_CADENCES, ['manual', 'daily', 'weekly'])
  assert.deepEqual(RECEIPT_KINDS, ['decision', 'acceptance'])
  assert.deepEqual(RECEIPT_STATUSES, ['open', 'chosen', 'accepted', 'rework'])
  assert.equal(STATE_VERSION, 5)
})

// ------------------------------------------- old data round-trips unchanged

test('old desks and old-only data round-trip without gaining any play field', () => {
  const { state, desk } = playState()
  createNote(desk, { body: '旧便签\n照旧。' }, 'user')
  createLink(desk, { url: 'https://example.com/docs', title: '设计参考' })
  createImage(desk, { mime: 'image/png', naturalW: 1200, naturalH: 800, name: '白板.png' })
  const outcome = createOutcome(desk, { title: '旧成果', result: '仍然只是一张成果卡。' }, { sessionId: 's1' })
  createChecklist(desk, { title: '旧清单', items: ['甲', '乙'] }, { sessionId: 's1' })
  const task = createTask(desk, { title: '旧任务', steps: ['做'] }, 's1')
  finishTask(desk, task.id, { summary: '已经完成的一件事，摘要写长一点点。', deliverableNoteId: outcome.id })
  addDeskMemory(desk, { text: '旧记忆照旧。', source: { kind: 'manual' } })

  const once = saved(state)
  const notes = once.desks[WS].notes
  assert.ok(notes.length >= 5)
  assert.equal(notes.find((note) => note.id === outcome.id).role, 'outcome')
  const forbidden = ['marks', 'reminder', 'scratch', 'receipt', 'live', 'clip', 'compare', 'stackedInto']
  for (const note of notes) {
    for (const key of forbidden) {
      assert.equal(key in note, false, `old ${note.kind}/${note.role ?? '-'} must not gain ${key}`)
    }
  }
  assert.deepEqual(again(once), once, 'normalizing old data twice is stable')
  assert.equal('deskZones' in once.desks[WS], false)
})

test('a raw legacy note with no play fields keeps its old shape and unknown kinds still fall back to note', () => {
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          {
            id: 'n-old', kind: 'note', body: '旧便签\n内容', color: 0, x: 44, y: 88, w: 286, h: 200,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
          },
          {
            id: 'n-alien', kind: 'mystery', body: '未知类型\n按便签处理', x: 400, y: 88, w: 286, h: 200,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
          },
        ],
        refs: {}, tasks: [], memory: [],
      },
    },
  }
  const normalized = normalizeState(raw).desks[WS]
  const old = normalized.notes.find((note) => note.id === 'n-old')
  assert.deepEqual(Object.keys(old).sort(), ['autoSize', 'body', 'by', 'color', 'createdAt', 'h', 'id', 'kind', 'role', 'updatedAt', 'w', 'x', 'y'].sort())
  assert.equal(old.role, 'note')
  assert.equal('folded' in old, false, 'a user note is never folded by normalization')
  const alien = normalized.notes.find((note) => note.id === 'n-alien')
  assert.equal(alien.kind, 'note')
  assert.equal(alien.role, 'note')
  const once = normalizeState(raw)
  assert.deepEqual(again(once), once)
})

// --------------------------------------------------- marks + reminders + scratch

test('marks: set, merge, clear one, clear all, reject junk; only note-kind paper can carry them', () => {
  const { state, desk } = playState()
  const note = createNote(desk, { body: '要盖章的纸\n正文' }, 'user')

  op(state, { type: 'set-marks', noteId: note.id, marks: { stamp: 'agreed' } })
  assert.deepEqual(note.marks, { stamp: 'agreed' })
  op(state, { type: 'set-marks', noteId: note.id, marks: { corner: 'focus' } })
  assert.deepEqual(note.marks, { stamp: 'agreed', corner: 'focus' }, 'a partial patch keeps the other mark')
  op(state, { type: 'set-marks', noteId: note.id, marks: { stamp: null } })
  assert.deepEqual(note.marks, { corner: 'focus' }, 'null clears one mark')
  op(state, { type: 'set-marks', noteId: note.id, marks: { corner: 'later' } })
  assert.deepEqual(note.marks, { corner: 'later' }, 'a corner can be replaced')
  op(state, { type: 'set-marks', noteId: note.id, marks: { corner: null } })
  assert.equal('marks' in note, false, 'clearing the last mark removes the empty object')
  op(state, { type: 'set-marks', noteId: note.id, marks: {} })
  assert.equal('marks' in note, false)

  assert.throws(() => op(state, { type: 'set-marks', noteId: note.id, marks: { stamp: 'nope' } }), /印章/)
  assert.throws(() => op(state, { type: 'set-marks', noteId: note.id, marks: { corner: 'nope' } }), /折角/)
  assert.equal('marks' in note, false, 'a rejected mark leaves nothing behind')
  assert.throws(() => op(state, { type: 'set-marks', noteId: 'missing', marks: { stamp: 'agreed' } }), /找不到/)

  const zone = createZone(desk, { title: '区' })
  const file = createFile(desk, { path: 'README.md' })
  const stack = createStack(desk, { noteIds: [note.id] })
  for (const target of [zone, file, stack]) {
    assert.throws(() => setMarks(desk, target.id, { stamp: 'agreed' }), /只有纸/)
  }
  assert.equal('marks' in zone, false)
  assert.equal('marks' in file, false)
  assert.equal('marks' in stack, false)
})

test('marks normalize valid values, drop junk, and are ignored on zone/stack/file', () => {
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          {
            id: 'n-keep', kind: 'note', role: 'clip', body: '引文', clip: { sourceKind: 'manual' }, color: 0,
            x: 44, y: 88, w: 340, h: 150, by: 'user', createdAt: CREATED, updatedAt: CREATED,
            marks: { stamp: 'void', corner: 'later', extra: 'gone' },
            reminder: { at: '2026-12-27T01:00:00.000Z', text: '再看一遍', done: true, doneAt: '2026-12-27T01:30:00.000Z', extra: 'gone' },
          },
          {
            id: 'n-junk', kind: 'note', role: 'note', body: '杂讯', color: 0,
            x: 400, y: 88, w: 286, h: 200, by: 'user', createdAt: CREATED, updatedAt: CREATED,
            marks: { stamp: 'nope', corner: 'sideways' },
            reminder: { at: 'not a date', text: '不会留下' },
          },
          {
            id: 'z-1', kind: 'zone', title: '区', color: 0, x: 40, y: 400, w: 300, h: 200,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
            marks: { stamp: 'agreed' }, reminder: { at: '2026-12-27T01:00:00.000Z' },
          },
          {
            id: 's-1', kind: 'stack', title: '叠', noteIds: [], x: 400, y: 400, w: 300, h: 150,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
            marks: { stamp: 'agreed' }, reminder: { at: '2026-12-27T01:00:00.000Z' },
          },
          {
            id: 'f-1', kind: 'file', path: 'a.md', name: 'a.md', ext: 'md', size: 1, mtime: CREATED, preview: '',
            x: 40, y: 700, w: 300, h: 150, by: 'user', createdAt: CREATED, updatedAt: CREATED,
            marks: { stamp: 'agreed' }, reminder: { at: '2026-12-27T01:00:00.000Z' },
          },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  assert.equal('s-1' in Object.fromEntries(notes.map((note) => [note.id, note])), false, 'the empty stack is dropped')
  const kept = notes.find((note) => note.id === 'n-keep')
  assert.deepEqual(kept.marks, { stamp: 'void', corner: 'later' })
  assert.deepEqual(kept.reminder, { at: '2026-12-27T01:00:00.000Z', text: '再看一遍', done: true, doneAt: '2026-12-27T01:30:00.000Z' })
  assert.equal(kept.role, 'clip')
  const junk = notes.find((note) => note.id === 'n-junk')
  assert.equal('marks' in junk, false)
  assert.equal('reminder' in junk, false)
  for (const id of ['z-1', 'f-1']) {
    const object = notes.find((note) => note.id === id)
    assert.equal('marks' in object, false, `${id} ignores marks`)
    assert.equal('reminder' in object, false, `${id} ignores reminders`)
  }
  const once = normalizeState(raw)
  assert.deepEqual(again(once), once)
})

test('reminders: ISO validation, canonical storage, ack, clear, and normalization defaults', () => {
  const { state, desk } = playState()
  const note = createNote(desk, { body: '记得看这张\n内容' }, 'user')
  assert.throws(() => op(state, { type: 'set-reminder', noteId: note.id, at: '明天早上' }), /约定时间/)
  assert.throws(() => op(state, { type: 'set-reminder', noteId: note.id }), /约定时间/)
  assert.equal('reminder' in note, false)

  op(state, { type: 'set-reminder', noteId: note.id, at: '2026-12-27T09:00:00+08:00', text: '再看一遍这张纸' })
  assert.deepEqual(note.reminder, { at: '2026-12-27T01:00:00.000Z', text: '再看一遍这张纸', done: false })
  assert.equal('doneAt' in note.reminder, false)
  assert.equal(note.reminder.at, new Date(note.reminder.at).toISOString(), 'stored time is canonical ISO')

  const before = saved(state)
  const savedNote = before.desks[WS].notes.find((item) => item.id === note.id)
  assert.deepEqual(savedNote.reminder, note.reminder)

  op(state, { type: 'ack-reminder', noteId: note.id })
  assert.equal(note.reminder.done, true)
  assert.equal(typeof note.reminder.doneAt, 'string')
  assert.ok(Number.isFinite(Date.parse(note.reminder.doneAt)))
  const doneSaved = saved(state).desks[WS].notes.find((item) => item.id === note.id)
  assert.equal(doneSaved.reminder.done, true)
  assert.equal(doneSaved.reminder.doneAt, note.reminder.doneAt)

  op(state, { type: 'clear-reminder', noteId: note.id })
  assert.equal('reminder' in note, false)
  assert.equal('reminder' in saved(state).desks[WS].notes.find((item) => item.id === note.id), false)
  op(state, { type: 'clear-reminder', noteId: note.id })
  assert.equal('reminder' in note, false, 'clearing twice is harmless')
  assert.throws(() => op(state, { type: 'ack-reminder', noteId: note.id }), /没有约定/)
  assert.throws(() => op(state, { type: 'set-reminder', noteId: 'missing', at: '2026-12-27T09:00:00Z' }), /找不到/)

  const zone = createZone(desk, { title: '区' })
  assert.throws(() => setReminder(desk, zone.id, { at: '2026-12-27T09:00:00Z' }), /只有纸/)
  setReminder(desk, note.id, { at: '2026-12-27T09:00:00Z', text: 'x'.repeat(MAX_REMINDER_TEXT + 30) })
  assert.equal(note.reminder.text.length, MAX_REMINDER_TEXT, 'long reminder text is truncated')
  op(state, { type: 'clear-reminder', noteId: note.id })
})

test('reminder normalization drops bad times, defaults done to false and truncates long text', () => {
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          {
            id: 'n-a', kind: 'note', role: 'note', body: '甲', color: 0, x: 44, y: 88, w: 286, h: 120,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
            reminder: { at: '2026-12-27T01:00:00.000Z', text: 'x'.repeat(MAX_REMINDER_TEXT + 50) },
          },
          {
            id: 'n-b', kind: 'note', role: 'note', body: '乙', color: 0, x: 400, y: 88, w: 286, h: 120,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
            reminder: { at: 'tomorrow-ish', text: '无效' },
          },
          {
            id: 'n-c', kind: 'note', role: 'note', body: '丙', color: 0, x: 750, y: 88, w: 286, h: 120,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
            reminder: { at: '2026-12-27T01:00:00.000Z', doneAt: '2026-12-27T01:05:00.000Z' },
          },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  const a = notes.find((note) => note.id === 'n-a')
  assert.equal(a.reminder.done, false)
  assert.equal(a.reminder.text.length, MAX_REMINDER_TEXT)
  const b = notes.find((note) => note.id === 'n-b')
  assert.equal('reminder' in b, false)
  const c = notes.find((note) => note.id === 'n-c')
  assert.deepEqual(c.reminder, { at: '2026-12-27T01:00:00.000Z', done: false }, 'doneAt is ignored while not done')
})

test('scratch notes are user-owned plain notes: create, keep, purge, and normalize restrictions', () => {
  const { state, desk } = playState()
  op(state, { type: 'create-scratch' })
  const empty = desk.notes.at(-1)
  assert.equal(empty.role, 'note')
  assert.equal(empty.by, 'user')
  assert.equal(empty.scratch, true)
  assert.equal(empty.body, '')
  assert.ok(empty.h >= 220, 'an empty scratch has room to type')

  op(state, { type: 'create-scratch', body: '草稿内容\n随手记', color: 2 })
  const draft = desk.notes.at(-1)
  assert.equal(draft.scratch, true)
  assert.equal(draft.color, 2)
  assert.equal(noteRole(draft), 'note')
  assert.equal(isFoldedNote(draft), false)

  const persisted = saved(state).desks[WS].notes
  assert.equal(persisted.find((note) => note.id === empty.id).scratch, true)
  assert.equal(persisted.find((note) => note.id === draft.id).scratch, true)

  op(state, { type: 'keep-scratch', noteId: draft.id })
  assert.equal('scratch' in draft, false)
  assert.equal('scratch' in saved(state).desks[WS].notes.find((note) => note.id === draft.id), false)
  assert.throws(() => op(state, { type: 'keep-scratch', noteId: draft.id }), /草稿纸/)
  assert.throws(() => op(state, { type: 'keep-scratch', noteId: 'missing' }), /草稿纸/)

  const before = desk.notes.length
  op(state, { type: 'purge-scratch' })
  assert.equal(desk.notes.length, before - 1, 'only the remaining scratch is removed')
  assert.equal(desk.notes.some((note) => note.id === empty.id), false)
  assert.equal(desk.notes.some((note) => note.id === draft.id), true, 'a kept draft stays as a normal sticky')
  assert.equal(saved(state).desks[WS].notes.some((note) => note.scratch === true), false)

  // Raw scratch is kept only on a user plain note; agent notes and other roles lose it.
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          { id: 'n-user', kind: 'note', role: 'note', body: '用户草稿', color: 0, x: 44, y: 88, w: 286, h: 220, by: 'user', createdAt: CREATED, updatedAt: CREATED, scratch: true },
          { id: 'n-agent', kind: 'note', role: 'note', body: 'Agent 纸', color: 4, x: 400, y: 88, w: 340, h: 120, by: 'agent', createdAt: CREATED, updatedAt: CREATED, scratch: true },
          { id: 'n-clip', kind: 'note', role: 'clip', body: '剪报', clip: { sourceKind: 'manual' }, color: 0, x: 760, y: 88, w: 340, h: 140, by: 'user', createdAt: CREATED, updatedAt: CREATED, scratch: true },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  assert.equal(notes.find((note) => note.id === 'n-user').scratch, true)
  assert.equal('scratch' in notes.find((note) => note.id === 'n-agent'), false)
  assert.equal('scratch' in notes.find((note) => note.id === 'n-clip'), false)
})

test('purgeScratchNotes sweeps every desk (active and archived), cleans refs and stack membership', () => {
  const { state, desk } = playState()
  const other = ensureDesk(state, WS2)
  const keep = createNote(desk, { body: '留下的纸', autoSize: false, w: 286, h: 120 }, 'user')
  const scratch = createScratch(desk, { body: '草稿 A' })
  const stack = createStack(desk, { title: '带草稿的叠', noteIds: [keep.id, scratch.id] })
  op(state, { type: 'add-ref', sessionId: 's1', noteId: scratch.id })
  op(state, { type: 'add-refs', sessionId: 's2', noteIds: stack.noteIds })
  assert.deepEqual(desk.refs.s1, [scratch.id])
  assert.deepEqual(desk.refs.s2, [keep.id, scratch.id])
  const otherScratch = createScratch(other, { body: '别的桌草稿' })
  archiveDesk(state, WS2)
  assert.equal(state.archivedDesks[WS2].notes.some((note) => note.id === otherScratch.id), true)

  assert.equal(purgeScratchNotes(state), 2)
  assert.equal(desk.notes.some((note) => note.id === scratch.id), false)
  assert.equal(state.archivedDesks[WS2].notes.some((note) => note.scratch === true), false)
  assert.equal(noteOf(state, keep.id).stackedInto, stack.id, 'the stack survives with its remaining member')
  assert.deepEqual(stack.noteIds, [keep.id])
  assert.equal('s1' in desk.refs, false, 'refs to the purged scratch are cleaned')
  assert.deepEqual(desk.refs.s2, [keep.id])
  assert.equal(purgeScratchNotes(state), 0)

  // A stack made only of scratch papers disappears with them.
  const scratch2 = createScratch(desk, { body: '草稿 B' })
  const lonely = createStack(desk, { title: '只剩草稿', noteIds: [scratch2.id] })
  assert.equal(purgeScratchNotes(state), 1)
  assert.equal(desk.notes.some((note) => note.id === lonely.id), false)
})

test('a scratch-only stack is dropped by purge-scratch and keep-scratch only strips the marker', () => {
  const { state, desk } = playState()
  const kept = createScratch(desk, { body: '被留下的草稿' })
  const keptStack = createStack(desk, { title: '留下的草稿叠', noteIds: [kept.id] })
  op(state, { type: 'keep-scratch', noteId: kept.id })
  assert.equal('scratch' in kept, false, 'keeping a stacked scratch only strips its marker')
  assert.equal(keptStack.noteIds.includes(kept.id), true)

  const scratch = createScratch(desk, { body: '草稿 C' })
  const stack = createStack(desk, { title: '草稿叠', noteIds: [scratch.id] })
  op(state, { type: 'purge-scratch' })
  assert.equal(desk.notes.some((note) => note.id === scratch.id), false)
  assert.equal(desk.notes.some((note) => note.id === stack.id), false)
  assert.equal(desk.notes.some((note) => note.id === kept.id), true, 'a kept draft in a stack survives purge-scratch')
  assert.equal(desk.notes.some((note) => note.id === keptStack.id), true)
  assert.equal(keptStack.noteIds.includes(kept.id), true)
})

// ------------------------------------------------------------------ receipts

test('decision receipts: options get stable a-d ids, body carries title + prompt, and it never folds', () => {
  const { state, desk } = playState()
  const receipt = createReceipt(desk, {
    title: '周五发不发公告？', prompt: '要不要周五发？', options: ['发', '不发', '先缓一缓', '问一下客户'], sessionId: 's1',
  }, 'agent')
  assert.equal(objectKind(receipt), 'note')
  assert.equal(receipt.kind, 'note')
  assert.equal(receipt.role, 'receipt')
  assert.equal(noteRole(receipt), 'receipt')
  assert.equal(receipt.by, 'agent')
  assert.equal(receipt.autoSize, true)
  assert.equal(receipt.w, RECEIPT_WIDTH)
  assert.ok(receipt.h >= 200 && receipt.h <= 760)
  assert.equal(receipt.body, '周五发不发公告？\n\n要不要周五发？')
  assert.equal(noteTitle(receipt), '周五发不发公告？')
  assert.equal(objectSummary(receipt), '周五发不发公告？ · 要不要周五发？')
  assert.deepEqual(receipt.receipt.options, [
    { id: 'a', label: '发' }, { id: 'b', label: '不发' }, { id: 'c', label: '先缓一缓' }, { id: 'd', label: '问一下客户' },
  ])
  assert.equal(receipt.receipt.kind, 'decision')
  assert.equal(receipt.receipt.status, 'open')
  assert.equal(receipt.receipt.prompt, '要不要周五发？')
  assert.equal(receipt.receipt.sessionId, 's1')
  assert.equal(receipt.receipt.createdAt, receipt.createdAt)
  assert.equal('decidedAt' in receipt.receipt, false)
  receipt.folded = true
  assert.equal(isFoldedNote(receipt), false, 'receipts refuse to fold')

  const plain = createReceipt(desk, { title: '只问一句', options: [{ label: '好' }, { label: '不好' }] })
  assert.equal(plain.by, 'user')
  assert.equal(plain.body, '只问一句')
  assert.equal('prompt' in plain.receipt, false)
  assert.deepEqual(plain.receipt.options.map((option) => option.label), ['好', '不好'])
  assert.deepEqual(plain.receipt.options.map((option) => option.id), ['a', 'b'])

  assert.throws(() => createReceipt(desk, { title: '', options: ['a', 'b'] }), /标题/)
  assert.throws(() => createReceipt(desk, { title: 'x', kind: 'vote', options: ['a', 'b'] }), /回执类型/)
  assert.throws(() => createReceipt(desk, { title: 'x', kind: 'decision', options: ['只有一个'] }), /2 个选项/)
  assert.throws(() => createReceipt(desk, { title: 'x', options: ['一', '二', '三', '四', '五'] }), /最多 4/)
  assert.throws(() => createReceipt(desk, { title: 'x', options: ['一', '  ', ''] }), /2 个选项/)
  assert.equal(createReceipt(desk, { title: '空白选项不算', options: ['一', '二', '  ', ''] }).receipt.options.length, 2)
})

test('decision receipt choose/custom transitions, replyText and status guards', () => {
  const { state, desk } = playState()
  const receipt = createReceipt(desk, { title: '用哪版文案？', prompt: '选一个发出去', options: ['A 版', 'B 版'], sessionId: 's-origin' }, 'agent')

  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'accept' }), /拍板卡只能/)
  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'rework', text: '改' }), /拍板卡只能/)
  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'choose', choiceId: 'z' }), /找不到这个选项/)
  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'choose' }), /找不到这个选项/)
  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'custom', text: '   ' }), /请写一句/)
  assert.equal(receipt.receipt.status, 'open', 'failed responses never change state')

  const result = respondReceipt(desk, receipt.id, { action: 'choose', choiceId: 'b' })
  assert.equal(result.note, receipt)
  assert.equal(result.sessionId, 's-origin')
  assert.equal(result.replyText, '【拍板 · 《用哪版文案？》】我选了：「B 版」。请按这个继续。')
  assert.equal(receipt.receipt.status, 'chosen')
  assert.equal(receipt.receipt.choiceId, 'b')
  assert.equal(typeof receipt.receipt.decidedAt, 'string')
  assert.equal('response' in receipt.receipt, false, 'a plain choice clears any custom note')

  assert.throws(() => respondReceipt(desk, receipt.id, { action: 'choose', choiceId: 'a' }), /已经拍过板/)
  assert.throws(() => respondReceipt(desk, receipt.id, { action: 'accept' }), /拍板卡只能/)
  assert.throws(() => respondReceipt(desk, receipt.id, { action: 'custom', text: '再想想' }), /已经拍过板/)
  assert.equal(receipt.receipt.status, 'chosen')
  assert.equal(receipt.receipt.choiceId, 'b')

  const custom = createReceipt(desk, { title: '周末去哪？', options: ['公园', '博物馆'], sessionId: 's-origin' })
  const customResult = respondReceipt(desk, custom.id, { action: 'custom', text: '都不行，在家躺着' })
  assert.equal(custom.receipt.status, 'chosen')
  assert.equal('choiceId' in custom.receipt, false)
  assert.equal(custom.receipt.response, '都不行，在家躺着')
  assert.equal(customResult.replyText, '【拍板 · 《周末去哪？》】都不行：都不行，在家躺着。请按这个继续。')
  assert.equal(customResult.sessionId, 's-origin')

  const noSession = createReceipt(desk, { title: '没会话', options: ['好', '不好'] })
  const noSessionResult = respondReceipt(desk, noSession.id, { action: 'choose', choiceId: 'a' })
  assert.equal(noSessionResult.sessionId, null)
  assert.equal(noSessionResult.replyText, '【拍板 · 《没会话》】我选了：「好」。请按这个继续。')

  const savedReceipt = saved(state).desks[WS].notes.find((note) => note.id === receipt.id)
  assert.equal(savedReceipt.role, 'receipt')
  assert.equal(savedReceipt.receipt.status, 'chosen')
  assert.equal(savedReceipt.receipt.choiceId, 'b')
  assert.equal('folded' in savedReceipt, false)
  assert.equal(savedReceipt.receipt.decidedAt, receipt.receipt.decidedAt)
  const savedCustom = saved(state).desks[WS].notes.find((note) => note.id === custom.id)
  assert.equal(savedCustom.receipt.response, '都不行，在家躺着')
  assert.equal('choiceId' in savedCustom.receipt, false)

  assert.throws(() => respondReceipt(desk, 'missing', { action: 'choose', choiceId: 'a' }), /找不到这张回执/)
  const plain = createNote(desk, { body: '普通便签' }, 'user')
  assert.throws(() => respondReceipt(desk, plain.id, { action: 'choose', choiceId: 'a' }), /找不到这张回执/)
})

test('acceptance receipts: accept / rework / re-accept transitions and replyText', () => {
  const { state, desk } = playState()
  op(state, { type: 'create-receipt', kind: 'acceptance', title: '交付验收：登录页', prompt: '看看能不能收下', by: 'user', sessionId: 's-acc' })
  const receipt = desk.notes.at(-1)
  assert.equal(receipt.role, 'receipt')
  assert.equal(receipt.by, 'user')
  assert.equal(receipt.receipt.kind, 'acceptance')
  assert.equal(receipt.receipt.status, 'open')
  assert.equal('options' in receipt.receipt, false)

  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'choose', choiceId: 'a' }), /签收条只能/)
  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'custom', text: '嗯' }), /签收条只能/)
  assert.throws(() => op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'rework', text: '  ' }), /请写一句/)

  let result = respondReceipt(desk, receipt.id, { action: 'accept' })
  assert.equal(receipt.receipt.status, 'accepted')
  assert.equal(result.replyText, '【验收 · 《交付验收：登录页》】我收下了。')
  assert.equal(result.sessionId, 's-acc')
  assert.equal(typeof receipt.receipt.decidedAt, 'string')
  assert.equal('response' in receipt.receipt, false)

  result = respondReceipt(desk, receipt.id, { action: 'accept' })
  assert.equal(receipt.receipt.status, 'accepted', 'accepting twice stays accepted')
  assert.equal(result.replyText, '【验收 · 《交付验收：登录页》】我收下了。')

  result = respondReceipt(desk, receipt.id, { action: 'rework', text: '按钮间距再大一点。' })
  assert.equal(receipt.receipt.status, 'rework')
  assert.equal(receipt.receipt.response, '按钮间距再大一点。')
  assert.equal(result.replyText, '【验收 · 《交付验收：登录页》】再改改：按钮间距再大一点。')

  result = respondReceipt(desk, receipt.id, { action: 'accept' })
  assert.equal(receipt.receipt.status, 'accepted', 'rework can be followed by accept')
  assert.equal(receipt.receipt.response, undefined, 'accepting clears the rework feedback')
  assert.equal(result.replyText, '【验收 · 《交付验收：登录页》】我收下了。')

  const stored = saved(state).desks[WS].notes.find((note) => note.id === receipt.id)
  assert.equal(stored.receipt.kind, 'acceptance')
  assert.equal(stored.receipt.status, 'accepted')
  assert.equal(stored.receipt.decidedAt, receipt.receipt.decidedAt)
})

test('receipt normalization regenerates option ids, drops junk statuses and keeps fields round-trippable', () => {
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          {
            id: 'r-bad', kind: 'note', role: 'receipt', body: '有问题的回执\n\n问题', color: 0,
            x: 44, y: 88, w: 400, h: 300, by: 'agent', createdAt: CREATED, updatedAt: CREATED, autoSize: true,
            receipt: {
              kind: 'decision', status: 'accepted', prompt: '问题',
              options: [{ id: 'z', label: '甲' }, { id: 'q', label: '乙' }, { id: 'x', label: '' }, { id: 'w', label: '丙' }, { id: 'v', label: '丁' }, { id: 'u', label: '戊' }],
              choiceId: 'z', response: '都不行', createdAt: CREATED, decidedAt: CREATED, demo: true, junk: 1,
            },
          },
          {
            id: 'r-choice', kind: 'note', role: 'receipt', body: '已选\n\n选一个', color: 0,
            x: 500, y: 88, w: 400, h: 300, by: 'agent', createdAt: CREATED, updatedAt: CREATED,
            receipt: { kind: 'decision', status: 'chosen', options: ['甲', '乙'], choiceId: 'b', createdAt: CREATED, decidedAt: CREATED },
          },
          {
            id: 'r-acc', kind: 'note', role: 'receipt', body: '签收\n\n收下吧', color: 0,
            x: 44, y: 460, w: 400, h: 260, by: 'agent', createdAt: CREATED, updatedAt: CREATED,
            receipt: { kind: 'acceptance', status: 'chosen', options: ['不该留下'], createdAt: CREATED },
          },
          {
            id: 'r-none', kind: 'note', role: 'receipt', body: '只有正文的回执\n\n补一句', color: 0,
            x: 500, y: 460, w: 400, h: 260, by: 'user', createdAt: CREATED, updatedAt: CREATED, folded: true,
          },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  const bad = notes.find((note) => note.id === 'r-bad')
  assert.equal(bad.receipt.kind, 'decision')
  assert.equal(bad.receipt.status, 'open', 'accepted is not a valid decision status')
  assert.deepEqual(bad.receipt.options, [{ id: 'a', label: '甲' }, { id: 'b', label: '乙' }, { id: 'c', label: '丙' }, { id: 'd', label: '丁' }])
  assert.equal('choiceId' in bad.receipt, false, 'a stale choiceId is dropped while open')
  assert.equal('decidedAt' in bad.receipt, false, 'an open receipt has no decidedAt')
  assert.equal(bad.receipt.response, '都不行')
  assert.equal(bad.receipt.demo, true)
  assert.equal('junk' in bad.receipt, false)
  assert.equal('folded' in bad, false)

  const chosen = notes.find((note) => note.id === 'r-choice')
  assert.equal(chosen.receipt.status, 'chosen')
  assert.equal(chosen.receipt.choiceId, 'b')
  assert.equal(chosen.receipt.decidedAt, CREATED)
  assert.deepEqual(chosen.receipt.options.map((option) => option.id), ['a', 'b'])

  const acc = notes.find((note) => note.id === 'r-acc')
  assert.equal(acc.receipt.kind, 'acceptance')
  assert.equal(acc.receipt.status, 'open', 'chosen is not an acceptance status')
  assert.equal('options' in acc.receipt, false)

  const none = notes.find((note) => note.id === 'r-none')
  assert.equal(none.role, 'receipt')
  assert.equal(none.receipt.kind, 'decision')
  assert.equal(none.receipt.status, 'open')
  assert.equal(none.receipt.createdAt, CREATED)
  assert.equal('folded' in none, false)

  const once = normalizeState(raw)
  assert.deepEqual(again(once), once, 'normalizing receipts twice is stable')
})

// --------------------------------------------------------------------- lives

test('live pages: creation defaults, body keeps the title first, cadence fields are validated', () => {
  const { desk } = playState()
  const manual = createLive(desk, { title: '今天先看这三件事', prompt: '看桌上的进展', body: '一、甲\n二、乙' })
  assert.equal(manual.role, 'live')
  assert.equal(noteRole(manual), 'live')
  assert.equal(manual.by, 'user')
  assert.equal(manual.w, LIVE_WIDTH)
  assert.equal(manual.body, '今天先看这三件事\n\n一、甲\n二、乙')
  assert.equal(noteTitle(manual), '今天先看这三件事')
  assert.equal(manual.live.cadence, 'manual')
  assert.equal(manual.live.auto, false)
  assert.equal(manual.live.prompt, '看桌上的进展')
  assert.equal(manual.live.updatedAt, manual.createdAt)
  assert.equal(manual.live.createdAt, manual.createdAt)
  assert.equal('time' in manual.live, false)
  assert.equal('weekday' in manual.live, false)
  assert.equal('history' in manual.live, false)
  assert.equal(isFoldedNote(manual), false)
  assert.match(objectSummary(manual), /^今天先看这三件事 · 更新于 /)

  const bare = createLive(desk, { title: '空活页', prompt: '先空着' })
  assert.equal(bare.body, '空活页')
  assert.ok(bare.h >= 200)

  const withTitle = createLive(desk, { title: '带标题', prompt: '看', body: '带标题\n\n第一行已经是标题' })
  assert.equal(withTitle.body, '带标题\n\n第一行已经是标题', 'the title is not duplicated')

  const daily = createLive(desk, { title: '每天看', prompt: '看', cadence: 'daily', body: '今日' })
  assert.equal(daily.live.cadence, 'daily')
  assert.equal(daily.live.time, '09:00')
  assert.equal(daily.live.auto, true)
  assert.equal('weekday' in daily.live, false)

  const weekly = createLive(desk, { title: '每周看', prompt: '看', cadence: 'weekly', time: '07:30', weekday: 0, auto: false }, 'agent')
  assert.equal(weekly.by, 'agent')
  assert.equal(weekly.live.time, '07:30')
  assert.equal(weekly.live.weekday, 0)
  assert.equal(weekly.live.auto, false)

  const weeklyDefault = createLive(desk, { title: '默认周', prompt: '看', cadence: 'weekly' })
  assert.equal(weeklyDefault.live.time, '09:00')
  assert.equal(weeklyDefault.live.weekday, 1, 'weekly defaults to Monday')

  assert.throws(() => createLive(desk, { title: '', prompt: '看' }), /标题/)
  assert.throws(() => createLive(desk, { title: '缺要求', prompt: '  ' }), /刷新要求/)
  assert.throws(() => createLive(desk, { title: '错节奏', prompt: '看', cadence: 'hourly' }), /刷新频率/)
  assert.throws(() => createLive(desk, { title: '错时间', prompt: '看', cadence: 'daily', time: '25:00' }), /HH:MM/)
  assert.throws(() => createLive(desk, { title: '错星期', prompt: '看', cadence: 'weekly', weekday: 7 }), /0 到 6/)
  assert.throws(() => createLive(desk, { title: '错正文', prompt: '看', body: 42 }), /文字/)
  assert.throws(() => createLive(desk, { title: '太长', prompt: '看', body: 'x'.repeat(MAX_LIVE_BODY + 1) }), /太长/)
  assert.equal('history' in manual.live, false)
})

test('updateLive archives old bodies (max 5, newest last), keeps the title, clears pendingAt and fits size', () => {
  const { state, desk } = playState()
  const live = createLive(desk, { title: '每日进展', prompt: '看进展', cadence: 'daily', body: '版本 0', sessionId: 's-live' })
  live.live.pendingAt = '2026-12-26T02:00:00.000Z'
  live.live.lastAutoAt = '2026-12-26T01:30:00.000Z'

  updateLive(desk, live.id, { body: '版本 1' })
  assert.equal(live.body, '每日进展\n\n版本 1')
  assert.equal(noteTitle(live), '每日进展')
  assert.equal('pendingAt' in live.live, false, 'a write-back clears the pending refresh marker')
  assert.equal(live.live.lastAutoAt, '2026-12-26T01:30:00.000Z')
  assert.equal(live.live.history.length, 1)
  assert.equal(live.live.history[0].body, '每日进展\n\n版本 0')
  assert.ok(Number.isFinite(Date.parse(live.live.history[0].at)), 'history keeps the time the old version was current')
  assert.equal(live.live.updatedAt, live.updatedAt)

  for (let i = 2; i <= 6; i += 1) updateLive(desk, live.id, { body: `版本 ${i}` })
  assert.equal(live.live.history.length, MAX_LIVE_HISTORY)
  assert.equal(live.body, '每日进展\n\n版本 6')
  assert.match(live.live.history[0].body, /版本 1$/, 'oldest kept version follows the title')
  assert.match(live.live.history.at(-1).body, /版本 5$/, 'newest old version is last')
  for (const entry of live.live.history) {
    assert.equal(typeof entry.at, 'string')
    assert.ok(entry.body.startsWith('每日进展\n\n'))
  }

  // Passing the title explicitly is fine; passing no title keeps it.
  updateLive(desk, live.id, { body: '每日进展\n\n版本 7' })
  assert.equal(live.body, '每日进展\n\n版本 7')
  const before = saved(state).desks[WS].notes.find((note) => note.id === live.id)
  assert.equal(before.live.history.length, MAX_LIVE_HISTORY)
  assert.match(before.live.history.at(-1).body, /版本 6$/)
  assert.equal(before.live.updatedAt, live.live.updatedAt)

  // A changed body is kept in history; rewriting the same body is not.
  const count = live.live.history.length
  updateLive(desk, live.id, { body: '每日进展\n\n版本 7' })
  assert.equal(live.live.history.length, count, 'an identical refresh does not duplicate history')

  // Long content fits the taller paper; manual resizing opts out of auto-fit.
  const long = '很长的一行。'.repeat(80)
  updateLive(desk, live.id, { body: `每日进展\n\n${long}` })
  assert.ok(live.h > 300)
  assert.ok(live.h <= 760)
  live.autoSize = false
  live.w = 380
  live.h = 222
  updateLive(desk, live.id, { body: '每日进展\n\n版本 8' })
  assert.equal(live.w, 380)
  assert.equal(live.h, 222)

  assert.throws(() => updateLive(desk, 'missing', { body: 'x' }), /找不到这张活页/)
  const plain = createNote(desk, { body: '普通便签' }, 'user')
  assert.throws(() => updateLive(desk, plain.id, { body: 'x' }), /找不到这张活页/)
  assert.throws(() => updateLive(desk, live.id, { body: '   ' }), /不能为空/)
  assert.throws(() => updateLive(desk, live.id, {}), /缺少/)
  assert.throws(() => updateLive(desk, live.id, { body: 'x'.repeat(MAX_LIVE_BODY + 1) }), /太长/)

  const restored = saved(state).desks[WS].notes.find((note) => note.id === live.id)
  assert.equal(restored.live.history.length, MAX_LIVE_HISTORY)
  assert.equal(restored.live.prompt, '看进展')
  assert.equal(restored.live.cadence, 'daily')
  assert.equal(restored.live.sessionId, 's-live')
  assert.equal(restored.live.lastAutoAt, '2026-12-26T01:30:00.000Z')
  assert.equal('pendingAt' in restored.live, false)
})

test('live normalization: cadence fallbacks, auto defaults, time/weekday defaults, history trimming', () => {
  const history = []
  for (let i = 0; i < 8; i += 1) history.push({ at: `2026-12-2${i}T01:00:00.000Z`, body: `旧版 ${i}`, extra: 1 })
  history.push({ at: 'bad', body: '   ' })
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          {
            id: 'l-daily', kind: 'note', role: 'live', body: '日常活页\n\n内容', color: 0,
            x: 44, y: 88, w: 400, h: 300, by: 'user', createdAt: CREATED, updatedAt: '2026-12-25T00:00:00.000Z', autoSize: true,
            live: { prompt: '看', cadence: 'daily', time: 'bad', auto: undefined, history, pendingAt: '2026-12-26T02:00:00.000Z', lastAutoAt: '2026-12-26T01:00:00.000Z', sessionId: 's1', junk: 1 },
          },
          {
            id: 'l-weekly', kind: 'note', role: 'live', body: '每周活页\n\n内容', color: 0,
            x: 500, y: 88, w: 400, h: 300, by: 'agent', createdAt: CREATED, updatedAt: CREATED,
            live: { prompt: '看', cadence: 'weekly', auto: false },
          },
          {
            id: 'l-manual', kind: 'note', role: 'live', body: '手动活页', color: 0,
            x: 44, y: 460, w: 400, h: 300, by: 'user', createdAt: CREATED, updatedAt: CREATED,
            live: { prompt: '看', cadence: 'weird', time: '10:00', weekday: 3, auto: true, updatedAt: '2026-12-26T03:00:00.000Z' },
          },
          {
            id: 'l-none', kind: 'note', role: 'live', body: '只有正文', color: 0,
            x: 500, y: 460, w: 400, h: 300, by: 'user', createdAt: CREATED, updatedAt: CREATED, folded: true,
          },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  const daily = notes.find((note) => note.id === 'l-daily')
  assert.equal(daily.live.cadence, 'daily')
  assert.equal(daily.live.time, '09:00')
  assert.equal(daily.live.auto, true)
  assert.equal('weekday' in daily.live, false)
  assert.equal(daily.live.history.length, 5)
  assert.equal(daily.live.history[0].body, '旧版 3')
  assert.equal(daily.live.history.at(-1).body, '旧版 7')
  assert.deepEqual(Object.keys(daily.live.history[0]).sort(), ['at', 'body'])
  assert.equal(daily.live.pendingAt, '2026-12-26T02:00:00.000Z')
  assert.equal(daily.live.lastAutoAt, '2026-12-26T01:00:00.000Z')
  assert.equal(daily.live.sessionId, 's1')
  assert.equal(daily.live.updatedAt, '2026-12-25T00:00:00.000Z')
  assert.equal('junk' in daily.live, false)

  const weekly = notes.find((note) => note.id === 'l-weekly')
  assert.equal(weekly.live.cadence, 'weekly')
  assert.equal(weekly.live.time, '09:00')
  assert.equal(weekly.live.weekday, 1)
  assert.equal(weekly.live.auto, false)

  const manual = notes.find((note) => note.id === 'l-manual')
  assert.equal(manual.live.cadence, 'manual')
  assert.equal(manual.live.auto, false)
  assert.equal('time' in manual.live, false)
  assert.equal('weekday' in manual.live, false)
  assert.equal(manual.live.updatedAt, '2026-12-26T03:00:00.000Z')

  const none = notes.find((note) => note.id === 'l-none')
  assert.equal(none.role, 'live')
  assert.equal(none.live.cadence, 'manual')
  assert.equal(none.live.prompt, '')
  assert.equal('folded' in none, false)

  const once = normalizeState(raw)
  assert.deepEqual(again(once), once)
})

test('liveIsDue: daily and weekly schedules, auto flag, and manual refreshes postponing the next one', () => {
  const dailyLive = (updatedAt, extra = {}) => ({ cadence: 'daily', time: '09:00', auto: true, updatedAt, ...extra })
  // Last updated yesterday 10:00; yesterday's 09:00 slot had already passed.
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 26, 10, 0)), local(2026, 12, 26, 23, 0)), false)
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 26, 10, 0)), local(2026, 12, 27, 8, 59)), false)
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 26, 10, 0)), local(2026, 12, 27, 9, 0)), true)
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 26, 10, 0)), local(2026, 12, 28, 12, 0)), true)
  // Refreshed at 09:05 today: this morning's slot no longer counts, tomorrow's does.
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 27, 9, 5)), local(2026, 12, 27, 12, 0)), false)
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 27, 9, 5)), local(2026, 12, 28, 8, 59)), false)
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 27, 9, 5)), local(2026, 12, 28, 9, 1)), true)
  // Exactly at the scheduled minute counts as due (strictly newer than updatedAt).
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 26, 9, 0)), local(2026, 12, 27, 9, 0)), true)
  // Missed yesterday before the first update? updatedAt at 09:00 means it was on time.
  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 26, 9, 0)), local(2026, 12, 26, 18, 0)), false)

  assert.equal(liveIsDue(dailyLive(localIso(2026, 12, 26, 10, 0), { auto: false }), local(2026, 12, 28, 12, 0)), false)
  assert.equal(liveIsDue({ cadence: 'manual', updatedAt: localIso(2020, 1, 1, 0, 0) }, local(2026, 12, 28, 12, 0)), false)
  assert.equal(liveIsDue(null), false)
  assert.equal(liveIsDue({}, local(2026, 12, 28, 12, 0)), false)

  // Weekly, Monday 09:00 (2026-12-28 is a Monday). Updated exactly on time.
  const weekly = (updatedAt, extra = {}) => ({ cadence: 'weekly', weekday: 1, time: '09:00', auto: true, updatedAt, ...extra })
  assert.equal(liveIsDue(weekly(localIso(2026, 12, 28, 9, 0)), local(2026, 12, 29, 10, 0)), false, 'this week already updated')
  assert.equal(liveIsDue(weekly(localIso(2026, 12, 28, 9, 0)), local(2027, 1, 4, 8, 59)), false, 'one minute early')
  assert.equal(liveIsDue(weekly(localIso(2026, 12, 28, 9, 0)), local(2027, 1, 4, 9, 0)), true, 'next Monday 09:00')
  assert.equal(liveIsDue(weekly(localIso(2026, 12, 28, 9, 0)), local(2027, 1, 6, 12, 0)), true, 'still due later that week')
  // Default weekday (Monday) and default time (09:00) when absent.
  assert.equal(liveIsDue({ cadence: 'weekly', auto: true, updatedAt: localIso(2026, 12, 28, 9, 0) }, local(2027, 1, 4, 9, 0)), true)
  // Weekly custom weekday: 3 = Wednesday. Updated Wed 2026-12-30 10:00 (after 09:00).
  const wed = weekly(localIso(2026, 12, 30, 10, 0), { weekday: 3 })
  assert.equal(liveIsDue(wed, local(2026, 12, 31, 12, 0)), false)
  assert.equal(liveIsDue(wed, local(2027, 1, 6, 8, 59)), false)
  assert.equal(liveIsDue(wed, local(2027, 1, 6, 9, 0)), true)
  // Weekly auto off.
  assert.equal(liveIsDue(weekly(localIso(2026, 12, 28, 9, 0), { auto: false }), local(2027, 1, 6, 12, 0)), false)
  // A live created right now for daily 09:00 is not due until the next 09:00 slot.
  // Dates are derived from the real creation time so this stays true on any day.
  const created = createLive(ensureDesk(seedState(), WS), { title: '刚建', prompt: '看', cadence: 'daily' })
  const createdMs = Date.parse(created.live.updatedAt)
  const nextSlot = new Date(createdMs)
  nextSlot.setHours(9, 0, 0, 0)
  while (nextSlot.getTime() <= createdMs) nextSlot.setDate(nextSlot.getDate() + 1)
  assert.equal(liveIsDue(created.live, new Date(createdMs)), false, 'not due at the moment it was created')
  assert.equal(liveIsDue(created.live, new Date(nextSlot.getTime() - 60_000)), false, 'not due a minute early')
  assert.equal(liveIsDue(created.live, nextSlot), true, 'due at the next 09:00 slot')
})

// ---------------------------------------------------------------------- clips

test('clips: quote is the body, source fields are normalized and inferred, limits are enforced', () => {
  const { state, desk } = playState()
  const target = createNote(desk, { body: '被引用的纸\n内容' }, 'user')
  const clip = createClip(desk, {
    quote: '这是一句值得留下的话。\n第二行。', sourceLabel: '  来自那段对话  ', sourceKind: 'session', sessionId: 's-clip', url: 'example.com/x', noteId: target.id,
  })
  assert.equal(clip.role, 'clip')
  assert.equal(noteRole(clip), 'clip')
  assert.equal(clip.by, 'user')
  assert.equal(clip.w, CLIP_WIDTH)
  assert.equal(clip.body, '这是一句值得留下的话。\n第二行。')
  assert.equal(noteTitle(clip), '这是一句值得留下的话。')
  assert.match(objectSummary(clip), /^这是一句值得留下的话。 第二行。/)
  assert.deepEqual(clip.clip, {
    sourceLabel: '来自那段对话', sourceKind: 'session', sessionId: 's-clip', url: 'https://example.com/x', noteId: target.id,
  })
  assert.equal(isFoldedNote(clip), false)
  clip.folded = true
  assert.equal(isFoldedNote(clip), false)

  assert.deepEqual(createClip(desk, { quote: '手动来源', sourceLabel: '书' }).clip, { sourceLabel: '书', sourceKind: 'manual' })
  assert.equal(createClip(desk, { quote: '从会话', sessionId: 's1' }).clip.sourceKind, 'session')
  assert.equal(createClip(desk, { quote: '从链接', url: 'https://example.com/a' }).clip.sourceKind, 'link')
  assert.equal(createClip(desk, { quote: '从便签', noteId: 'n-1' }).clip.sourceKind, 'note')
  // Explicit valid kind wins; invalid kind falls back to inference.
  assert.equal(createClip(desk, { quote: '指定', sourceKind: 'note', sessionId: 's1' }).clip.sourceKind, 'note')
  assert.equal(createClip(desk, { quote: '乱写', sourceKind: 'poster', noteId: 'n-1' }).clip.sourceKind, 'note')
  assert.deepEqual(createClip(desk, { quote: '光秃秃' }).clip, { sourceKind: 'manual' })
  assert.equal(createClip(desk, { quote: '长标签', sourceLabel: 'x'.repeat(MAX_CLIP_SOURCE + 30) }).clip.sourceLabel.length, MAX_CLIP_SOURCE)

  assert.throws(() => createClip(desk, { quote: '   ' }), /引文/)
  assert.throws(() => createClip(desk, {}), /引文/)
  assert.throws(() => createClip(desk, { quote: 'x'.repeat(MAX_CLIP_QUOTE + 1) }), /太长/)
  assert.throws(() => createClip(desk, { quote: '有网址', url: 'javascript:alert(1)' }), /网址/)
  assert.equal(createClip(desk, { quote: 'x'.repeat(MAX_CLIP_QUOTE) }).body.length, MAX_CLIP_QUOTE)

  const stored = saved(state).desks[WS].notes.find((note) => note.id === clip.id)
  assert.deepEqual(stored.clip, clip.clip)
  assert.equal(stored.role, 'clip')
  assert.equal(stored.body, clip.body)
  assert.equal('folded' in stored, false)
})

test('clip normalization drops bad urls/kinds, infers sourceKind and caps body and label', () => {
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          {
            id: 'c-1', kind: 'note', role: 'clip', body: 'x'.repeat(MAX_CLIP_QUOTE + 300), color: 0,
            x: 44, y: 88, w: 340, h: 200, by: 'user', createdAt: CREATED, updatedAt: CREATED,
            clip: { sourceKind: 'poster', sessionId: 's9', url: 'javascript:alert(1)', sourceLabel: 'y'.repeat(MAX_CLIP_SOURCE + 40) },
          },
          {
            id: 'c-2', kind: 'note', role: 'clip', body: '链接剪报', color: 0,
            x: 400, y: 88, w: 340, h: 200, by: 'user', createdAt: CREATED, updatedAt: CREATED,
            clip: { url: 'example.com/a' },
          },
          {
            id: 'c-3', kind: 'note', role: 'clip', body: '没有来源字段', color: 0,
            x: 760, y: 88, w: 340, h: 200, by: 'user', createdAt: CREATED, updatedAt: CREATED,
          },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  const one = notes.find((note) => note.id === 'c-1')
  assert.equal(one.role, 'clip')
  assert.equal(one.body.length, MAX_CLIP_QUOTE)
  assert.equal(one.clip.sourceKind, 'session')
  assert.equal(one.clip.sessionId, 's9')
  assert.equal('url' in one.clip, false, 'an unsafe url is dropped')
  assert.equal(one.clip.sourceLabel.length, MAX_CLIP_SOURCE)
  const two = notes.find((note) => note.id === 'c-2')
  assert.equal(two.clip.sourceKind, 'link')
  assert.equal(two.clip.url, 'https://example.com/a')
  const three = notes.find((note) => note.id === 'c-3')
  assert.deepEqual(three.clip, { sourceKind: 'manual' })

  const once = normalizeState(raw)
  assert.deepEqual(again(once), once)
})

// -------------------------------------------------------------------- compare

test('compare (text): both sides required, labels default, body is readable, size caps enforced', () => {
  const { state, desk } = playState()
  const cmp = createCompare(desk, { title: '文案前后', before: '旧的说法', after: '新的说法' })
  assert.equal(cmp.role, 'compare')
  assert.equal(noteRole(cmp), 'compare')
  assert.equal(cmp.by, 'user')
  assert.equal(cmp.w, COMPARE_TEXT_WIDTH)
  assert.ok(cmp.h >= 240 && cmp.h <= 760)
  assert.equal(cmp.body, '文案前后\n\n改前\n旧的说法\n\n改后\n新的说法')
  assert.deepEqual(cmp.compare, { mode: 'text', before: '旧的说法', after: '新的说法', beforeLabel: '改前', afterLabel: '改后' })
  assert.equal(noteTitle(cmp), '文案前后')
  assert.equal(objectSummary(cmp), '文案前后 · 文字对照')
  assert.equal(isFoldedNote(cmp), false)

  const labelled = createCompare(desk, { title: '改标题前后', before: '旧标题', after: '新标题', beforeLabel: '上线前', afterLabel: '上线后' }, 'agent')
  assert.equal(labelled.by, 'agent')
  assert.equal(labelled.compare.beforeLabel, '上线前')
  assert.equal(labelled.compare.afterLabel, '上线后')
  assert.equal(labelled.body, '改标题前后\n\n改前\n旧标题\n\n改后\n新标题', 'the readable body keeps the fixed 改前/改后 headings')

  const untitled = createCompare(desk, { before: '甲', after: '乙' })
  assert.equal(noteTitle(untitled), '前后对照')
  assert.equal(untitled.compare.beforeLabel, '改前')

  assert.throws(() => createCompare(desk, { title: '缺后', before: '只有改前' }), /两段文字/)
  assert.throws(() => createCompare(desk, { title: '空', before: '  ', after: '乙' }), /两段文字/)
  assert.throws(() => createCompare(desk, { title: '太长', before: 'x'.repeat(MAX_COMPARE_SIDE + 1), after: '乙' }), /太长/)
  assert.throws(() => createCompare(desk, { title: '太长', before: '甲', after: 'x'.repeat(MAX_COMPARE_SIDE + 1) }), /太长/)
  const maxed = createCompare(desk, { title: '刚好', before: 'x'.repeat(MAX_COMPARE_SIDE), after: 'y'.repeat(MAX_COMPARE_SIDE) })
  assert.equal(maxed.compare.before.length, MAX_COMPARE_SIDE)
  assert.equal(maxed.compare.after.length, MAX_COMPARE_SIDE)
  assert.ok(maxed.h <= 760)

  const stored = saved(state).desks[WS].notes.find((note) => note.id === cmp.id)
  assert.deepEqual(stored.compare, cmp.compare)
  assert.equal(stored.body, cmp.body)
  assert.equal(stored.role, 'compare')
  assert.equal('folded' in stored, false)
})

test('compare (image): both ids must be this desk\'s images; body names them; missing refs survive', () => {
  const { state, desk } = playState()
  const before = createImage(desk, { mime: 'image/png', naturalW: 800, naturalH: 600, name: '改前.png' }, 'user')
  const after = createImage(desk, { mime: 'image/jpeg', naturalW: 800, naturalH: 600, name: '改后.jpg' }, 'user')
  const note = createNote(desk, { body: '不是图片' }, 'user')
  const other = createImage(desk, { mime: 'image/png', naturalW: 100, naturalH: 100, name: '另一张.png' }, 'user')

  const cmp = createCompare(desk, { title: '图前后', beforeImageId: before.id, afterImageId: after.id })
  assert.equal(cmp.role, 'compare')
  assert.equal(cmp.w, COMPARE_IMAGE_WIDTH)
  assert.equal(cmp.h, 440)
  assert.deepEqual(cmp.compare, {
    mode: 'image', beforeImageId: before.id, afterImageId: after.id, beforeLabel: '改前', afterLabel: '改后',
  })
  assert.equal(cmp.body, '图前后\n\n改前图：改前.png；改后图：改后.jpg')
  assert.equal(objectSummary(cmp), '图前后 · 图片对照')
  assert.equal(isFoldedNote(cmp), false)

  const custom = createCompare(desk, { title: '自定义标签', beforeImageId: before.id, afterImageId: other.id, beforeLabel: 'A', afterLabel: 'B' }, 'agent')
  assert.equal(custom.by, 'agent')
  assert.equal(custom.compare.beforeLabel, 'A')
  assert.equal(custom.compare.afterLabel, 'B')

  assert.throws(() => createCompare(desk, { title: '缺图', beforeImageId: before.id }), /两张图片/)
  assert.throws(() => createCompare(desk, { title: '缺图', beforeImageId: before.id, afterImageId: 'missing' }), /找不到改后图片/)
  assert.throws(() => createCompare(desk, { title: '错图', beforeImageId: 'missing', afterImageId: after.id }), /找不到改前图片/)
  assert.throws(() => createCompare(desk, { title: '非图', beforeImageId: note.id, afterImageId: after.id }), /找不到改前图片/)
  assert.throws(() => createCompare(desk, { title: '非图', beforeImageId: before.id, afterImageId: note.id }), /找不到改后图片/)
  assert.throws(() => createCompare(desk, { title: '只有文字模式', mode: 'image', before: '甲', after: '乙' }), /两张图片/)
  // Explicit text mode ignores stray image ids and uses the text sides instead.
  const textWins = createCompare(desk, { title: '文字优先', mode: 'text', before: '甲', after: '乙', beforeImageId: before.id })
  assert.equal(textWins.compare.mode, 'text')

  // Deleting an image leaves the comparison intact; missing ids are tolerated by normalization.
  op(state, { type: 'delete-note', noteId: after.id })
  assert.equal(cmp.compare.afterImageId, after.id)
  const stored = saved(state).desks[WS].notes.find((item) => item.id === cmp.id)
  assert.equal(stored.compare.mode, 'image')
  assert.equal(stored.compare.afterImageId, after.id)
  assert.equal(stored.compare.beforeImageId, before.id)
})

test('compare normalization: missing mode infers from image ids, text sides cap at 4000, junk is dropped', () => {
  const text = { before: 'x'.repeat(MAX_COMPARE_SIDE + 500), after: '新', beforeLabel: '', afterLabel: '年后', mode: 'weird' }
  const image = { beforeImageId: 'n-missing', afterImageId: 'n-gone', beforeLabel: '前' }
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          { id: 'n-cmp-text', kind: 'note', role: 'compare', body: '文字对照\n\n改前\nx\n\n改后\n新', color: 0, x: 44, y: 88, w: 560, h: 300, by: 'agent', createdAt: CREATED, updatedAt: CREATED, compare: text },
          { id: 'n-cmp-image', kind: 'note', role: 'compare', body: '图对照\n\n改前图：甲；改后图：乙', color: 0, x: 650, y: 88, w: 600, h: 440, by: 'agent', createdAt: CREATED, updatedAt: CREATED, compare: image },
          { id: 'n-cmp-none', kind: 'note', role: 'compare', body: '没字段的对照', color: 0, x: 44, y: 460, w: 560, h: 260, by: 'user', createdAt: CREATED, updatedAt: CREATED },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  const textNote = notes.find((note) => note.id === 'n-cmp-text')
  assert.equal(textNote.compare.mode, 'text', 'a weird mode without image ids falls back to text')
  assert.equal(textNote.compare.before.length, MAX_COMPARE_SIDE)
  assert.equal(textNote.compare.after, '新')
  assert.equal(textNote.compare.beforeLabel, '改前')
  assert.equal(textNote.compare.afterLabel, '年后')
  assert.equal('beforeImageId' in textNote.compare, false)
  assert.equal('afterImageId' in textNote.compare, false)

  const imageNote = notes.find((note) => note.id === 'n-cmp-image')
  assert.equal(imageNote.compare.mode, 'image', 'image ids infer image mode')
  assert.equal(imageNote.compare.beforeImageId, 'n-missing')
  assert.equal(imageNote.compare.afterImageId, 'n-gone')
  assert.equal(imageNote.compare.beforeLabel, '前')
  assert.equal(imageNote.compare.afterLabel, '改后')

  const none = notes.find((note) => note.id === 'n-cmp-none')
  assert.equal(none.compare.mode, 'text')
  assert.deepEqual(none.compare, { mode: 'text', before: '', after: '', beforeLabel: '改前', afterLabel: '改后' })

  const once = normalizeState(raw)
  assert.deepEqual(again(once), once)
})

// --------------------------------------------------------------------- stacks

test('stacks: default shape, member hiding, normalization round-trip and add-ref expansion', () => {
  const { state, desk } = playState()
  const a = createNote(desk, { body: '发布清单\n一、冻结文案', autoSize: false, w: 286, h: 160 }, 'user')
  const b = createNote(desk, { body: '发布公告\n草稿', autoSize: false, w: 286, h: 160 }, 'user')

  const stack = createStack(desk, { title: '发布资料', noteIds: [a.id, b.id], color: 2, x: 700, y: 500 })
  assert.equal(stack.kind, 'stack')
  assert.equal(objectKind(stack), 'stack')
  assert.equal(noteTitle(stack), '发布资料')
  assert.equal(objectSummary(stack), '发布资料 · 2 张')
  assert.equal(stack.title, '发布资料')
  assert.deepEqual(stack.noteIds, [a.id, b.id])
  assert.equal(stack.w, 300)
  assert.equal(stack.h, 150)
  assert.equal(stack.x, 700)
  assert.equal(stack.y, 500)
  assert.equal(stack.color, 2)
  assert.equal(stack.by, 'user')
  assert.equal(a.stackedInto, stack.id)
  assert.equal(b.stackedInto, stack.id)
  assert.equal(isCanvasNote(a), false, 'a stacked paper is not on the canvas')
  assert.equal(isCanvasNote(b), false)
  assert.equal(isCanvasNote(stack), true)
  assert.deepEqual(visibleNotes(desk).map((note) => note.id), [stack.id])
  assert.equal(noteRole(stack), 'object')

  const bare = createStack(desk, { noteIds: [createNote(desk, { body: '单张' }, 'user').id] })
  assert.equal(bare.title, '一叠')
  assert.equal(noteTitle(bare), '一叠')
  assert.equal(bare.w, 300)
  assert.equal(bare.h, 150)
  assert.equal('color' in bare, false)
  assert.equal(bare.by, 'user')

  op(state, { type: 'add-ref', sessionId: 's-stack', noteId: stack.id })
  assert.deepEqual(desk.refs['s-stack'], [a.id, b.id], 'add-ref expands the stack to its members and never pins the stack card')
  op(state, { type: 'add-refs', sessionId: 's-stack2', noteIds: [bare.id, a.id] })
  assert.deepEqual(desk.refs['s-stack2'], [bare.noteIds[0], a.id])

  const stored = saved(state).desks[WS]
  const savedStack = stored.notes.find((note) => note.id === stack.id)
  assert.deepEqual(savedStack.noteIds, [a.id, b.id])
  assert.equal(savedStack.color, 2)
  assert.equal(stored.notes.find((note) => note.id === a.id).stackedInto, stack.id)
  assert.equal(stored.notes.find((note) => note.id === b.id).stackedInto, stack.id)
  assert.equal(savedStack.title, '发布资料')
  assert.equal('folded' in savedStack, false)

  // A stack member cannot be pulled into a second stack, and zones/stacks never become members.
  const c = createNote(desk, { body: '另一张' }, 'user')
  const zone = createZone(desk, { title: '区' })
  const second = createStack(desk, { title: '第二叠', noteIds: [a.id, c.id, zone.id, stack.id, c.id] })
  assert.deepEqual(second.noteIds, [c.id], 'already-stacked papers, zones, stacks and duplicates are skipped')
  assert.equal(a.stackedInto, stack.id)
  assert.equal(c.stackedInto, second.id)
  assert.throws(() => createStack(desk, { noteIds: [a.id] }), /至少需要一张纸/)
  assert.throws(() => createStack(desk, { noteIds: [zone.id] }), /至少需要一张纸/)
  assert.throws(() => createStack(desk, { noteIds: [] }), /至少需要一张纸/)
  assert.throws(() => createStack(desk, {}), /至少需要一张纸/)
  assert.throws(() => createStack(desk, { noteIds: [c.id], title: 'x', color: 9 }), /颜色/)
})

test('createStack caps members at 12 and rejects archived papers', () => {
  const { state, desk } = playState()
  const notes = []
  for (let i = 0; i < 14; i += 1) notes.push(createNote(desk, { body: `成员 ${i}`, autoSize: false, w: 286, h: 120 }, 'user'))
  const archived = createNote(desk, { body: '收起的纸', autoSize: false, w: 286, h: 120 }, 'user')
  op(state, { type: 'archive-note', noteId: archived.id })
  const stack = createStack(desk, { title: '大叠', noteIds: [...notes.map((note) => note.id), archived.id] })
  assert.equal(stack.noteIds.length, MAX_STACK_MEMBERS)
  assert.deepEqual(stack.noteIds, notes.slice(0, 12).map((note) => note.id))
  assert.equal(notes[12].stackedInto, undefined)
  assert.equal(archived.stackedInto, undefined)
  assert.equal(isCanvasNote(notes[12]), true)
  const savedStack = saved(state).desks[WS].notes.find((note) => note.id === stack.id)
  assert.equal(savedStack.noteIds.length, MAX_STACK_MEMBERS)
})

test('deleting a stack or its members keeps noteIds and stackedInto consistent; empty stacks disappear', () => {
  const { state, desk } = playState()
  const a = createNote(desk, { body: '甲' }, 'user')
  const b = createNote(desk, { body: '乙' }, 'user')
  const c = createNote(desk, { body: '丙' }, 'user')
  const d = createNote(desk, { body: '丁' }, 'user')

  // Unstack: members come back, the stack goes away, refs stay on the members.
  const first = createStack(desk, { title: '第一叠', noteIds: [a.id, b.id] })
  op(state, { type: 'add-ref', sessionId: 's1', noteId: first.id })
  assert.deepEqual(desk.refs.s1, [a.id, b.id])
  const removed = unstack(desk, first.id)
  assert.equal(removed.id, first.id)
  assert.equal(desk.notes.some((note) => note.id === first.id), false)
  assert.equal(desk.notes.some((note) => note.id === a.id), true)
  assert.equal(desk.notes.some((note) => note.id === b.id), true)
  assert.equal('stackedInto' in a, false)
  assert.equal('stackedInto' in b, false)
  assert.equal(isCanvasNote(a), true)
  assert.equal(isCanvasNote(b), true)
  assert.deepEqual(desk.refs.s1, [a.id, b.id], 'members stay referenced after unstacking')
  assert.throws(() => unstack(desk, first.id), /找不到这一叠/)
  assert.throws(() => unstack(desk, a.id), /找不到这一叠/)

  // Delete a member: it leaves noteIds; the stack stays while anything remains.
  const second = createStack(desk, { title: '第二叠', noteIds: [c.id, d.id] })
  op(state, { type: 'add-refs', sessionId: 's2', noteIds: [second.id] })
  assert.deepEqual(desk.refs.s2, [c.id, d.id])
  op(state, { type: 'delete-note', noteId: c.id })
  assert.equal(desk.notes.some((note) => note.id === c.id), false)
  assert.equal(desk.notes.some((note) => note.id === second.id), true)
  assert.deepEqual(second.noteIds, [d.id])
  assert.equal(d.stackedInto, second.id)
  assert.deepEqual(desk.refs.s2, [d.id], 'deleting a member cleans only that member from refs')
  op(state, { type: 'delete-note', noteId: d.id })
  assert.equal(desk.notes.some((note) => note.id === second.id), false, 'the now-empty stack is removed')
  assert.equal('s2' in desk.refs, false)

  // Delete the stack itself: members return to the canvas and stay referenced.
  const e = createNote(desk, { body: '戊' }, 'user')
  const f = createNote(desk, { body: '己' }, 'user')
  const third = createStack(desk, { title: '第三叠', noteIds: [e.id, f.id] })
  op(state, { type: 'add-ref', sessionId: 's3', noteId: third.id })
  op(state, { type: 'delete-note', noteId: third.id })
  assert.equal(desk.notes.some((note) => note.id === third.id), false)
  assert.equal('stackedInto' in e, false)
  assert.equal('stackedInto' in f, false)
  assert.equal(isCanvasNote(e), true)
  assert.equal(isCanvasNote(f), true)
  assert.deepEqual(desk.refs.s3, [e.id, f.id])

  const savedDesk = saved(state).desks[WS]
  assert.equal(savedDesk.notes.some((note) => note.id === third.id), false)
  assert.equal(savedDesk.notes.find((note) => note.id === e.id).stackedInto, undefined)
})

test('stack normalization: rebuilds stackedInto from noteIds, filters junk, first stack wins, caps at 12', () => {
  const note = (id, extra = {}) => ({
    id, kind: 'note', role: 'note', body: `纸 ${id}`, color: 0, x: 44, y: 88, w: 286, h: 120,
    by: 'user', createdAt: CREATED, updatedAt: CREATED, ...extra,
  })
  const bigNotes = []
  for (let i = 1; i <= 14; i += 1) bigNotes.push(note(`m${String(i).padStart(2, '0')}`))
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          note('n1', { stackedInto: 'stack-old' }),
          note('n2'),
          note('n3'),
          note('n4'),
          note('n5', { stackedInto: 's-empty' }),
          {
            id: 'z1', kind: 'zone', title: '区', color: 0, x: 40, y: 400, w: 300, h: 200,
            by: 'user', createdAt: CREATED, updatedAt: CREATED, stackedInto: 's-a',
          },
          {
            id: 's-a', kind: 'stack', title: '叠甲', noteIds: ['n1', 'n1', 'n-missing', 'z1', 's-b', 'n2', 'n4'], x: 40, y: 400, w: 300, h: 150,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
          },
          {
            id: 's-b', kind: 'stack', title: '叠乙', noteIds: ['n1', 'n2', 'n3', 'n4', 'n3'], x: 400, y: 400, w: 300, h: 150,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
          },
          {
            id: 's-empty', kind: 'stack', title: '空叠', noteIds: ['n-missing', 'z1', 's-a', 's-b'], x: 40, y: 600, w: 300, h: 150,
            by: 'user', createdAt: CREATED, updatedAt: CREATED, stackedInto: 's-a',
          },
          {
            id: 's-big', kind: 'stack', title: '大叠', noteIds: [...bigNotes.map((item) => item.id), 'm01', 'n-missing'], x: 400, y: 600, w: 300, h: 150,
            by: 'user', createdAt: CREATED, updatedAt: CREATED,
          },
          ...bigNotes,
        ],
        refs: { s1: ['s-empty', 'n1'], s2: ['s-empty'] },
      },
    },
  }
  const normalized = normalizeState(raw).desks[WS]
  const byId = new Map(normalized.notes.map((item) => [item.id, item]))
  assert.deepEqual(normalized.refs, { s1: ['n1'] }, 'a dropped empty stack never lingers in refs')
  assert.equal(byId.has('s-empty'), false, 'an empty stack is dropped')
  assert.deepEqual(byId.get('s-a').noteIds, ['n1', 'n2', 'n4'], 'junk, zones, stacks and duplicates are filtered; first stack wins')
  assert.deepEqual(byId.get('s-b').noteIds, ['n3'], 'papers claimed by an earlier stack are skipped')
  assert.deepEqual(byId.get('s-big').noteIds, bigNotes.slice(0, 12).map((item) => item.id), 'each stack keeps at most 12')
  assert.equal(byId.get('n1').stackedInto, 's-a')
  assert.equal(byId.get('n2').stackedInto, 's-a')
  assert.equal(byId.get('n4').stackedInto, 's-a')
  assert.equal(byId.get('n3').stackedInto, 's-b')
  assert.equal('stackedInto' in byId.get('n5'), false, 'a stale stackedInto is cleared')
  assert.equal('stackedInto' in byId.get('z1'), false)
  assert.equal('stackedInto' in byId.get('s-a'), false)
  assert.equal(byId.get('m13').stackedInto, undefined)
  assert.equal('stackedInto' in byId.get('m13'), false)

  const once = normalizeState(raw)
  assert.deepEqual(again(once), once)
})

// ---------------------------------------------------------------------- zones

test('zones: default 560x380 geometry, title/color/author, update-note title and bounds', () => {
  const { state, desk } = playState()
  const zone = createZone(desk, {})
  assert.equal(zone.kind, 'zone')
  assert.equal(objectKind(zone), 'zone')
  assert.equal(zone.title, '新桌区')
  assert.equal(zone.color, 0)
  assert.equal(zone.w, 560)
  assert.equal(zone.h, 380)
  assert.equal(zone.by, 'user')
  assert.equal(Number.isFinite(zone.x) && Number.isFinite(zone.y), true)
  assert.equal(noteTitle(zone), '新桌区')
  assert.equal(objectSummary(zone), '新桌区')
  assert.equal(isCanvasNote(zone), true)
  assert.equal(noteRole(zone), 'object')
  assert.equal('body' in zone, false)

  const custom = createZone(desk, { title: '发布前', color: 3, x: 100, y: 200, w: 700, h: 500, by: 'agent' })
  assert.equal(custom.title, '发布前')
  assert.equal(custom.color, 3)
  assert.equal(custom.x, 100)
  assert.equal(custom.y, 200)
  assert.equal(custom.w, 700)
  assert.equal(custom.h, 500)
  assert.equal(custom.by, 'agent')
  assert.equal(createZone(desk, { title: 'x'.repeat(MAX_ZONE_TITLE + 20) }).title.length, MAX_ZONE_TITLE)
  assert.throws(() => createZone(desk, { color: 4 }), /桌区颜色/)
  assert.throws(() => createZone(desk, { color: 1.5 }), /桌区颜色/)

  op(state, { type: 'update-note', noteId: zone.id, patch: { title: '  新标题  ' } })
  assert.equal(zone.title, '新标题')
  op(state, { type: 'update-note', noteId: zone.id, patch: { title: 'z'.repeat(MAX_ZONE_TITLE + 30) } })
  assert.equal(zone.title.length, MAX_ZONE_TITLE)
  assert.throws(() => op(state, { type: 'update-note', noteId: zone.id, patch: { title: '   ' } }), /标题不能为空/)
  assert.throws(() => op(state, { type: 'update-note', noteId: zone.id, patch: { title: 42 } }), /title/)
  assert.throws(() => op(state, { type: 'update-note', noteId: zone.id, patch: { body: '不该有正文' } }), /桌区和一叠/)
  assert.throws(() => op(state, { type: 'update-note', noteId: zone.id, patch: { color: 1 } }), /桌区和一叠/)

  op(state, { type: 'update-note', noteId: zone.id, patch: { x: 12, y: 34, w: 99999, h: 99999 } })
  assert.equal(zone.x, 12)
  assert.equal(zone.y, 34)
  assert.equal(zone.w, 1600)
  assert.equal(zone.h, 1000)
  op(state, { type: 'update-note', noteId: zone.id, patch: { w: 1, h: 1 } })
  assert.equal(zone.w, 260)
  assert.equal(zone.h, 180)

  const stored = saved(state).desks[WS].notes.find((note) => note.id === custom.id)
  assert.equal(stored.kind, 'zone')
  assert.equal(stored.title, '发布前')
  assert.equal(stored.color, 3)
  assert.equal(stored.w, 700)
  assert.equal(stored.h, 500)
  assert.equal(stored.by, 'agent')
  assert.equal('body' in stored, false)
  assert.equal('folded' in stored, false)
})

test('zone membership is geometric: centre inside the rect, zones/archived/stacked excluded', () => {
  const { state, desk } = playState()
  const zone = createZone(desk, { title: '发布区', x: 2000, y: 2000, w: 600, h: 400 })
  const inside = fixedNote(desk, '里面', 2050, 2050)
  const outside = fixedNote(desk, '外面', 2700, 2000)
  const straddleIn = fixedNote(desk, '压线但中心在内', 2400, 2100)
  const straddleOut = fixedNote(desk, '压线但中心在外', 2500, 2000)
  const boundary = fixedNote(desk, '中心正好在右下角', 2457, 2300)
  const archived = fixedNote(desk, '已收起', 2100, 2050)
  op(state, { type: 'archive-note', noteId: archived.id })
  const insideA = fixedNote(desk, '叠内甲', 2100, 2200)
  const insideB = fixedNote(desk, '叠内乙', 2150, 2250)
  const stack = createStack(desk, { title: '叠', noteIds: [insideA.id, insideB.id], x: 2100, y: 2050 })
  const innerZone = createZone(desk, { title: '内区', x: 2300, y: 2100, w: 260, h: 180 })

  const members = zoneMembers(desk, zone.id).map((note) => note.id)
  assert.deepEqual(members, [inside.id, straddleIn.id, boundary.id], 'stack cards are not counted as papers inside a zone')
  assert.equal(members.includes(stack.id), false, 'a stack card belongs to no zone; its papers are not canvas items')
  assert.equal(members.includes(insideA.id), false, 'a stacked member leaves the canvas')
  assert.equal(members.includes(insideB.id), false)
  assert.equal(members.includes(archived.id), false)
  assert.equal(members.includes(innerZone.id), false)
  assert.equal(members.includes(outside.id), false)
  assert.equal(members.includes(straddleOut.id), false)
  assert.equal(members.includes(zone.id), false)
  assert.deepEqual(zoneMembers(desk, 'missing'), [])
  assert.deepEqual(zoneMembers(desk, outside.id), [])
  // Membership is never persisted on the papers.
  assert.equal('zoneId' in inside, false)
  assert.equal('zoneId' in stack, false)
  // Deleting the zone leaves the papers alone.
  op(state, { type: 'delete-note', noteId: zone.id })
  assert.equal(desk.notes.some((note) => note.id === zone.id), false)
  assert.equal(noteOf(state, inside.id).body, '里面')
  assert.equal(zoneMembers(desk, zone.id).length, 0)
})

test('zone normalization clamps color and falls back to a default title', () => {
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          { id: 'z-a', kind: 'zone', title: '', color: 9, x: 40, y: 40, w: 100, h: 5000, by: 'agent', createdAt: CREATED, updatedAt: CREATED, body: '不该有', folded: true },
          { id: 'z-b', kind: 'zone', title: 'x'.repeat(MAX_ZONE_TITLE + 20), x: 400, y: 40, w: 800, h: 400, by: 'user', createdAt: CREATED, updatedAt: CREATED },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  const a = notes.find((note) => note.id === 'z-a')
  assert.equal(a.kind, 'zone')
  assert.equal(a.title, '新桌区')
  assert.equal(a.color, 3, 'an out-of-range color is clamped')
  assert.equal(a.w, 260)
  assert.equal(a.h, 1000)
  assert.equal('body' in a, false)
  assert.equal('folded' in a, false)
  assert.equal(a.by, 'agent')
  const b = notes.find((note) => note.id === 'z-b')
  assert.equal(b.title.length, MAX_ZONE_TITLE)
  assert.equal(b.w, 800)
})

// ---------------------------------------------------------------------- files

test('file cards: metadata shape, derived name/ext, preview cap, author and safe paths', () => {
  const { state, desk } = playState()
  const mtime = '2026-12-25T12:00:00.000Z'
  const file = createFile(desk, {
    path: 'docs/PLAN.md', name: 'PLAN.md', ext: 'md', size: 12345.6, mtime,
    preview: '第一行\r\n第二行', by: 'agent',
  })
  assert.equal(file.kind, 'file')
  assert.equal(objectKind(file), 'file')
  assert.equal(file.by, 'agent')
  assert.equal(file.path, 'docs/PLAN.md')
  assert.equal(file.name, 'PLAN.md')
  assert.equal(file.ext, 'md')
  assert.equal(file.size, 12346)
  assert.equal(file.mtime, mtime)
  assert.equal(file.preview, '第一行\n第二行')
  assert.equal(file.w, 300)
  assert.equal(file.h, 150)
  assert.equal(noteTitle(file), 'PLAN.md')
  assert.equal(objectSummary(file), 'docs/PLAN.md')
  assert.equal(isCanvasNote(file), true)
  assert.equal(noteRole(file), 'object')
  assert.equal('body' in file, false)

  const derived = createFile(desk, { path: 'src/App.JSX' })
  assert.equal(derived.by, 'user')
  assert.equal(derived.name, 'App.JSX')
  assert.equal(derived.ext, 'jsx')
  assert.equal(derived.size, 0)
  assert.equal(derived.preview, '')
  assert.equal(typeof derived.mtime, 'string')
  assert.ok(Number.isFinite(Date.parse(derived.mtime)))

  const extGiven = createFile(desk, { path: 'notes/whatever', name: '随意', ext: '.TXT' })
  assert.equal(extGiven.ext, 'txt')

  const longPreview = createFile(desk, { path: 'big.log', preview: 'a'.repeat(MAX_FILE_PREVIEW + 500) })
  assert.equal(longPreview.preview.length, MAX_FILE_PREVIEW)

  for (const bad of ['', '/etc/passwd', '../secret.txt', 'a/../b.txt', 'a//b.txt', 'a/./b.txt', 'a/', 'C:/x.txt', 'a\u0000b']) {
    assert.throws(() => createFile(desk, { path: bad }), /文件路径无效/, `path ${JSON.stringify(bad)}`)
  }
  assert.throws(() => createFile(desk, {}), /文件路径无效/)

  const stored = saved(state).desks[WS].notes.find((note) => note.id === file.id)
  assert.deepEqual(stored, file, 'a file card round-trips exactly')
})

test('update-note on file cards: move and resize only, clamped; name/title/body are rejected', () => {
  const { state, desk } = playState()
  const file = createFile(desk, { path: 'README.md' })
  op(state, { type: 'update-note', noteId: file.id, patch: { x: 111, y: 222, w: 9999, h: 1 } })
  assert.equal(file.x, 111)
  assert.equal(file.y, 222)
  assert.equal(file.w, 460)
  assert.equal(file.h, 100)
  op(state, { type: 'update-note', noteId: file.id, patch: { w: 1, h: 9999 } })
  assert.equal(file.w, 240)
  assert.equal(file.h, 260)
  for (const patch of [{ title: '改名' }, { name: '改名.md' }, { body: '正文' }, { color: 1 }]) {
    assert.throws(() => op(state, { type: 'update-note', noteId: file.id, patch }), /文件卡/)
  }
  assert.equal(file.name, 'README.md')

  // Raw junk file entries are dropped instead of surfacing half-built cards.
  const raw = {
    version: STATE_VERSION,
    desks: {
      [WS]: {
        workspaceId: WS,
        layoutVersion: 2,
        notes: [
          { id: 'f-bad', kind: 'file', path: '../escape.txt', name: 'x', ext: 'txt', size: 1, mtime: CREATED, preview: '', x: 40, y: 40, w: 300, h: 150, by: 'user', createdAt: CREATED, updatedAt: CREATED },
          { id: 'f-ok', kind: 'file', path: 'README.md', name: '', ext: '', size: -5, mtime: '', preview: 'p'.repeat(MAX_FILE_PREVIEW + 10), x: 40, y: 300, w: 9999, h: 1, by: 'user', createdAt: CREATED, updatedAt: CREATED },
        ],
      },
    },
  }
  const notes = normalizeState(raw).desks[WS].notes
  assert.equal(notes.some((note) => note.id === 'f-bad'), false)
  const ok = notes.find((note) => note.id === 'f-ok')
  assert.equal(ok.name, 'README.md')
  assert.equal(ok.ext, 'md')
  assert.equal(ok.size, 0)
  assert.equal(ok.mtime, CREATED)
  assert.equal(ok.preview.length, MAX_FILE_PREVIEW)
  assert.equal(ok.w, 460)
  assert.equal(ok.h, 100)
})

// -------------------------------------------------------- update-note bounds

test('update-note bounds for play papers: receipt/live/clip/compare widths and stack/zone/file limits', () => {
  const { state, desk } = playState()
  const receipt = createReceipt(desk, { title: '回执', options: ['甲', '乙'] })
  const live = createLive(desk, { title: '活页', prompt: '看' })
  const clip = createClip(desk, { quote: '引文' })
  const compare = createCompare(desk, { title: '对照', before: '旧', after: '新' })
  const stack = createStack(desk, { noteIds: [createNote(desk, { body: '成员' }, 'user').id] })

  const clampWidth = (note, big, small) => {
    op(state, { type: 'update-note', noteId: note.id, patch: { w: 99999 } })
    assert.equal(note.w, big, `${noteRole(note)} max width`)
    assert.equal(note.autoSize, false, 'a manual resize opts out of auto sizing')
    op(state, { type: 'update-note', noteId: note.id, patch: { w: 1 } })
    assert.equal(note.w, small, `${noteRole(note)} min width`)
  }
  clampWidth(receipt, 560, 300)
  clampWidth(live, 560, 300)
  clampWidth(clip, 560, 280)
  clampWidth(compare, 680, 320)

  op(state, { type: 'update-note', noteId: stack.id, patch: { w: 9999, h: 9999 } })
  assert.equal(stack.w, 460)
  assert.equal(stack.h, 280)
  op(state, { type: 'update-note', noteId: stack.id, patch: { w: 1, h: 1 } })
  assert.equal(stack.w, 220)
  assert.equal(stack.h, 100)
  op(state, { type: 'update-note', noteId: stack.id, patch: { title: ' 改叠名 ' } })
  assert.equal(stack.title, '改叠名')
  op(state, { type: 'update-note', noteId: stack.id, patch: { title: 's'.repeat(MAX_STACK_TITLE + 30) } })
  assert.equal(stack.title.length, MAX_STACK_TITLE)
  assert.throws(() => op(state, { type: 'update-note', noteId: stack.id, patch: { body: '不行' } }), /桌区和一叠/)
  assert.throws(() => op(state, { type: 'update-note', noteId: stack.id, patch: { title: '' } }), /标题不能为空/)

  // Body edits on new role papers respect the role's cap.
  assert.throws(() => op(state, { type: 'update-note', noteId: clip.id, patch: { body: 'x'.repeat(MAX_CLIP_QUOTE + 1) } }), /太长/)
  op(state, { type: 'update-note', noteId: clip.id, patch: { body: 'x'.repeat(MAX_CLIP_QUOTE) } })
  assert.equal(clip.body.length, MAX_CLIP_QUOTE)
  assert.throws(() => op(state, { type: 'update-note', noteId: live.id, patch: { body: 'x'.repeat(MAX_LIVE_BODY + 1) } }), /太长/)
  assert.throws(() => op(state, { type: 'update-note', noteId: receipt.id, patch: { body: 'x'.repeat(500) } }), /太长/)

  // Existing note-kind geometry controls still work alongside the new bounds.
  op(state, { type: 'update-note', noteId: receipt.id, patch: { x: 300, y: 310 } })
  assert.equal(receipt.x, 300)
  assert.equal(receipt.y, 310)
  op(state, { type: 'update-note', noteId: receipt.id, patch: { autoSize: true } })
  assert.equal(receipt.w, RECEIPT_WIDTH)
})

// ------------------------------------------------------------- interactions

test('play papers of every role and kind survive normalize together; tidy/archive respect them', () => {
  const { state, desk } = playState()
  const userNote = createNote(desk, { body: '普通便签\n正文' }, 'user')
  const receipt = createReceipt(desk, { title: '要拍板', prompt: '选一个', options: ['甲', '乙'], sessionId: 's1', demo: true }, 'agent')
  const acceptance = createReceipt(desk, { kind: 'acceptance', title: '要验收', prompt: '看看' }, 'agent')
  const live = createLive(desk, { title: '活页标题', prompt: '每早看', cadence: 'weekly', weekday: 2, time: '08:30', body: '第一版', sessionId: 's1' }, 'agent')
  const clip = createClip(desk, { quote: '剪报引文', sourceKind: 'session', sessionId: 's1', sourceLabel: '原会话' })
  const imageBefore = createImage(desk, { mime: 'image/png', naturalW: 800, naturalH: 600, name: '甲.png' }, 'user')
  const imageAfter = createImage(desk, { mime: 'image/png', naturalW: 800, naturalH: 600, name: '乙.png' }, 'user')
  const compareText = createCompare(desk, { title: '文字对照', before: '旧', after: '新' }, 'agent')
  const compareImage = createCompare(desk, { title: '图片对照', beforeImageId: imageBefore.id, afterImageId: imageAfter.id }, 'agent')
  respondReceipt(desk, receipt.id, { action: 'choose', choiceId: 'a' })
  respondReceipt(desk, acceptance.id, { action: 'rework', text: '再收紧一点' })
  updateLive(desk, live.id, { body: '第二版' })
  setMarks(desk, userNote.id, { corner: 'focus' })
  setReminder(desk, userNote.id, { at: '2026-12-27T01:00:00.000Z', text: '回来看看' })
  const scratch = createScratch(desk, { body: '临时草稿' })
  const memberNote = createNote(desk, { body: '叠内纸' }, 'user')
  const stack = createStack(desk, { title: '一叠资料', noteIds: [memberNote.id] })
  const zone = createZone(desk, { title: '发布前', color: 2 })
  const file = createFile(desk, { path: 'README.md', name: 'README.md', ext: 'md', size: 10, mtime: CREATED, preview: 'hello', by: 'agent' })

  assert.equal('scratch' in scratch, true)
  const once = saved(state)
  const deskOnce = once.desks[WS]
  const ids = (role) => deskOnce.notes.filter((note) => note.role === role).map((note) => note.id).sort()
  assert.deepEqual(ids('receipt'), [receipt.id, acceptance.id].sort())
  assert.deepEqual(ids('live'), [live.id])
  assert.deepEqual(ids('clip'), [clip.id])
  assert.deepEqual(ids('compare'), [compareText.id, compareImage.id].sort())
  const savedReceipt = deskOnce.notes.find((note) => note.id === receipt.id)
  assert.equal(savedReceipt.receipt.status, 'chosen')
  assert.equal(savedReceipt.receipt.choiceId, 'a')
  assert.equal(savedReceipt.receipt.demo, true)
  assert.equal(savedReceipt.receipt.sessionId, 's1')
  const savedAcceptance = deskOnce.notes.find((note) => note.id === acceptance.id)
  assert.equal(savedAcceptance.receipt.status, 'rework')
  assert.equal(savedAcceptance.receipt.response, '再收紧一点')
  const savedLive = deskOnce.notes.find((note) => note.id === live.id)
  assert.equal(savedLive.live.cadence, 'weekly')
  assert.equal(savedLive.live.weekday, 2)
  assert.equal(savedLive.live.time, '08:30')
  assert.equal(savedLive.live.history.length, 1)
  assert.equal(savedLive.live.history[0].body, '活页标题\n\n第一版')
  assert.equal(savedLive.body, '活页标题\n\n第二版')
  const savedUser = deskOnce.notes.find((note) => note.id === userNote.id)
  assert.deepEqual(savedUser.marks, { corner: 'focus' })
  assert.equal(savedUser.reminder.done, false)
  assert.equal(savedUser.reminder.text, '回来看看')
  assert.equal(deskOnce.notes.find((note) => note.id === scratch.id).scratch, true)
  assert.equal(deskOnce.notes.find((note) => note.id === memberNote.id).stackedInto, stack.id)
  assert.deepEqual(deskOnce.notes.find((note) => note.id === stack.id).noteIds, [memberNote.id])
  assert.equal(deskOnce.notes.find((note) => note.id === zone.id).kind, 'zone')
  assert.equal(deskOnce.notes.find((note) => note.id === file.id).kind, 'file')
  assert.equal(deskOnce.notes.find((note) => note.id === compareImage.id).compare.mode, 'image')
  assert.deepEqual(again(once), once, 'the whole mixed desk normalizes idempotently')

  // tidy only hides folded Agent papers; new roles are never folded, so they stay.
  op(state, { type: 'tidy-desk' })
  for (const note of [receipt, acceptance, live, compareText, compareImage]) {
    assert.equal(note.archivedAt, undefined, `${noteRole(note)} stays out of tidy`)
  }
  assert.equal(receipt.folded, undefined, 'new-role papers carry no folded flag at all')

  // archive / restore works on note-kind new roles.
  op(state, { type: 'archive-note', noteId: clip.id })
  assert.equal(isCanvasNote(clip), false)
  assert.equal(visibleNotes(desk).some((note) => note.id === clip.id), false)
  op(state, { type: 'restore-note', noteId: clip.id })
  assert.equal(clip.archivedAt, undefined)
  assert.equal(isCanvasNote(clip), true)
  assert.equal('folded' in clip, false)

  // create-note keeps its old contract and cannot fabricate a new role.
  const sneaky = createNote(desk, { body: '伪回执', role: 'receipt' }, 'agent')
  assert.equal(noteRole(sneaky), 'note')
  assert.equal(isFoldedNote(sneaky), true)
  assert.equal('receipt' in sneaky, false)

  // Every paper's title/summary helpers know the new kinds and roles.
  assert.equal(noteTitle(file), 'README.md')
  assert.equal(noteTitle(zone), '发布前')
  assert.equal(noteTitle(stack), '一叠资料')
  assert.equal(objectSummary(stack), '一叠资料 · 1 张')
  assert.equal(noteExcerpt(clip), '剪报引文')
  assert.equal(noteTitle(live), '活页标题')
  assert.match(objectSummary(live), /^活页标题 · 更新于 /)
  assert.equal(objectSummary(receipt), '要拍板 · 选一个')
  assert.equal(objectSummary(compareText), '文字对照 · 文字对照')
  assert.equal(objectSummary(compareImage), '图片对照 · 图片对照')
})

// ---------------------------------------------------------------------- ops

test('the legacy auto-width migration never resizes or relocates desks with play objects', () => {
  const { state, desk } = playState()
  const long = '这一段旧文字以前只能挤在很窄的便签里读，现在应该自己把纸展开到舒服的宽度。'.repeat(8)
  const plain = createNote(desk, { body: long, x: 44, y: 88, w: 286, h: 130, autoSize: false }, 'user')
  plain.autoSize = true
  const zone = createZone(desk, { title: '发布区', x: 900, y: 40, w: 600, h: 500 })
  const clip = createClip(desk, { quote: '一段会被旧迁移拉宽的引文。'.repeat(10) })
  const snapshot = {
    plain: [plain.x, plain.y, plain.w, plain.h],
    zone: [zone.x, zone.y, zone.w, zone.h],
    clip: [clip.x, clip.y, clip.w, clip.h],
  }
  assert.equal(seedAutoWidths(state), true)
  assert.deepEqual([plain.x, plain.y, plain.w, plain.h], snapshot.plain, 'old plain notes on a play desk are not widened')
  assert.deepEqual([zone.x, zone.y, zone.w, zone.h], snapshot.zone)
  assert.deepEqual([clip.x, clip.y, clip.w, clip.h], snapshot.clip)
  assert.equal(seedAutoWidths(state), false, 'the migration still runs only once')

  // A paper growing inside a zone must never push the zone away.
  const second = playState()
  const zone2 = createZone(second.desk, { title: '发布区', x: 900, y: 100, w: 600, h: 500 })
  const inside = createNote(second.desk, { body: '先短', x: 1000, y: 150 }, 'user')
  assert.equal(zoneMembers(second.desk, zone2.id).some((note) => note.id === inside.id), true)
  op(second.state, { type: 'update-note', noteId: inside.id, patch: { body: '这一段会变长。'.repeat(30) } })
  assert.deepEqual([zone2.x, zone2.y, zone2.w, zone2.h], [900, 100, 600, 500], 'the background zone stays put')
  assert.equal(zoneMembers(second.desk, zone2.id).some((note) => note.id === inside.id), true, 'the paper still belongs to the zone')

  // A restored archive loses the layout marker; a desk with play objects keeps its arrangement.
  const raw = JSON.parse(JSON.stringify(second.state))
  delete raw.desks[WS].layoutVersion
  const restored = normalizeState(raw).desks[WS]
  assert.equal(restored.layoutVersion, 2)
  const restoredZone = restored.notes.find((note) => note.id === zone2.id)
  assert.deepEqual([restoredZone.x, restoredZone.y, restoredZone.w, restoredZone.h], [900, 100, 600, 500])
  assert.equal(zoneMembers(restored, restoredZone.id).some((note) => note.id === inside.id), true)
})

test('every new op rejects a missing workspaceId; non-create ops reject an unknown workspace', () => {
  const { state } = playState()
  const types = [
    'respond-receipt', 'create-receipt', 'create-live', 'update-live', 'create-compare', 'create-clip',
    'create-stack', 'unstack', 'create-zone', 'create-scratch', 'keep-scratch', 'purge-scratch', 'set-marks',
    'set-reminder', 'ack-reminder', 'clear-reminder', 'add-refs',
  ]
  for (const type of types) {
    assert.throws(() => applyOp(state, { type }), /工作区身份/, `${type} without workspaceId`)
  }
  for (const type of ['respond-receipt', 'update-live', 'unstack', 'keep-scratch', 'purge-scratch', 'set-marks', 'set-reminder', 'ack-reminder', 'clear-reminder', 'add-refs']) {
    assert.throws(() => applyOp(state, { type, workspaceId: 'ws-ghost' }), /找不到这个工作区的桌面/, `${type} on unknown desk`)
  }
  assert.throws(() => applyOp(state, { type: 'totally-new-op', workspaceId: WS }), /未知操作/)
})

test('ops drive the full play flow: create, respond, update, stack, unstack, marks, reminder, add-refs', () => {
  const { state, desk } = playState()

  // Receipt created and answered through ops.
  op(state, { type: 'create-receipt', kind: 'decision', title: '要不要上线？', prompt: '今晚发吗', options: ['发', '再等等'], sessionId: 's-op', by: 'agent' })
  const receipt = desk.notes.at(-1)
  assert.equal(receipt.by, 'agent')
  assert.equal(receipt.receipt.status, 'open')
  op(state, { type: 'respond-receipt', noteId: receipt.id, action: 'choose', choiceId: 'a' })
  assert.equal(receipt.receipt.status, 'chosen')
  assert.equal(receipt.receipt.choiceId, 'a')

  // Acceptance through op.
  op(state, { type: 'create-receipt', kind: 'acceptance', title: '验收一下', by: 'agent' })
  const acceptance = desk.notes.at(-1)
  op(state, { type: 'respond-receipt', noteId: acceptance.id, action: 'rework', text: '再改改' })
  assert.equal(acceptance.receipt.status, 'rework')
  op(state, { type: 'respond-receipt', noteId: acceptance.id, action: 'accept' })
  assert.equal(acceptance.receipt.status, 'accepted')

  // Live through ops.
  op(state, { type: 'create-live', title: '今日三件事', prompt: '看进展', cadence: 'daily', body: '第一版' })
  const live = desk.notes.at(-1)
  assert.equal(live.role, 'live')
  updateLive(desk, live.id, { body: '版本二' })
  live.live.pendingAt = '2026-12-26T02:00:00.000Z'
  op(state, { type: 'update-live', noteId: live.id, body: '版本三' })
  assert.equal(live.body, '今日三件事\n\n版本三')
  assert.equal('pendingAt' in live.live, false)
  assert.equal(live.live.history.length, 2)
  assert.equal(live.live.history[0].body, '今日三件事\n\n第一版')
  assert.equal(live.live.history[1].body, '今日三件事\n\n版本二')

  // Clip and compare through ops.
  op(state, { type: 'create-clip', quote: '一句话剪报', sourceLabel: '手填', sourceKind: 'manual' })
  const clip = desk.notes.at(-1)
  assert.equal(clip.role, 'clip')
  assert.equal(clip.clip.sourceLabel, '手填')
  op(state, { type: 'create-compare', title: '前后对照', before: '改前文字', after: '改后文字', beforeLabel: '之前', afterLabel: '之后' })
  const compare = desk.notes.at(-1)
  assert.equal(compare.role, 'compare')
  assert.equal(compare.compare.beforeLabel, '之前')
  assert.equal(compare.by, 'user')

  // Marks / reminder / scratch through ops.
  op(state, { type: 'set-marks', noteId: clip.id, marks: { stamp: 'agreed', corner: 'later' } })
  assert.deepEqual(clip.marks, { stamp: 'agreed', corner: 'later' })
  op(state, { type: 'set-marks', noteId: clip.id, marks: { stamp: null } })
  assert.deepEqual(clip.marks, { corner: 'later' })
  op(state, { type: 'set-reminder', noteId: clip.id, at: '2026-12-27T01:00:00.000Z', text: '回看' })
  assert.equal(clip.reminder.done, false)
  op(state, { type: 'ack-reminder', noteId: clip.id })
  assert.equal(clip.reminder.done, true)
  op(state, { type: 'clear-reminder', noteId: clip.id })
  assert.equal('reminder' in clip, false)

  // Stack / unstack / add-refs through ops.
  const m1 = createNote(desk, { body: '成员一' }, 'user')
  const m2 = createNote(desk, { body: '成员二' }, 'user')
  op(state, { type: 'create-stack', title: '发布资料', noteIds: [m1.id, m2.id] })
  const stack = desk.notes.at(-1)
  assert.equal(stack.kind, 'stack')
  assert.deepEqual(stack.noteIds, [m1.id, m2.id])
  assert.equal(m1.stackedInto, stack.id)
  op(state, { type: 'add-refs', sessionId: 's-op', noteIds: [stack.id, m1.id] })
  assert.deepEqual(desk.refs['s-op'], [m1.id, m2.id])
  op(state, { type: 'unstack', noteId: stack.id })
  assert.equal(desk.notes.some((note) => note.id === stack.id), false)
  assert.equal(isCanvasNote(m1), true)
  assert.equal(isCanvasNote(m2), true)
  assert.deepEqual(desk.refs['s-op'], [m1.id, m2.id])

  // Zone and scratch through ops.
  op(state, { type: 'create-zone', title: '新桌区', x: 10, y: 20, w: 300, h: 200, color: 1 })
  const zone = desk.notes.at(-1)
  assert.equal(zone.kind, 'zone')
  assert.equal(zone.title, '新桌区')
  assert.equal(zone.color, 1)
  op(state, { type: 'create-scratch', body: '临时' })
  const scratch = desk.notes.at(-1)
  assert.equal(scratch.scratch, true)
  op(state, { type: 'purge-scratch' })
  assert.equal(desk.notes.some((note) => note.id === scratch.id), false)

  const normalized = saved(state)
  assert.deepEqual(again(normalized), normalized)
})
