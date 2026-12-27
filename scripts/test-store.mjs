import test from 'node:test'
import assert from 'node:assert/strict'

import {
  STATE_VERSION, SCENE_LIMIT, applyOp, archiveDesk, createImage, createLink, createNote, deskById, ensureDesk,
  linkHost, normalizeState, noteExcerpt, noteTitle, objectKind, objectSummary, placeNote, seedState,
  addDeskMemory, createTask, deleteTask, failTask, finishTask, restoreArchivedDesk, retryTask, searchDeskMemory, taskById,
  taskPaperHeight, taskPaperVisible, updateTaskStep, waitTask, writeHandoff, preferredNoteWidth, fitNoteSize,
  recordProgressMilestone, MAX_PROGRESS_ENTRIES, seedProgressPapers, taskQualifiesForProgress, seedAutoWidths, makeRoomForNote,
  noteRole, isCanvasNote, visibleNotes, handoffNotes, progressEntries, createOutcome, createChecklist,
  toggleChecklistItem, parseHandoffBody, isFoldedNote,
  WORKSPACE_ICON_IDS, WORKSPACE_TONE_IDS, LEGACY_WORKSPACE_ICON_EMOJI,
  normalizeWorkspaceIcon, normalizeWorkspaceTone, isWorkspaceEmoji,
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

test('workspace icons accept built-in glyphs with tones and arbitrary single system emoji', () => {
  const state = seedState()
  assert.equal(WORKSPACE_ICON_IDS.length, 15)
  assert.equal(new Set(WORKSPACE_ICON_IDS).size, 15)
  assert.equal(WORKSPACE_TONE_IDS.length, 8)
  assert.equal(Object.keys(LEGACY_WORKSPACE_ICON_EMOJI).length, 14)
  applyOp(state, { type: 'set-workspace-icon', workspaceId: WS, iconId: 'glyph:rocket', colorId: 'violet' })
  applyOp(state, { type: 'set-workspace-icon', workspaceId: WS2, iconId: 'glyph:book' })
  assert.equal(deskById(state, WS).icon, 'glyph:rocket')
  assert.equal(deskById(state, WS).iconColor, 'violet')
  assert.equal(deskById(state, WS2).icon, 'glyph:book')
  assert.equal('iconColor' in deskById(state, WS2), false)
  assert.throws(() => applyOp(state, { type: 'set-workspace-icon', workspaceId: WS, iconId: 'glyph:nope' }), /找不到这个工作区图标/)
  assert.throws(() => applyOp(state, { type: 'set-workspace-icon', workspaceId: WS, iconId: 'glyph:rocket', colorId: 'beige' }), /找不到这个工作区图标颜色/)
  assert.throws(() => applyOp(state, { type: 'set-workspace-icon', iconId: 'glyph:rocket' }), /工作区身份/)
  assert.equal(deskById(state, WS).icon, 'glyph:rocket')
  assert.equal(deskById(state, WS).iconColor, 'violet')

  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(deskById(restored, WS).icon, 'glyph:rocket')
  assert.equal(deskById(restored, WS).iconColor, 'violet')
  assert.equal(deskById(restored, WS2).icon, 'glyph:book')

  applyOp(restored, { type: 'set-workspace-icon', workspaceId: WS, iconId: 'default' })
  assert.equal('icon' in deskById(restored, WS), false)
  assert.equal('iconColor' in deskById(restored, WS), false)
  applyOp(restored, { type: 'set-workspace-icon', workspaceId: WS2, iconId: 'emoji:🌱' })
  assert.equal(deskById(restored, WS2).icon, 'emoji:🌱')
  assert.equal('iconColor' in deskById(restored, WS2), false)
  applyOp(restored, { type: 'set-workspace-icon', workspaceId: WS2, iconId: 'emoji:🇨🇳' })
  assert.equal(deskById(restored, WS2).icon, 'emoji:🇨🇳')
  applyOp(restored, { type: 'set-workspace-icon', workspaceId: WS2, iconId: 'glyph:globe', colorId: 'teal' })
  assert.equal(deskById(restored, WS2).icon, 'glyph:globe')
  assert.equal(deskById(restored, WS2).iconColor, 'teal')
  applyOp(restored, { type: 'set-workspace-icon', workspaceId: WS2, iconId: 'emoji:👩🏽‍💻' })
  assert.equal(deskById(restored, WS2).icon, 'emoji:👩🏽‍💻')
  assert.equal('iconColor' in deskById(restored, WS2), false)
  applyOp(restored, { type: 'set-workspace-icon', workspaceId: WS2, iconId: '' })
  assert.equal('icon' in normalizeState(JSON.parse(JSON.stringify(restored))).desks[WS2], false)
})

test('the first picker ids remain emoji aliases and invalid icons or tones are dropped', () => {
  const state = seedState()
  for (const [id, emoji] of Object.entries(LEGACY_WORKSPACE_ICON_EMOJI)) {
    assert.equal(normalizeWorkspaceIcon(id), `emoji:${emoji}`)
    assert.equal(isWorkspaceEmoji(emoji), true)
  }
  // Old plain ids mean emoji even where the id also names a built-in glyph.
  applyOp(state, { type: 'set-workspace-icon', workspaceId: WS, iconId: 'book' })
  applyOp(state, { type: 'set-workspace-icon', workspaceId: WS2, iconId: 'spark' })
  assert.equal(deskById(state, WS).icon, 'emoji:📖')
  assert.equal(deskById(state, WS2).icon, 'emoji:✨')
  assert.equal(normalizeWorkspaceIcon('emoji:'), null)
  assert.equal(normalizeWorkspaceIcon('emoji:ab'), null)
  assert.equal(normalizeWorkspaceIcon('emoji:🌱🌱'), null)
  assert.equal(normalizeWorkspaceIcon('emoji:🌱 x'), null)
  assert.equal(normalizeWorkspaceIcon('glyph:book'), 'glyph:book')
  assert.equal(normalizeWorkspaceIcon('glyph:sprout'), null)
  assert.equal(normalizeWorkspaceIcon('not-a-preset'), null)
  assert.equal(normalizeWorkspaceTone('violet'), 'violet')
  assert.equal(normalizeWorkspaceTone('beige'), null)
  for (const bad of ['emoji:ab', 'emoji:🌱🌱', 'glyph:nope']) {
    assert.throws(() => applyOp(state, { type: 'set-workspace-icon', workspaceId: WS, iconId: bad }), /找不到这个工作区图标/)
  }

  const junk = normalizeState({ version: STATE_VERSION, desks: {
    [WS]: { workspaceId: WS, notes: [], icon: 'not-a-preset', iconColor: 'violet' },
    [WS2]: { workspaceId: WS2, notes: [], icon: 'glyph:rocket', iconColor: 'beige' },
    'ws-legacy': { workspaceId: 'ws-legacy', notes: [], icon: 'sprout' },
    'ws-emoji': { workspaceId: 'ws-emoji', notes: [], icon: 'emoji:🚀', iconColor: 'violet' },
  } })
  assert.equal(junk.desks[WS].icon, undefined)
  assert.equal(junk.desks[WS].iconColor, undefined)
  assert.equal(junk.desks[WS2].icon, 'glyph:rocket')
  assert.equal(junk.desks[WS2].iconColor, undefined)
  assert.equal(junk.desks['ws-legacy'].icon, 'emoji:🌱')
  assert.equal(junk.desks['ws-emoji'].icon, 'emoji:🚀')
  assert.equal(junk.desks['ws-emoji'].iconColor, undefined)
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

test('new notes land without covering each other; the overflow continues on the infinite desk', () => {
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
    assert.ok(note.x >= -SCENE_LIMIT && note.x <= SCENE_LIMIT)
    assert.ok(note.y >= -SCENE_LIMIT && note.y <= SCENE_LIMIT)
  }
  for (let i = 0; i < daily.notes.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      const a = daily.notes[i], b = daily.notes[j]
      const overlap = a.x < b.x + b.w + 18 && a.x + a.w + 18 > b.x && a.y < b.y + b.h + 18 && a.y + a.h + 18 > b.y
      assert.equal(overlap, false, `${a.id} should not cover ${b.id}`)
    }
  }
  const desk = { notes: [] }
  const spot = placeNote(desk, 286, 212)
  assert.ok(spot.x >= 44 && spot.y >= 88)
})

test('the canvas is unbounded: notes and task papers keep negative and far-off coordinates', () => {
  const { state, daily } = dailyState()
  const note = createNote(daily, { body: '负坐标的便签', x: -480, y: -260, w: 286, h: 200 }, 'user')
  assert.equal(note.x, -480)
  assert.equal(note.y, -260)
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: note.id, patch: { x: 4800, y: -3200 } })
  assert.equal(note.x, 4800)
  assert.equal(note.y, -3200)
  const task = createTask(daily, { title: '远处的任务', steps: ['一步'], paper: { x: -1400, y: 2600 } }, 's1')
  assert.deepEqual(task.paper, { x: -1400, y: 2600 })
  applyOp(state, { type: 'move-task-paper', workspaceId: WS, taskId: task.id, x: -3600.4, y: 4200.6 })
  assert.deepEqual(task.paper, { x: -3600, y: 4201 })
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(deskById(restored, WS).notes.find((n) => n.id === note.id).x, 4800)
  assert.deepEqual(deskById(restored, WS).tasks.find((t) => t.id === task.id).paper, { x: -3600, y: 4201 })
  // SCENE_LIMIT is a sanity bound for stored numbers, not the old visible edge.
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: note.id, patch: { x: 999999, y: -999999 } })
  assert.equal(note.x, SCENE_LIMIT - note.w)
  assert.equal(note.y, -SCENE_LIMIT)
  applyOp(state, { type: 'move-task-paper', workspaceId: WS, taskId: task.id, x: 999999, y: -999999 })
  assert.equal(task.paper.x, SCENE_LIMIT - 80)
  assert.equal(task.paper.y, -SCENE_LIMIT)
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
  const placed = createImage(daily, { name: '贴纸.png', mime: 'image/png', naturalW: 800, naturalH: 600, x: 381.6, y: 222.2 })
  assert.equal(placed.x, 382, 'an explicit paste spot is rounded to a whole scene pixel')
  assert.equal(placed.y, 222)
  const farAway = createImage(daily, { name: '远.png', mime: 'image/png', naturalW: 800, naturalH: 600, x: 999999, y: -999999 })
  assert.equal(farAway.x, SCENE_LIMIT - farAway.w, 'a paste spot respects the infinite-canvas bounds')
  assert.equal(farAway.y, -SCENE_LIMIT)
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
  assert.equal(daily.memory.some((entry) => entry.source?.kind === 'task' && entry.source.id === first.id), false, 'a finished task no longer copies a completion log into 本桌')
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
  applyOp(state, { type: 'set-workspace-icon', workspaceId: WS, iconId: 'glyph:rocket', colorId: 'violet' })
  state.workspaceMeta[WS] = { title: '日常工作区', path: '/work/daily', sessionIds: ['s1', 's2'] }
  archiveDesk(state, WS)
  assert.equal(state.archivedDesks[WS].icon, 'glyph:rocket')
  assert.equal(state.archivedDesks[WS].iconColor, 'violet')
  const moved = restoreArchivedDesk(state, WS, 'ws-replacement')
  assert.equal(moved.workspaceId, 'ws-replacement')
  assert.deepEqual(moved.sessionIds, ['s1', 's2'])
  assert.equal(state.activeWorkspaceId, 'ws-replacement')
  assert.equal(state.archivedDesks[WS], undefined)
  assert.equal(deskById(state, 'ws-replacement').notes.length, daily.notes.length)
  assert.equal(deskById(state, 'ws-replacement').workspaceId, 'ws-replacement')
  assert.equal(deskById(state, 'ws-replacement').icon, 'glyph:rocket')
  assert.equal(deskById(state, 'ws-replacement').iconColor, 'violet')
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
  assert.equal(first.handoff.formatVersion, 3)
  assert.deepEqual(first.handoff.done, ['完成发布清单', '写出公告初稿'])
  assert.deepEqual(first.handoff.decided, ['周五上午发布'])
  assert.deepEqual(first.handoff.open, ['外部渠道还没确认'])
  assert.equal(first.handoff.next, '先向用户确认外部渠道，再定稿公告。')
  assert.ok(first.w >= 286 && first.w <= 520, 'a concise handoff stays a comfortable normal note')
  assert.ok(first.handoff.generatedAt)
  assert.match(first.body, /^收工 · 发布准备收尾\n\n完成\n· 完成发布清单\n· 写出公告初稿/)
  assert.match(first.body, /决定\n· 周五上午发布/)
  assert.match(first.body, /未完成\n· 外部渠道还没确认/)
  assert.match(first.body, /下一步\n先向用户确认外部渠道，再定稿公告。/)
  const count = daily.notes.length
  const second = writeHandoff(daily, { title: '发布收尾 v2', done: ['完成清单'], decided: [], open: [], next: '直接发内部渠道。' }, 's1')
  assert.equal(second.id, first.id)
  assert.equal(daily.notes.length, count)
  assert.match(second.body, /发布收尾 v2/)
  assert.doesNotMatch(second.body, /外部渠道还没确认/)
  assert.doesNotMatch(second.body, /决定/)
  const other = writeHandoff(daily, { title: '另一段', done: ['只做了一点'], next: '继续。' }, 's2')
  assert.notEqual(other.id, first.id)
  assert.equal(daily.notes.filter((note) => note.handoff).length, 2)
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(restored.desks[WS].notes.find((note) => note.id === first.id).handoff.sessionId, 's1')
  const legacyRaw = JSON.parse(JSON.stringify(state))
  const legacyNote = legacyRaw.desks[WS].notes.find((note) => note.id === first.id)
  delete legacyNote.handoff.formatVersion
  legacyNote.autoSize = false
  legacyNote.w = 560
  legacyNote.h = 620
  legacyNote.body = legacyNote.body
    .replace(/^收工 · /, '收工纸 · ')
    .replace(/\n完成\n/, '\n做成的事\n')
    .replace(/\n决定\n/, '\n定下的事\n')
    .replace(/\n未完成\n/, '\n还没完\n')
  const rebranded = normalizeState(legacyRaw).desks[WS].notes.find((note) => note.id === first.id)
  assert.match(rebranded.body, /^收工 · 发布收尾 v2/)
  assert.doesNotMatch(rebranded.body, /收工纸|做成的事|定下的事|还没完/)
  assert.equal(rebranded.handoff.formatVersion, 3)
  assert.deepEqual(rebranded.handoff.done, ['完成清单'])
  assert.deepEqual(rebranded.handoff.decided, [])
  assert.equal(rebranded.handoff.next, '直接发内部渠道。')
  assert.equal(isCanvasNote(rebranded), false, 'a legacy handoff still moves off the canvas after migration')
  assert.throws(() => writeHandoff(daily, { title: '空', done: [], next: '继续' }, 's1'), /至少需要写一件/)
  assert.throws(() => writeHandoff(daily, { title: '空', done: ['做了'], next: '   ' }, 's1'), /下一步/)
  assert.throws(() => writeHandoff(daily, { title: '空', done: ['做了'], next: '继续' }, ''), /工作区里的对话/)
})

test('notes read comfortably: auto width follows content, manual resize opts out, reset opts back in', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  const short = createNote(desk, { body: '短短一句' })
  assert.equal(short.autoSize, true)
  assert.equal(short.w, 286)
  const longBody = '这是一段需要好好读的长文字，每多一行都不应该被挤在窄窄的纸上。'.repeat(10)
  const long = createNote(desk, { body: longBody })
  assert.equal(long.autoSize, true)
  assert.ok(long.w > short.w)
  assert.ok(long.w <= 520)
  assert.ok(long.h > 130)
  assert.ok(preferredNoteWidth(longBody) > preferredNoteWidth('短短一句'))

  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: long.id, patch: { body: '重新变短' } })
  assert.equal(long.w, 286)
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: short.id, patch: { body: longBody } })
  assert.ok(short.w > 286, 'typing a long body auto-expands that note')
  const expanded = short.w
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: short.id, patch: { w: 250, h: 180, autoSize: false } })
  assert.equal(short.autoSize, false)
  assert.equal(short.w, 250)
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: short.id, patch: { body: longBody + '又写了很多。'.repeat(20) } })
  assert.equal(short.w, 250, 'a deliberate manual width is never overridden')
  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: short.id, patch: { autoSize: true } })
  assert.equal(short.autoSize, true)
  assert.ok(short.w >= expanded)
  assert.ok(short.w > 286)

  applyOp(state, { type: 'update-note', workspaceId: WS, noteId: short.id, patch: { w: 240 } })
  assert.equal(short.autoSize, false, 'a manual resize without an explicit flag also opts out (old client / direct op)')
  const raw = JSON.parse(JSON.stringify(state))
  delete raw.desks[WS].notes.find((note) => note.id === short.id).autoSize
  const normalized = normalizeState(raw)
  assert.equal(deskById(normalized, WS).notes.find((note) => note.id === short.id).autoSize, true)
})

test('one living progress paper records meaningful outcomes in place and dedupes by task', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  const makeTask = (id, title, summary) => ({ id, title, summary, status: 'done', completedAt: new Date().toISOString() })
  const first = recordProgressMilestone(desk, makeTask('t-a', '给画布补上缩放与无限平移', '画布现在支持缩放、平移、适应桌面与远坐标，用户可以直接使用。'), { line: '画布现在可以放大缩小了' })
  assert.ok(first)
  assert.equal(first.by, 'agent')
  assert.equal(first.progress.entries.length, 1)
  assert.equal(first.progress.entries[0].taskId, 't-a')
  assert.match(first.body, /^进展\n\n这张桌在往前走/)
  assert.match(first.body, /画布现在可以放大缩小了/)
  assert.doesNotMatch(first.body, /测试|用户可以直接使用/)
  assert.ok(first.w >= 286, 'the automatic paper stays a comfortable but normal-width note')
  const paperId = first.id
  const noteCount = desk.notes.length
  const second = recordProgressMilestone(desk, makeTask('t-b', '补齐桌面任务视图', '任务面板现在可以按当前工作区筛选，也能切换回全部工作区。'))
  assert.equal(second.id, paperId)
  assert.equal(desk.notes.length, noteCount, 'the workspace keeps one progress paper, not one per completion')
  assert.equal(second.progress.entries.length, 2)
  assert.equal(second.progress.entries[0].taskId, 't-b')
  assert.ok(second.body.indexOf('补齐桌面任务视图') < second.body.indexOf('画布现在可以放大缩小了'))
  recordProgressMilestone(desk, makeTask('t-a', '给画布补上缩放与无限平移', '更新后的摘要。'), { line: '画布现在能放大缩小了' })
  assert.equal(second.progress.entries.length, 2, 'recording the same task again updates its entry')
  assert.match(second.body, /画布现在能放大缩小了/)
  assert.doesNotMatch(second.body, /更新后的摘要/)
  for (let i = 0; i < 12; i += 1) recordProgressMilestone(desk, makeTask(`t-${i}`, `第 ${i} 个成果`, '一条足够真实的摘要。'))
  assert.equal(second.progress.entries.length, MAX_PROGRESS_ENTRIES)
  assert.equal(second.progress.entries[0].taskId, 't-11')
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  const normalizedPaper = deskById(restored, WS).notes.find((note) => note.id === paperId)
  assert.equal(normalizedPaper.progress.entries.length, MAX_PROGRESS_ENTRIES)
  assert.equal(recordProgressMilestone(desk, { id: 't-run', title: '仍在进行', status: 'running' }), null)
})

test('progress shows one short human line; old verbose bodies are compacted once', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  const deliverable = createNote(desk, { body: '画布现在能缩放和平移\n\n用起来很顺手。' })
  const task = {
    id: 't-short', title: '给画布补上缩放与无限平移', status: 'done', completedAt: new Date().toISOString(),
    deliverableNoteId: deliverable.id,
    summary: '新增 Flutter Tear Items 与测试，29 项 store 测试、Host 冒烟、8 项客户端测试通过，并在同 Host 的 Web 页面验证。',
  }
  const note = recordProgressMilestone(desk, task)
  assert.equal(note.progress.version, 2)
  assert.match(note.body, /画布现在能缩放和平移/)
  assert.doesNotMatch(note.body, /Flutter|29 项|Host 冒烟|测试通过/)
  const oldNote = JSON.parse(JSON.stringify(state)).desks[WS].notes.find((item) => item.id === note.id)
  delete oldNote.progress.version
  delete oldNote.progress.entries[0].line
  oldNote.body = `进展纸\n\n这张桌在往前走。值得留下的成果，会记在这里。\n\n12月22日 · ${task.title}\n${task.summary}`
  assert.match(oldNote.body, /Flutter/)
  const restored = normalizeState(JSON.parse(JSON.stringify(state)))
  const compact = deskById(restored, WS).notes.find((item) => item.id === note.id)
  assert.equal(compact.progress.version, 2)
  assert.match(compact.body, /^进展\n\n这张桌在往前走。\n\n12月\d+日 · 画布现在能缩放和平移$/)
  assert.doesNotMatch(compact.body, /Flutter|29 项|Host 冒烟|测试通过/)
  compact.body = '我手写的一句进展'
  const edited = deskById(normalizeState(JSON.parse(JSON.stringify(restored))), WS).notes.find((item) => item.id === note.id)
  assert.equal(edited.body, '我手写的一句进展', 'once migrated, a manual edit is never overwritten by normalize')
})

test('handoffs stay short: 3 done, at most 2 decisions / opens, one-line next', () => {
  const { state, daily } = dailyState()
  const note = writeHandoff(daily, {
    title: '长'.repeat(100),
    done: ['成'.repeat(200), '第二件结果', '第三件结果', '第四件不该出现'],
    decided: ['决定一', '决定二', '第三个决定不该出现'],
    open: ['未完成一', '未完成二', '第三个不该出现'],
    next: '下一步'.repeat(100),
  }, 's1')
  const lines = note.body.split('\n')
  assert.equal(lines[0], '收工 · ' + '长'.repeat(60))
  assert.equal(lines.filter((line) => line.startsWith('· ')).length, 7)
  assert.ok(lines.some((line) => line === '· 第二件结果'))
  assert.ok(lines.some((line) => line === '· 决定二'))
  assert.ok(lines.some((line) => line === '· 未完成二'))
  assert.doesNotMatch(note.body, /第四件不该出现|第三个决定不该出现|第三个不该出现/)
  const nextIndex = lines.indexOf('下一步')
  assert.ok(nextIndex >= 0 && lines[nextIndex + 1].length <= 120)
  assert.ok(note.body.length < 700)
})

test('legacy long notes widen once, make room for each other, and never narrow a wider manual paper', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  const body = '这一段旧文字以前只能挤在很窄的便签里读，现在应该自己把纸展开到舒服的宽度。'.repeat(8)
  const a = createNote(desk, { body: '短', x: 44, y: 88, w: 286, h: 130, autoSize: false })
  const b = createNote(desk, { body: '短', x: 356, y: 88, w: 286, h: 130, autoSize: false })
  const c = createNote(desk, { body: '短', x: 44, y: 300, w: 560, h: 180, autoSize: false })
  desk.notes.find((note) => note.id === a.id).body = body
  desk.notes.find((note) => note.id === b.id).body = body
  desk.notes.find((note) => note.id === c.id).body = body
  for (const note of desk.notes) note.autoSize = true
  assert.equal(seedAutoWidths(state), true)
  assert.ok(a.w > 286 && b.w > 286)
  assert.equal(c.w, 560, 'a pre-existing wider sheet is not narrowed by the migration')
  for (let i = 0; i < desk.notes.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      const p = desk.notes[i], q = desk.notes[j]
      assert.equal(p.x < q.x + q.w + 18 && p.x + p.w + 18 > q.x && p.y < q.y + q.h + 18 && p.y + p.h + 18 > q.y, false)
    }
  }
  const positions = desk.notes.map((note) => [note.x, note.y])
  assert.equal(seedAutoWidths(state), false, 'the one-time migration does not keep moving papers on later loads')
  assert.deepEqual(desk.notes.map((note) => [note.x, note.y]), positions)
  const fresh = createNote(desk, { body: body, x: 44, y: 88, w: 286, h: 130, autoSize: false })
  fresh.autoSize = true
  fitNoteSize(fresh)
  makeRoomForNote(desk, fresh.id)
  assert.ok(fresh.w > 286)
  assert.equal(desk.notes.filter((note) => note.id !== fresh.id).every((note) => (
    !(fresh.x < note.x + note.w + 18 && fresh.x + fresh.w + 18 > note.x && fresh.y < note.y + note.h + 18 && fresh.y + fresh.h + 18 > note.y)
  )), true)
})

test('progress backfill is one-time: old substantial outcomes show up once, small ones do not', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  const steps = ['查清现状', '做成能力', '验证和交付'].map((title) => ({ title, status: 'done' }))
  desk.tasks.push({
    id: 't-old-big', sessionId: 's1', title: '已经做成但桌上没留下东西的能力',
    summary: '这个能力已经完成并验证，用户可以开始使用新的方式处理原来的工作，不需要再重复过去的步骤；原来的材料和入口都保留下来，第一次使用也会有一条清楚的路径可以照着走。',
    status: 'done', steps, completedAt: '2026-12-20T10:00:00.000Z', updatedAt: '2026-12-20T10:00:00.000Z',
  })
  desk.tasks.push({
    id: 't-old-small', sessionId: 's1', title: '小修一下', summary: '改了文案。', status: 'done', steps: steps.slice(0, 1), completedAt: '2026-12-20T11:00:00.000Z',
  })
  assert.equal(taskQualifiesForProgress(desk.tasks[0], false), true)
  assert.equal(taskQualifiesForProgress(desk.tasks[1], false), false)
  assert.equal(taskQualifiesForProgress(desk.tasks[1], true), true)
  assert.equal(seedProgressPapers(state), true)
  const paper = desk.notes.find((note) => note.progress)
  assert.ok(paper)
  assert.equal(paper.progress.entries.length, 1)
  assert.equal(paper.progress.entries[0].taskId, 't-old-big')
  assert.equal(desk.progressSeeded, true)
  assert.equal(seedProgressPapers(state), false)
  assert.equal(desk.notes.filter((note) => note.progress).length, 1)
  const saved = normalizeState(JSON.parse(JSON.stringify(state)))
  assert.equal(deskById(saved, WS).progressSeeded, true)
  const afterDelete = JSON.parse(JSON.stringify(state))
  afterDelete.desks[WS].notes = afterDelete.desks[WS].notes.filter((note) => !note.progress)
  assert.equal(seedProgressPapers(afterDelete), false, 'a paper deleted after seeding is not resurrected on restart')
})

test('outcome cards, documents and checklists are first-class papers with provenance and folding', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  const mine = createNote(desk, { body: '我的想法\n今天想先做最要紧的。' }, 'user')
  const outcome = createOutcome(desk, {
    title: '桌面有了工作台',
    result: '现在默认只看值得留下的结果。',
    points: ['成果卡默认折叠', '进展进「动态」'],
    detail: '细节只有点开才看。',
  }, { sessionId: 's1' })
  assert.equal(noteRole(outcome), 'outcome')
  assert.equal(outcome.folded, true)
  assert.equal(isFoldedNote(outcome), true)
  assert.equal(outcome.autoSize, true)
  assert.equal(outcome.w, 380)
  assert.equal(outcome.origin.sessionId, 's1')
  assert.equal(isCanvasNote(outcome), true)
  assert.equal(outcome.outcome.result, '现在默认只看值得留下的结果。')
  assert.deepEqual(outcome.outcome.points, ['成果卡默认折叠', '进展进「动态」'])
  assert.equal(outcome.outcome.detail, '细节只有点开才看。')
  assert.match(outcome.body, /^桌面有了工作台\n\n现在默认只看值得留下的结果。\n\n· 成果卡默认折叠\n· 进展进「动态」\n\n细节只有点开才看。/)
  assert.ok(outcome.h < 300)

  const revised = createOutcome(desk, {
    noteId: outcome.id, title: '桌面有了工作台', result: '桌面现在只留值得看的结果。',
    points: ['成果卡折叠'], detail: '细节只有点开才看。',
  }, { sessionId: 's1' })
  assert.equal(revised.id, outcome.id)
  assert.equal(desk.notes.filter((note) => noteRole(note) === 'outcome').length, 1, 'revising an outcome updates it in place')
  assert.equal(revised.outcome.result, '桌面现在只留值得看的结果。')
  const foldedHeight = revised.h
  revised.folded = false
  fitNoteSize(revised)
  assert.ok(revised.h > foldedHeight, 'unfolding an outcome grows it for reading')

  const saved = normalizeState(JSON.parse(JSON.stringify(state)))
  const savedOutcome = saved.desks[WS].notes.find((note) => note.id === outcome.id)
  assert.equal(savedOutcome.outcome.detail, '细节只有点开才看。')
  assert.equal(savedOutcome.folded, false)
  assert.equal(savedOutcome.origin.sessionId, 's1')

  const checklist = createChecklist(desk, { title: '上线前', items: ['冻结文案', '确认回滚'] }, { sessionId: 's1' })
  assert.equal(noteRole(checklist), 'checklist')
  assert.equal(checklist.folded, true)
  assert.equal(checklist.checklist.items.length, 2)
  assert.match(checklist.body, /^上线前\n\n☐ 冻结文案\n☐ 确认回滚/)
  toggleChecklistItem(desk, checklist.id, 1)
  assert.equal(checklist.checklist.items[1].done, true)
  assert.match(checklist.body, /☑ 确认回滚/)
  const nextChecklist = createChecklist(desk, {
    noteId: checklist.id, title: '上线前', items: ['冻结文案', '确认回滚', '发公告'],
  }, { sessionId: 's1' })
  assert.equal(nextChecklist.id, checklist.id)
  assert.equal(nextChecklist.checklist.items.length, 3)
  assert.equal(nextChecklist.checklist.items[1].done, true, 'matching checklist rows keep their ticks')
  const normalizedList = normalizeState(JSON.parse(JSON.stringify(state))).desks[WS].notes.find((note) => note.id === checklist.id)
  assert.deepEqual(normalizedList.checklist.items.map((item) => item.done), [false, true, false])

  const doc = createNote(desk, { body: '一份长说明', draft: true, draftSessionId: 's1', origin: { sessionId: 's1' } }, 'agent')
  assert.equal(noteRole(doc), 'doc')
  assert.equal(isFoldedNote(doc), false)
  assert.equal(doc.w, 420)
  doc.body += '\n\n第一段说明。'
  fitNoteSize(doc)
  const openHeight = doc.h
  delete doc.draft
  doc.folded = true
  fitNoteSize(doc)
  assert.ok(doc.h < openHeight, 'a finished document folds down to a cover')
  assert.equal(isFoldedNote(doc), true)
  assert.equal(isFoldedNote(mine), false, 'a user note is never folded')
})

test('legacy desks refit into the workbench: deliverables become outcome cards, progress and handoffs leave the canvas', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  createNote(desk, { body: '我自己的便签\n别动我的排版。' }, 'user')
  const deliverable = createNote(desk, {
    body: '画布更顺手了\n\n左上角有了缩放控件。\n\n现在能自由平移。',
  }, 'agent')
  const task = createTask(desk, { title: '画布更顺手', steps: ['改'] }, 's1')
  finishTask(desk, task.id, { summary: '画布更好用了，缩放平移都能用。', deliverableNoteId: deliverable.id })
  const handoff = writeHandoff(desk, { title: '这一轮', done: ['做了缩放'], decided: ['保留便签'], open: ['还没试触控板'], next: '继续用。' }, 's1')
  recordProgressMilestone(desk, {
    id: 't-extra', title: '做了一件重要的事', status: 'done',
    summary: '这条摘要足够长，长到可以绕过进展门槛，但纸上只留一行。', completedAt: '2026-12-24T10:00:00.000Z',
  }, { line: '做了一件重要的事' })

  const legacy = JSON.parse(JSON.stringify(state))
  const legacyDesk = legacy.desks[WS]
  delete legacyDesk.layoutVersion
  for (const note of legacyDesk.notes) {
    delete note.role
    delete note.folded
    delete note.origin
    delete note.outcome
    delete note.checklist
    if (note.handoff) {
      delete note.handoff.formatVersion
      delete note.handoff.title
      delete note.handoff.done
      delete note.handoff.decided
      delete note.handoff.open
      delete note.handoff.next
    }
  }
  const legacyDeliverable = legacyDesk.notes.find((note) => note.id === deliverable.id)
  legacyDeliverable.w = 520
  legacyDeliverable.h = 520

  const migrated = normalizeState(legacy)
  const d = deskById(migrated, WS)
  assert.equal(d.layoutVersion, 2)
  assert.equal(visibleNotes(d).length, 2, 'only the user note and the outcome stay on the canvas')
  const outcome = d.notes.find((note) => note.id === deliverable.id)
  assert.equal(noteRole(outcome), 'outcome')
  assert.equal(outcome.folded, true)
  assert.equal(outcome.origin.sessionId, 's1')
  assert.equal(outcome.origin.taskId, task.id)
  assert.equal(outcome.outcome.result, '左上角有了缩放控件。')
  assert.equal(outcome.w, 380)
  assert.equal(isCanvasNote(outcome), true)
  assert.ok(outcome.x >= 44 && outcome.x + outcome.w <= 1120 - 44 + 1)
  const migratedHandoff = d.notes.find((note) => note.id === handoff.id)
  assert.equal(noteRole(migratedHandoff), 'handoff')
  assert.equal(isCanvasNote(migratedHandoff), false)
  assert.equal(migratedHandoff.handoff.formatVersion, 3)
  assert.deepEqual(migratedHandoff.handoff.done, ['做了缩放'])
  assert.deepEqual(migratedHandoff.handoff.decided, ['保留便签'])
  assert.deepEqual(migratedHandoff.handoff.open, ['还没试触控板'])
  assert.equal(migratedHandoff.handoff.next, '继续用。')
  const migratedProgress = d.notes.find((note) => note.progress)
  assert.equal(noteRole(migratedProgress), 'progress')
  assert.equal(isCanvasNote(migratedProgress), false)
  assert.equal(progressEntries(d).length, 1)

  // Reflow is a one-time migration: later manual positions are respected.
  outcome.x = 900
  outcome.y = 500
  const again = normalizeState(JSON.parse(JSON.stringify(migrated))).desks[WS]
  assert.deepEqual(again.notes.filter(isCanvasNote).sort((a, b) => a.id.localeCompare(b.id)).map((note) => [note.id, note.x, note.y]),
    d.notes.filter(isCanvasNote).sort((a, b) => a.id.localeCompare(b.id)).map((note) => [note.id, note.x, note.y]))
})

test('tidy tucks only folded Agent papers away; user notes stay and tucked papers come back intact', () => {
  const state = seedState()
  const desk = ensureDesk(state, WS)
  const mine = createNote(desk, { body: '我的便签\n留着。' }, 'user')
  const folded = createOutcome(desk, { title: '成果一', result: '一句结果。' }, { sessionId: 's1' })
  const opened = createOutcome(desk, { title: '成果二', result: '另一句结果。' }, { sessionId: 's1' })
  opened.folded = false
  fitNoteSize(opened)
  assert.equal(visibleNotes(desk).length, 3)
  applyOp(state, { type: 'tidy-desk', workspaceId: WS })
  assert.ok(folded.archivedAt, 'folded Agent paper is tucked away')
  assert.equal(opened.archivedAt, undefined, 'the Agent paper the user opened stays')
  assert.equal(mine.archivedAt, undefined, 'the user note stays')
  assert.deepEqual(visibleNotes(desk).map((note) => note.id).sort(), [mine.id, opened.id].sort())
  applyOp(state, { type: 'restore-note', workspaceId: WS, noteId: folded.id })
  assert.equal(folded.archivedAt, undefined)
  assert.equal(visibleNotes(desk).length, 3)
  assert.equal(folded.outcome.result, '一句结果。')
  assert.throws(() => applyOp(state, { type: 'restore-note', workspaceId: WS, noteId: folded.id }), /没有被收起/)
  assert.throws(() => applyOp(state, { type: 'archive-note', workspaceId: WS, noteId: 'missing' }), /找不到/)
  applyOp(state, { type: 'archive-note', workspaceId: WS, noteId: folded.id })
  const saved = normalizeState(JSON.parse(JSON.stringify(state))).desks[WS]
  assert.ok(saved.notes.find((note) => note.id === folded.id).archivedAt, 'tucked state persists through normalize')
  assert.equal(visibleNotes(saved).length, 2)
})

test('finishing a task belongs to progress, not memory; memory keeps reusable conclusions', () => {
  const { state, daily } = dailyState()
  const task = createTask(daily, { title: '内部任务名', steps: ['做一件事'] }, 's1')
  const deliverable = createOutcome(daily, { title: '桌面现在有分工了', result: '纸型分好了。' }, { sessionId: 's1' })
  const before = daily.memory.length
  finishTask(daily, task.id, { summary: '把便签按来源分好了。', deliverableNoteId: deliverable.id })
  assert.equal(daily.memory.length, before, 'finishing a task does not add a memory entry')
  assert.equal(daily.memory.some((entry) => entry.source?.kind === 'task' && entry.source.id === task.id), false)
  recordProgressMilestone(daily, task, { line: '桌面现在有分工了。' })
  const progress = progressEntries(daily)[0]
  assert.equal(progress.taskId, task.id)
  assert.equal(progress.title, '内部任务名')
  assert.equal(progress.summary, '把便签按来源分好了。')
  assert.equal(progress.line, '桌面现在有分工了。')

  const manual = addDeskMemory(daily, {
    title: '按钮颜色定稿',
    summary: '主按钮统一成海蓝，不再用渐变。',
    text: '经过对比，主按钮统一成海蓝，不再用渐变。',
    tags: ['配色'],
    source: { kind: 'manual' },
  })
  assert.equal(manual.title, '按钮颜色定稿')
  assert.equal(manual.summary, '主按钮统一成海蓝，不再用渐变。')
  const updated = addDeskMemory(daily, { title: '按钮颜色定稿（终版）', summary: '主按钮统一成深海蓝。', text: '经过对比，主按钮统一成海蓝，不再用渐变。' })
  assert.equal(updated.id, manual.id, 'same text still dedupes')
  assert.equal(updated.title, '按钮颜色定稿', 'an existing title is not overwritten by a deduped write')
  assert.equal(updated.summary, '主按钮统一成海蓝，不再用渐变。', 'an existing gist is kept on an exact-text duplicate')
  const seen = addDeskMemory(daily, { text: '图片里是一张晨光山景。', title: '晨光.png', summary: '一张晨光山景。', source: { kind: 'object', id: 'n-x', title: '晨光.png' } })
  const seenAgain = addDeskMemory(daily, { text: '图片是一幅晨光山景，有太阳和湖。', title: '晨光.png', summary: '一幅有太阳和湖的晨光山景。', source: { kind: 'object', id: 'n-x', title: '晨光.png' } })
  assert.equal(seenAgain.id, seen.id)
  assert.equal(seenAgain.summary, '一幅有太阳和湖的晨光山景。', 'a sourced entry refreshes its gist in place')
  assert.ok(searchDeskMemory(daily, '太阳和湖')[0].entry.id === seen.id)

  const kept = normalizeState(JSON.parse(JSON.stringify(state))).desks[WS].memory.find((entry) => entry.id === manual.id)
  assert.equal(kept.title, '按钮颜色定稿')
  assert.equal(kept.summary, '主按钮统一成海蓝，不再用渐变。')

  const legacy = addDeskMemory(daily, {
    title: '旧成果', summary: '旧摘要', text: '完成了任务《旧任务》：旧摘要', source: { kind: 'task', id: 't-old', title: '旧任务' },
  })
  assert.ok(searchDeskMemory(daily, '旧成果').some((hit) => hit.entry.id === legacy.id), 'legacy task memories stay searchable for the Agent')
})

test('forgetting a memory can be undone with the original entry intact', () => {
  const { state, daily } = dailyState()
  const entry = addDeskMemory(daily, {
    title: '记住这个偏好', summary: '先结论后理由。', text: '以后回答先给结论，再解释理由。',
    tags: ['偏好'], source: { kind: 'manual', sessionId: 's1' },
  })
  const snapshot = JSON.parse(JSON.stringify(entry))
  applyOp(state, { type: 'forget-desk-memory', workspaceId: WS, id: entry.id })
  assert.equal(daily.memory.some((item) => item.id === entry.id), false)
  applyOp(state, { type: 'restore-desk-memory', workspaceId: WS, entry: snapshot })
  const restored = daily.memory.find((item) => item.id === entry.id)
  assert.deepEqual(restored, snapshot, 'id, dates, tags, source, title and gist all come back')
  applyOp(state, { type: 'restore-desk-memory', workspaceId: WS, entry: snapshot })
  assert.equal(daily.memory.filter((item) => item.id === entry.id).length, 1, 'restoring twice does not duplicate')
  assert.throws(() => applyOp(state, { type: 'restore-desk-memory', workspaceId: WS, entry: { text: '' } }), /找不到/)
})
