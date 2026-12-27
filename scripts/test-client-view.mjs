// Dependency-free client tests: canvas viewport math, adaptive sizes, single-window storage and entry registration.
// The browser module is loaded through a tiny module-loader stub and a React stub;
// no DOM, bundler or browser is needed to exercise those pure helpers.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import {
  WORKSPACE_ICON_IDS, WORKSPACE_TONE_IDS, LEGACY_WORKSPACE_ICON_EMOJI, normalizeWorkspaceIcon, createImage,
} from '../lib/store.js'

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
let definition = null
const storage = new Map()
const localStorage = {
  getItem(key) { return storage.has(key) ? storage.get(key) : null },
  setItem(key, value) { storage.set(key, String(value)) },
}
vm.runInNewContext(source, {
  window: { __ModuleLoader__: { load(value) { definition = value } }, localStorage },
  console, URL, Math, JSON, Date, Number, String, Array, Object, Boolean, Error, RegExp,
  setTimeout, clearTimeout,
}, { filename: 'client.js' })
assert.ok(definition, 'client module registers its factory')
assert.equal(definition.id, 'dsh-on-my-desk')

const React = {
  createElement: () => null,
  Fragment: Symbol('Fragment'),
  useCallback: (fn) => fn,
  useEffect: () => {},
  useMemo: (fn) => fn(),
  useRef: (value) => ({ current: value }),
  useState: (value) => [typeof value === 'function' ? value() : value, () => {}],
}
const plugin = definition.factory((name) => {
  if (name === 'react') return React
  throw new Error(`unexpected client module: ${name}`)
})
const viewMath = plugin.__view
assert.ok(viewMath && typeof viewMath.fitDesk === 'function')
const {
  fitDesk, manualView, zoomAtPoint, zoomAfterWheel, nextZoomStop, clampZoom, readStoredViews, pickContentAnchor,
  WHEEL_ZOOM_RATE, WHEEL_ZOOM_DELTA_LIMIT,
  MIN_ZOOM, MAX_ZOOM, VIEW_STORE_KEY, VIEW_TOP, VIEW_BOTTOM,
  preferredChatWidth, preferredChatContentWidth, maxChatWidth, CHAT_WIN_MIN, CHAT_WIN_MAX,
  sessionStatusFor, sessionIndicatorFor, sessionToneFor, acknowledgeSessionRead, sessionTimeLabel,
  workspaceIdForSession, keepOneWindowPerDesk,
  withoutArchivedSessions, shouldFoldNativeSidebar, watchDeskEntry, isSessionActiveArchiveError,
  clientNoteRole, isCanvasItem, deskCanvasNotes, paperIsFolded, outcomeHasDetail,
  checklistItemsOf, bodyWithoutTitle, paperPreview, noteTitleClient, outcomeDetail,
  noteLabel, paperTag, stackMembers, zoneMembers, marksOf, reminderIsDue, dueReminders,
  reminderTimeLabel, clockLabel, liveCadenceLabel, liveIsPending, clipSourceOf,
  tourOrder, paperSummary, compareModeOf, formatFileSize,
  imageFrameSize, scenePointFromStage, pasteSceneAnchor, clipboardImageFiles,
} = viewMath

test('fitDesk frames the home area and grows to include far-away objects', () => {
  const box = { w: 1200, h: 800 }
  const empty = fitDesk(box, [], false, [])
  assert.ok(empty.scale >= MIN_ZOOM && empty.scale <= 1.04)
  assert.equal(empty.clipped, false)
  const notes = [
    { x: -600, y: -420, w: 300, h: 220 },
    { x: 1800, y: 1400, w: 320, h: 240 },
  ]
  const fit = fitDesk(box, notes, false, [])
  const minX = Math.min(30, ...notes.map((note) => note.x))
  const minY = Math.min(70, ...notes.map((note) => note.y))
  const maxX = Math.max(750, ...notes.map((note) => note.x + note.w))
  const maxY = Math.max(750, ...notes.map((note) => note.y + note.h))
  assert.ok(fit.offsetX + minX * fit.scale >= -0.01)
  assert.ok(fit.offsetX + maxX * fit.scale <= fit.availW + 0.01)
  assert.ok(fit.offsetY + minY * fit.scale >= VIEW_TOP - 0.01)
  assert.ok(fit.offsetY + maxY * fit.scale <= box.h - VIEW_BOTTOM + 0.01)
  const withChat = fitDesk(box, notes, true, [])
  assert.equal(withChat.availW, Math.max(320, box.w - 448 - 40))
  const widerChat = fitDesk(box, notes, true, [], 600)
  assert.equal(widerChat.availW, Math.max(320, box.w - 600 - 40))
  const tallDock = fitDesk(box, notes, true, [], 480, 147)
  assert.ok(tallDock.offsetY + maxY * tallDock.scale <= box.h - 147 + 0.01, 'fit reserves the measured two-row dock')
  const huge = fitDesk(box, [{ x: -50000, y: 0, w: 100, h: 100 }, { x: 50000, y: 0, w: 100, h: 100 }], false, [])
  assert.equal(huge.scale, MIN_ZOOM, 'fit never zooms out past the supported minimum')
  assert.equal(huge.clipped, true, 'fit tells the control when the minimum zoom is still not enough')
})

test('zoomAtPoint keeps the scene point under the pointer fixed', () => {
  const box = { w: 1200, h: 800 }
  const fit = fitDesk(box, [], false, [])
  const px = 430
  const py = 260
  const next = zoomAtPoint(fit, box, 1.75, px, py)
  const view = manualView(next, box)
  const sx = (px - fit.offsetX) / fit.scale
  const sy = (py - fit.offsetY) / fit.scale
  assert.ok(Math.abs(view.offsetX + sx * view.scale - px) < 1e-6)
  assert.ok(Math.abs(view.offsetY + sy * view.scale - py) < 1e-6)
  assert.ok(Math.abs(view.scale - 1.75) < 1e-9)
})

test('trackpad pinch follows the fingers like desktop Desvis', () => {
  assert.equal(WHEEL_ZOOM_RATE, 0.01)
  // Chromium encodes a 1.6× pinch as deltaY = -100·ln(1.6), spread over many small ticks.
  const encoded = -100 * Math.log(1.6)
  let scale = 1
  for (let i = 0; i < 10; i += 1) scale = zoomAfterWheel(scale, encoded / 10)
  assert.ok(Math.abs(scale - 1.6) < 1e-9, 'ten ticks of a 1.6× pinch land on 1.6×')
  // Direction: wheel up / fingers apart zoom in; wheel down / fingers together zoom out.
  assert.ok(zoomAfterWheel(1, -2) > 1)
  assert.ok(zoomAfterWheel(1, 2) < 1)
  assert.ok(Math.abs(zoomAfterWheel(1, 2) * zoomAfterWheel(1, -2) - 1) < 1e-12)
  // One wheel event is exponential in its delta and capped, so a stray huge delta cannot leap the range.
  assert.ok(Math.abs(zoomAfterWheel(1, -20) - Math.exp(0.2)) < 1e-12)
  assert.equal(zoomAfterWheel(1, -10000), Math.exp(WHEEL_ZOOM_DELTA_LIMIT * WHEEL_ZOOM_RATE))
  assert.equal(zoomAfterWheel(1, 10000), Math.exp(-WHEEL_ZOOM_DELTA_LIMIT * WHEEL_ZOOM_RATE))
  assert.equal(zoomAfterWheel(3.5, -WHEEL_ZOOM_DELTA_LIMIT), MAX_ZOOM)
  assert.equal(zoomAfterWheel(0.11, WHEEL_ZOOM_DELTA_LIMIT), MIN_ZOOM)
  assert.equal(zoomAfterWheel(0.5, Number.NaN), 0.5)
})

test('manualView keeps its scene centre when the stage is resized', () => {
  const center = { cx: -420, cy: 890, k: 0.5 }
  for (const box of [{ w: 900, h: 700 }, { w: 1600, h: 1000 }]) {
    const view = manualView(center, box)
    assert.ok(Math.abs(view.offsetX + center.cx * center.k - box.w / 2) < 1e-9)
    assert.ok(Math.abs(view.offsetY + center.cy * center.k - box.h / 2) < 1e-9)
  }
})

test('zoom buttons move between meaningful stops and stay clamped', () => {
  assert.equal(clampZoom(0), MIN_ZOOM)
  assert.equal(clampZoom(99), MAX_ZOOM)
  assert.equal(nextZoomStop(1, 1), 1.25)
  assert.equal(nextZoomStop(1, -1), 0.9)
  assert.equal(nextZoomStop(0.64, 1), 0.75)
  assert.equal(nextZoomStop(0.64, -1), 0.5)
  assert.equal(nextZoomStop(4, 1), MAX_ZOOM)
  assert.equal(nextZoomStop(MIN_ZOOM, -1), MIN_ZOOM)
  assert.equal(zoomAtPoint({ scale: 1, offsetX: 0, offsetY: 0 }, { w: 1000, h: 800 }, 999, 500, 400).k, MAX_ZOOM)
})

test('stored views accept only finite per-desk centres and clamp their zoom', () => {
  storage.set(VIEW_STORE_KEY, JSON.stringify({
    'ws-a': { cx: -1200, cy: 4800, k: 2 },
    'ws-b': { cx: 0, cy: 0, k: 0.01 },
    'ws-c': { cx: 'x', cy: 0, k: 1 },
    'ws-d': { cx: 0, cy: 0, k: 99 },
    bad: null,
  }))
  const views = readStoredViews()
  assert.deepEqual(JSON.parse(JSON.stringify(views['ws-a'])), { cx: -1200, cy: 4800, k: 2 })
  assert.equal(views['ws-b'].k, MIN_ZOOM)
  assert.equal(views['ws-d'].k, MAX_ZOOM)
  assert.equal(views['ws-c'], undefined)
  assert.equal(views.bad, undefined)
  storage.set(VIEW_STORE_KEY, 'not json')
  assert.equal(Object.keys(readStoredViews()).length, 0)
})

test('100% reset picks real content near the median instead of empty in-between space', () => {
  assert.equal(pickContentAnchor([]), null)
  const anchor = pickContentAnchor([
    { x: 100, y: 100 }, { x: 300, y: 100 }, { x: 200, y: 300 }, { x: 5000, y: 5000 },
  ])
  assert.deepEqual(JSON.parse(JSON.stringify(anchor)), { x: 200, y: 300 })
  const onlyFar = pickContentAnchor([{ x: 5000, y: 5000 }])
  assert.deepEqual(JSON.parse(JSON.stringify(onlyFar)), { x: 5000, y: 5000 })
})

test('saved conversations collapse to one sheet per desk', () => {
  const kept = keepOneWindowPerDesk([
    { sessionId: 'a', deskId: 'd1', z: 2 },
    { sessionId: 'b', deskId: 'd1', z: 7 },
    { sessionId: 'c', deskId: 'd2', z: 1 },
  ])
  assert.equal(kept.map((win) => win.sessionId).sort().join(','), 'b,c')
  assert.equal(kept.find((win) => win.deskId === 'd1').sessionId, 'b')
  assert.equal(keepOneWindowPerDesk(null).length, 0)
})

test('conversation windows stay compact for short titles and open for long content', () => {
  assert.equal(preferredChatWidth('短标题'), 448)
  const longTitle = preferredChatWidth('给桌上画布补上缩放、无限平移和随内容自适应阅读宽度的完整说明')
  assert.ok(longTitle > 448 && longTitle <= CHAT_WIN_MAX)
  const withRefs = preferredChatWidth('短标题', ['一张非常长的引用材料标题用来测量宽度', '第二张引用材料'])
  assert.ok(withRefs > 448)
  assert.equal(preferredChatWidth('短标题', ['a']), 448)
  assert.equal(preferredChatContentWidth(100), 448)
  assert.equal(preferredChatContentWidth(700), 480)
  assert.equal(preferredChatContentWidth(1700), 520)
  assert.equal(preferredChatContentWidth(700, true), 540)
  assert.equal(preferredChatContentWidth(10000), CHAT_WIN_MAX)
  assert.ok(CHAT_WIN_MIN < 448)
})

test('a right-docked chat keeps enough scene and dock room when its width grows', () => {
  assert.equal(maxChatWidth({ w: 1248 }), CHAT_WIN_MAX)
  assert.equal(maxChatWidth({ w: 936 }), 516)
  assert.equal(maxChatWidth({ w: 600 }), CHAT_WIN_MIN)
})

test('a Session card has one user-level status regardless of how many internal tasks exist', () => {
  assert.equal(sessionStatusFor(false, true, []), 'new')
  assert.equal(sessionStatusFor(true, false, []), 'running')
  assert.equal(sessionStatusFor(false, false, ['waiting']), 'waiting')
  assert.equal(sessionStatusFor(false, false, ['done', 'waiting']), 'waiting')
  assert.equal(sessionStatusFor(false, false, ['done', 'failed']), 'stalled')
  assert.equal(sessionStatusFor(false, false, ['done', 'done']), 'done')
  assert.equal(sessionStatusFor(false, false, []), 'idle')
  assert.equal(sessionTimeLabel(0), '')
})

test('a Session card folds native and task state into one readable tone without prompt previews', () => {
  assert.equal(sessionIndicatorFor({ running: true }, false, []), 'ongoing')
  assert.equal(sessionIndicatorFor({ pendingInteraction: { kind: 'approval' } }, false, []), 'warning')
  assert.equal(sessionIndicatorFor({ completionUnread: true, completionFailed: false }, false, []), 'done')
  assert.equal(sessionIndicatorFor({ completionUnread: true, completionFailed: true }, false, []), 'error')
  assert.equal(sessionIndicatorFor(null, false, ['waiting']), 'warning')
  assert.equal(sessionIndicatorFor(null, false, ['done']), 'idle')
  assert.equal(sessionIndicatorFor({ completionUnread: false }, false, ['done']), 'idle')
  assert.equal(sessionIndicatorFor(null, false, []), 'idle')
  assert.equal(sessionToneFor('ongoing', 'running'), 'running')
  assert.equal(sessionToneFor('warning', 'running'), 'waiting', 'a pending interaction outranks live work')
  assert.equal(sessionToneFor('error', 'done'), 'stalled')
  assert.equal(sessionToneFor('done', 'done'), 'unread')
  assert.equal(sessionToneFor('idle', 'done'), 'done', 'a read task still reads as done')
  assert.equal(sessionToneFor('idle', 'idle'), 'idle')
  assert.doesNotMatch(source, /turnOutlinePreview|outline\?\.(?:prompt|response|prompt)|projectionsBySession/)
  assert.doesNotMatch(source, /session\.detail\.running|session\.detail\.done\)/)
  assert.match(source, /'session.status.failed': '上一轮出错了'/)
  assert.match(source, /'session.status.unread': '有新回复'/)
  assert.match(source, /'session.status.done': '已完成'/)
})

test('opening a desk conversation acknowledges its Session in DSH\'s read record', async () => {
  const calls = []
  const status = { mark: async (id, unread) => { calls.push([id, unread]) } }
  assert.ok(plugin.inject.includes('uiSession.sessionStatus'))
  assert.equal(await acknowledgeSessionRead(status, 'session-a'), true)
  assert.deepEqual(calls, [['session-a', false]])
  assert.equal(await acknowledgeSessionRead(null, 'session-a'), false)
  assert.equal(await acknowledgeSessionRead({ mark: async () => { throw new Error('reading not ready') } }, 'session-a'), false)
  assert.equal(await acknowledgeSessionRead(status, ''), false)
  assert.equal(calls.length, 1)
})

test('the running Session uses DSH-style rotating arc loader and rests under reduced motion', () => {
  assert.doesNotMatch(source, /omd-sessionstate-live|omd-sessionbreathe/)
  assert.match(source, /\.omd-sessionstate-spinner \{ position: relative; display: inline-block; flex: none; width: 14px; height: 14px; color: var\(--dsw-alias-label-tertiary, #75879a\); \}/)
  assert.match(source, /\.omd-sessionstate-rotor \{ position: absolute; inset: 0; animation: omd-sessionstate-rotate 1\.5s linear infinite;/)
  assert.match(source, /@keyframes omd-sessionstate-rotate \{ to \{ transform: rotate\(360deg\); \} \}/)
  assert.match(source, /\.omd-sessionstate-clip\[data-side="left"\] \.omd-sessionstate-arc \{[^}]*animation: omd-sessionstate-breathe-left 1\.5s ease-in-out infinite;/)
  assert.match(source, /\.omd-chatdot\.is-live, \.omd-sessionstate-rotor, \.omd-sessionstate-arc,[^{]*\{ animation: none; \}/)
  assert.match(source, /className: 'omd-sessionstate-spinner'/)
})

test('Session cards write out their status and explain a handoff card in plain words', () => {
  assert.match(source, /className: 'omd-sessionstatus', 'data-tone': tone \}, statusLabel\)/)
  assert.match(source, /'handoff.cardTag': '交接卡'/)
  assert.match(source, /'handoff.cardKicker': '收工时留下'/)
  assert.match(source, /'handoff.chipHint': '这段对话收工时留下的交接卡，下次可以接着做'/)
  assert.match(source, /className: 'omd-sessionhandoff'/)
  assert.match(source, /className: 'omd-sessionhandoff-tag' \}, tt\('handoff.cardTag'\)\)/)
  assert.match(source, /className: 'omd-sessionhandoff-kicker' \}, tt\('handoff.cardKicker'\)\)/)
  assert.match(source, /className: 'omd-sessionhandoff-next'/)
  assert.doesNotMatch(source, /'handoff.chip'/)
})

test('a session-context tab resolves its workspace from the session, not the selected desk', () => {
  const items = [
    { workspaceId: 'ws-a', sessionIds: ['s-a1', 's-a2'] },
    { workspaceId: 'ws-b', sessionIds: ['s-b1'] },
  ]
  assert.equal(workspaceIdForSession(items, 's-b1'), 'ws-b')
  assert.equal(workspaceIdForSession(items, 's-a2'), 'ws-a')
  assert.equal(workspaceIdForSession(items, 'missing'), null)
  assert.equal(workspaceIdForSession(null, 's-b1'), null)
  assert.equal(workspaceIdForSession(items, ''), null)
})

test('the Session header entry opens the existing desk tab and the guide reuses the real brand icon', () => {
  const registered = []
  const tabDefinitions = []
  let openedKind = null
  const slots = {
    inject(name, callback) { callback(); return () => {} },
    register(options, component) { registered.push({ options, component }); return () => {} },
  }
  const sidebarRight = { openTab(kind) { openedKind = kind } }
  const ctx = {
    slots,
    sessions: {},
    workspaces: {},
    effect(fn) { fn(); return () => {} },
    get(name) { return name === 'sidebarRight' ? sidebarRight : undefined },
    inject(names, callback) {
      if (names.includes('sidebarRightTabs')) {
        callback({
          sidebarRightTabs: { register(definition) { tabDefinitions.push(definition); return () => {} } },
          slots,
        })
      }
      return () => {}
    },
  }

  plugin.apply(ctx)
  const panel = registered.find(({ options }) => options.name === 'sidebar.panellist')
  const header = registered.find(({ options }) => options.name === 'conversation.session.header.utilities')
  assert.ok(panel && header, 'sidebar and header entries register')
  assert.equal(header.options.id, 'dsh-on-my-desk')
  assert.equal(header.options.order, -9)
  assert.equal(typeof header.component, 'function')
  assert.equal(header.options.inject().open(), true)
  assert.equal(openedKind, 'on-my-desk', 'the header opens the same right-sidebar tab')
  assert.equal(tabDefinitions.length, 1)
  assert.equal(tabDefinitions[0].kind, 'on-my-desk')
  assert.equal(tabDefinitions[0].guide[0].icon, panel.component, 'guide uses the real brand icon component')
})

test('DSH’s archive set hides archived sessions from every desk-facing membership list', () => {
  assert.deepEqual([...withoutArchivedSessions(['s-1', 's-2', 's-3'], ['s-2'])], ['s-1', 's-3'])
  assert.deepEqual([...withoutArchivedSessions(['s-1'], [])], ['s-1'])
  assert.deepEqual([...withoutArchivedSessions(['s-1'], null)], ['s-1'])
  assert.deepEqual([...withoutArchivedSessions(null, ['s-1'])], [])
})

/**
 * A tiny layout store double: actions notify listeners synchronously (so
 * re-entrant subscriptions are exercised like the real HostObservable), while
 * the DOM's collapsed flag only updates later on paint().
 */
function layoutHarness(initialPanelId = null) {
  let panelId = initialPanelId
  let sidebarOpen = true
  let domCollapsed = false
  let toggles = 0
  const listeners = new Set()
  const notify = () => { for (const fn of [...listeners]) fn() }
  return {
    layout: {
      panelInfo: {
        getSnapshot: () => ({ activePanelId: panelId }),
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
      },
      selectPanel(next) { panelId = next; notify() },
      toggleSidebar() { toggles += 1; sidebarOpen = !sidebarOpen; notify() },
    },
    isCollapsed: () => domCollapsed,
    paint() { domCollapsed = !sidebarOpen },
    reopen() { sidebarOpen = true; domCollapsed = false },
    panelId: () => panelId,
    toggles: () => toggles,
  }
}

test('entering the desk folds DSH’s session sidebar once and leaves a reopened sidebar alone', () => {
  const h = layoutHarness()
  const watcher = watchDeskEntry(h.layout, h.isCollapsed)

  h.layout.selectPanel('on-my-desk')
  assert.equal(h.toggles(), 1, 'one synchronous notification must not re-enter and toggle again')
  h.paint()
  assert.equal(h.isCollapsed(), true)
  h.reopen() // the user reopens DSH's own sidebar while still on the desk
  h.layout.selectPanel('on-my-desk')
  assert.equal(h.toggles(), 1, 'staying on the desk does not fold the sidebar again')
  assert.equal(h.isCollapsed(), false)
  h.layout.selectPanel(null)
  h.layout.selectPanel('on-my-desk')
  assert.equal(h.toggles(), 2, 'entering the desk again folds the reopened sidebar')
  watcher.dispose()
  h.layout.selectPanel(null)
  h.layout.selectPanel('on-my-desk')
  assert.equal(h.toggles(), 2, 'a disposed watcher no longer acts')
})

test('a desk already active when the watcher starts folds an open sidebar once', () => {
  const h = layoutHarness('on-my-desk')
  const watcher = watchDeskEntry(h.layout, h.isCollapsed)
  assert.equal(h.toggles(), 1)
  watcher.dispose()
})

test('below DSH’s drawer breakpoint the selectPanel auto-close is not toggled back open', () => {
  const h = layoutHarness()
  const watcher = watchDeskEntry(h.layout, h.isCollapsed, () => true)
  h.layout.selectPanel('on-my-desk')
  assert.equal(h.toggles(), 0, 'DSH already collapsed the narrow drawer in selectPanel')
  h.layout.selectPanel(null)
  h.layout.selectPanel('on-my-desk')
  assert.equal(h.toggles(), 0)
  watcher.dispose()
})

test('archiving DSH’s current session keeps the desk selected without refolding a reopened sidebar', async () => {
  const h = layoutHarness()
  const watcher = watchDeskEntry(h.layout, h.isCollapsed)
  h.layout.selectPanel('on-my-desk')
  assert.equal(h.toggles(), 1)
  h.paint()
  h.reopen() // the user reopened the native sidebar while on the desk

  let duringArchive = null
  const result = await watcher.holdForArchive(async () => {
    // DSH's archived-current-session policy clears the main panel.
    h.layout.selectPanel(null)
    duringArchive = h.panelId()
    return 'archived'
  })
  assert.equal(result, 'archived')
  assert.equal(duringArchive, 'on-my-desk', 'the desk stays the active main panel')
  assert.equal(h.toggles(), 1, 'restoring the desk is not a fresh entry and leaves the sidebar state alone')
  h.layout.selectPanel(null)
  assert.equal(h.panelId(), null, 'the guard ends with the archive operation')
  watcher.dispose()
})

test('only DSH’s active-session archive refusal opens the stop-and-archive confirmation', () => {
  const refusal = Object.assign(new Error('still working'), {
    name: 'WorkspaceArchiveError',
    rpcError: { code: 'workspace/session-active' },
  })
  assert.equal(isSessionActiveArchiveError(refusal), true)
  assert.equal(isSessionActiveArchiveError(Object.assign(new Error('other'), {
    name: 'WorkspaceArchiveError', rpcError: { code: 'session/not-found' },
  })), false)
  assert.equal(isSessionActiveArchiveError(new Error('other')), false)
  assert.equal(isSessionActiveArchiveError(null), false)
  assert.equal(shouldFoldNativeSidebar('other', 'on-my-desk', false), true)
  assert.equal(shouldFoldNativeSidebar(null, 'on-my-desk', true), false)
  assert.equal(shouldFoldNativeSidebar('on-my-desk', null, false), false)
})

test('the plugin title is DSH-on-my-desk in both locales', () => {
  for (const language of ['zh', 'en']) {
    const meta = JSON.parse(readFileSync(new URL(`../locale/${language}.json`, import.meta.url), 'utf8'))
    assert.equal(meta.meta.title, 'DSH-on-my-desk')
  }
})

test('workspace icons combine a curated glyph pack, eight tones and a searchable system emoji library', () => {
  const clientSource = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  assert.deepEqual([...viewMath.workspaceGlyphIds], [...WORKSPACE_ICON_IDS])
  assert.deepEqual([...viewMath.workspaceToneIds], [...WORKSPACE_TONE_IDS])
  assert.equal(viewMath.workspaceGlyphIds.length, 15)
  assert.equal(new Set(viewMath.workspaceGlyphIds).size, 15)
  assert.equal(viewMath.workspaceTones.length, 8)
  assert.equal(new Set(viewMath.workspaceTones.map((tone) => tone.color)).size, 8)
  for (const glyph of viewMath.workspaceGlyphs) {
    assert.ok(viewMath.workspaceToneIds.includes(glyph.tone), `${glyph.id} has a valid default tone`)
    for (const locale of ['zh', 'en']) {
      assert.equal(clientSource.split(`'workspace.icon.glyph.${glyph.id}':`).length - 1, 2, `${glyph.id} is labelled in ${locale}`)
    }
  }
  for (const key of [
    'workspace.icon.default', 'workspace.icon.tab.glyphs', 'workspace.icon.tab.emoji',
    'workspace.icon.toneLabel', 'workspace.icon.reset', 'workspace.icon.emojiSearch',
    'workspace.menu.rename', 'workspace.menu.delete',
    'workspace.rename.title', 'workspace.delete.desc',
  ]) assert.equal(clientSource.split(`'${key}':`).length - 1, 2, `${key} exists in both locales`)
  for (const tone of viewMath.workspaceToneIds) {
    assert.equal(clientSource.split(`'workspace.icon.tone.${tone}':`).length - 1, 2, `${tone} has both labels`)
  }
  assert.equal(clientSource.split("'workspace.icon.cat.common':").length - 1, 2)
  for (const group of viewMath.workspaceEmojiGroups) {
    assert.equal(clientSource.split(`'workspace.icon.cat.${group.id}':`).length - 1, 2, `${group.id} has a category label`)
  }

  // Emoji: a complete, grouped library plus a compact "popular" set.
  assert.equal(viewMath.workspaceEmojiGroups.length, 9)
  assert.equal(viewMath.workspaceEmojiGroups.reduce((sum, group) => sum + group.count, 0), 1914)
  assert.equal(viewMath.workspaceEmojiCommon.length, 38)
  for (const emoji of viewMath.workspaceEmojiCommon) {
    assert.ok(viewMath.workspaceEmojiLookup(emoji), `common emoji ${emoji} exists in the library`)
  }
  const allEmoji = []
  for (const group of viewMath.workspaceEmojiGroups) {
    const items = viewMath.workspaceEmojiGroupItems(group.id)
    assert.equal(items.length, group.count)
    for (const entry of items) {
      assert.ok(viewMath.isValidWorkspaceEmoji(entry.emoji), `${entry.emoji} is one emoji grapheme`)
      assert.ok(entry.zh && entry.en, `${entry.emoji} has bilingual labels`)
      allEmoji.push(entry.emoji)
    }
  }
  assert.equal(new Set(allEmoji).size, allEmoji.length, 'library emoji are unique')
  assert.ok(viewMath.searchWorkspaceEmoji('热饮').some((entry) => entry.emoji.startsWith('☕')), 'Chinese label search')
  assert.ok(viewMath.searchWorkspaceEmoji('cat').length > 0, 'English label search')
  assert.equal(viewMath.searchWorkspaceEmoji('zzzz-no-emoji').length, 0)
  assert.ok(viewMath.searchWorkspaceEmoji('a', 5).length <= 5, 'search result limit')

  // Canonical codes and validation shared with the Host.
  for (const [id, emoji] of Object.entries(LEGACY_WORKSPACE_ICON_EMOJI)) {
    assert.deepEqual({ ...viewMath.parseWorkspaceIcon(id) }, { kind: 'emoji', emoji })
    assert.equal(normalizeWorkspaceIcon(id), `emoji:${emoji}`)
  }
  assert.equal(viewMath.parseWorkspaceIcon('glyph:rocket').kind, 'glyph')
  assert.equal(viewMath.parseWorkspaceIcon('glyph:rocket').glyph.id, 'rocket')
  assert.equal(viewMath.parseWorkspaceIcon('glyph:sprout'), null)
  assert.equal(viewMath.parseWorkspaceIcon('emoji:👩🏽‍💻').emoji, '👩🏽‍💻')
  assert.equal(viewMath.parseWorkspaceIcon('emoji:🌱🌱'), null)
  assert.equal(viewMath.parseWorkspaceIcon('not-an-icon'), null)
  assert.equal(viewMath.workspaceGlyphCode('rocket'), 'glyph:rocket')
  assert.equal(viewMath.workspaceEmojiCode('🌱'), 'emoji:🌱')
  const rocket = viewMath.workspaceGlyphs.find((glyph) => glyph.id === 'rocket')
  assert.equal(viewMath.workspaceToneFor(rocket, 'rose').id, 'rose')
  assert.equal(viewMath.workspaceToneFor(rocket, 'beige').id, rocket.tone)
  for (const key of ['sprout', 'book', 'code', 'palette', 'compass', 'flask', 'rocket', 'coffee', 'home', 'music', 'terminal', 'spark', 'moon', 'globe']) {
    assert.ok(Object.prototype.hasOwnProperty.call(LEGACY_WORKSPACE_ICON_EMOJI, key))
  }

  // Presentation contract: system emoji font; clickable tab icon; dots menu instead of a pencil.
  assert.match(clientSource, /font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Android Emoji", sans-serif;/)
  assert.ok(clientSource.includes("className: 'omd-emoji'"))
  assert.match(clientSource, /className: 'omd-tabicon'/)
  assert.match(clientSource, /className: 'omd-tabmore'/)
  assert.doesNotMatch(clientSource, /omd-tabedit/)
  assert.doesNotMatch(clientSource, /WORKSPACE_ICON_PRESETS/)
  assert.match(clientSource, /\.omd-tabicon:hover, \.omd-tabicon\[aria-expanded="true"\]/)
  assert.match(clientSource, /\.omd-wsmenu \{ position: absolute;/)
  assert.match(clientSource, /\.omd-wsmenuitem\.is-danger/)
  assert.match(clientSource, /role: 'menuitem'/)
  assert.match(clientSource, /role: 'tab', className: 'omd-icon-tab'/)
  assert.match(clientSource, /className: 'omd-emoji-search'/)
  assert.match(clientSource, /className: 'omd-tone-dot omd-tone-' \+ tone\.id/)
})

test('workspace rename and delete use DSH services, and the menu stays workspace-scoped', () => {
  const clientSource = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  assert.match(clientSource, /workspaces\.rename\(workspaceId, title\)/)
  assert.match(clientSource, /workspaces\.delete\(workspaceId\)/)
  assert.doesNotMatch(clientSource, /accountSignIn|accountUi/)
  assert.doesNotMatch(clientSource, /workspace\.menu\.signIn|重新登录 DeepSeek|Sign in to DeepSeek/)
  assert.doesNotMatch(clientSource, /function UserIcon/)
  assert.match(clientSource, /workspace\.delete\.desc/)
  assert.match(clientSource, /trapDialogTab/)
  assert.match(clientSource, /event\.nativeEvent\.isComposing/)
  assert.match(clientSource, /workspace\.delete\.done/)
  // Deleting the current workspace moves this desk to the next native workspace, not a plugin-owned list.
  assert.match(clientSource, /wasCurrent && remaining\.length > 0[\s\S]{0,160}set-active-workspace/)
})

test('the docked conversation has a complete edge and leaves DSH’s floating inspector clear', () => {
  assert.match(source, /--omd-chat-edge: rgba\(52, 85, 116, \.14\);/)
  assert.match(source, /--omd-chat-clearance: 60px;/)
  assert.match(source, /\.omd-chatwin \{ position: absolute;[^\n]*border: 1px solid var\(--omd-chat-edge\);/)
  assert.match(source, /\.omd-chatwin\.is-docked \{[^\n]*bottom: var\(--omd-chat-clearance\);[^\n]*border-right: 0;/)
  assert.doesNotMatch(source, /\.omd-chatwin\.is-docked \{[^}]*\bborder: 0;/)
  assert.match(source, /\.omd-chatwin\.is-compact \{ inset: 12px 12px var\(--omd-chat-clearance\) 12px; \}/)
  assert.match(source, /\.omd-chatwin\.is-docked\.is-active \{ border-color: rgba\(33, 118, 183, \.34\); /)
})

test('workbench helpers split user notes, Agent papers, handoffs, progress and tucked-away papers', () => {
  const userNote = { id: 'u', kind: 'note', by: 'user', body: '我的便签\n先做最要紧的。' }
  const outcome = {
    id: 'o', kind: 'note', by: 'agent', role: 'outcome', folded: true,
    body: '桌面有了工作台\n\n默认只看结果。\n\n· 要点一\n\n展开才看的细节。',
    outcome: { result: '默认只看结果。', points: ['要点一'], detail: '展开才看的细节。' },
  }
  const legacyOutcome = {
    id: 'lo', kind: 'note', by: 'agent', role: 'outcome', folded: true,
    body: '旧成果\n\n旧的一句结果，后面还有第二句。\n\n更多说明。',
    outcome: { result: '旧的一句结果，后面还有第二句。', points: [] },
  }
  const doc = { id: 'd', kind: 'note', by: 'agent', role: 'doc', folded: true, body: '一份说明\n\n第一段。\n第二段。' }
  const draft = { id: 'dd', kind: 'note', by: 'agent', role: 'doc', draft: true, folded: true, body: '正在写\n\n第一段。' }
  const checklist = {
    id: 'c', kind: 'note', by: 'agent', role: 'checklist', folded: true,
    body: '上线前\n\n☑ 冻结文案\n☐ 确认回滚',
    checklist: { items: [{ text: '冻结文案', done: true }, { text: '确认回滚', done: false }] },
  }
  const agentNote = { id: 'a', kind: 'note', by: 'agent', role: 'note', folded: true, body: '一句提醒\n\n后面是内容。' }
  const handoff = { id: 'h', kind: 'note', by: 'agent', handoff: { sessionId: 's1', formatVersion: 3 }, body: '收工 · 这一轮' }
  const progress = { id: 'p', kind: 'note', by: 'agent', progress: { version: 2, entries: [] }, body: '进展' }
  const tucked = { id: 't', kind: 'note', by: 'agent', role: 'outcome', archivedAt: '2026-12-24T12:00:00.000Z', body: '收起的成果\n\n结果。', outcome: { result: '结果。' } }
  const image = { id: 'i', kind: 'image' }
  const desk = { notes: [userNote, outcome, legacyOutcome, doc, draft, checklist, agentNote, handoff, progress, tucked, image] }

  assert.equal(clientNoteRole(outcome), 'outcome')
  assert.equal(clientNoteRole(handoff), 'handoff')
  assert.equal(clientNoteRole(progress), 'progress')
  assert.equal(clientNoteRole(image), 'object')
  assert.deepEqual(deskCanvasNotes(desk).map((note) => note.id), ['u', 'o', 'lo', 'd', 'dd', 'c', 'a', 'i'])
  assert.equal(isCanvasItem(handoff), false)
  assert.equal(isCanvasItem(progress), false)
  assert.equal(isCanvasItem(tucked), false)
  assert.equal(isCanvasItem(userNote), true)
  assert.equal(isCanvasItem(outcome), true)

  assert.equal(paperIsFolded(outcome), true)
  assert.equal(paperIsFolded({ ...outcome, folded: false }), false)
  assert.equal(paperIsFolded(doc), true)
  assert.equal(paperIsFolded(draft), false, 'a document still being written stays open')
  assert.equal(paperIsFolded(userNote), false, 'a user note is never folded')
  assert.equal(paperIsFolded(agentNote), true)
  assert.equal(paperIsFolded(handoff), true)

  assert.equal(outcomeHasDetail(outcome), true)
  assert.equal(outcomeHasDetail(legacyOutcome), true)
  assert.equal(outcomeHasDetail({ ...outcome, body: '只要标题\n\n一句结果。', outcome: { result: '一句结果。', detail: '' } }), false)
  assert.equal(outcomeDetail(legacyOutcome), '旧的一句结果，后面还有第二句。\n\n更多说明。')
  assert.equal(outcomeDetail(outcome), '展开才看的细节。')
  assert.equal(checklistItemsOf(checklist).length, 2)
  assert.equal(checklistItemsOf(checklist).filter((item) => item.done).length, 1)
  assert.equal(bodyWithoutTitle('标题\n\n第一行\n第二行'), '第一行\n第二行')
  assert.equal(paperPreview(legacyOutcome), '旧的一句结果，后面还有第二句。')
  assert.equal(paperPreview(doc), '第一段。 第二段。')
  assert.equal(noteTitleClient(doc), '一份说明')
})

test('workbench UI keeps user notes warm, Agent papers cool, handoffs beside sessions and progress in Activity', () => {
  assert.match(source, /function AgentPaper\(props\)/)
  assert.match(source, /function ActivitySheet\(props\)/)
  assert.match(source, /function HandoffDialog\(props\)/)
  assert.match(source, /omd-note is-user/)
  assert.match(source, /is-agent \$?\{?|is-agent/)
  assert.match(source, /type: 'tidy-desk'/)
  assert.match(source, /type: 'archive-note'/)
  assert.match(source, /type: 'restore-note'/)
  assert.match(source, /type: 'toggle-checklist'/)
  assert.match(source, /omd-paper-tag/)
  assert.match(source, /omd-sessionhandoff/)
  assert.match(source, /data-paper-role/)
})

test('desk memories read as titled notes: task deliverables, legacy prose and seen objects', () => {
  const { memoryCard, parseTaskMemory, splitMemoryLead } = viewMath
  assert.ok(memoryCard && parseTaskMemory && splitMemoryLead)

  const task = parseTaskMemory('完成了任务《把桌面做清楚》：已把便签按来源分好，读起来一眼能扫。\n交付物：《桌面现在有分工了》')
  assert.equal(task.taskTitle, '把桌面做清楚')
  assert.equal(task.deliverable, '桌面现在有分工了')
  assert.equal(task.summary, '已把便签按来源分好，读起来一眼能扫。')

  const legacyTask = memoryCard({
    text: '完成了任务《把桌面做清楚》：已把便签按来源分好，读起来一眼能扫。\n交付物：《桌面现在有分工了》',
    source: { kind: 'task', title: '把桌面做清楚' },
  })
  assert.equal(legacyTask.kind, 'done')
  assert.equal(legacyTask.title, '桌面现在有分工了', 'the deliverable title is what the user remembers')
  assert.equal(legacyTask.body, '已把便签按来源分好，读起来一眼能扫。')
  assert.equal(legacyTask.raw.startsWith('完成了任务'), true, 'canonical text stays for Agent search')

  const explicit = memoryCard({
    text: '完成了任务《内部标题》：原始摘要。',
    title: '用户看得懂的标题',
    summary: '一句给人看的结果。',
    source: { kind: 'task', title: '内部标题' },
  })
  assert.equal(explicit.title, '用户看得懂的标题')
  assert.equal(explicit.body, '一句给人看的结果。')

  const colon = memoryCard({ text: '工作区菜单只留自己的操作：重命名、删除。', source: { kind: 'manual' } })
  assert.equal(colon.kind, 'note')
  assert.equal(colon.title, '工作区菜单只留自己的操作')
  assert.equal(colon.body, '重命名、删除。')

  const longProse = memoryCard({ text: '这是一段没有任何自然停顿而且很长的记忆内容'.repeat(4) })
  assert.equal(longProse.title, '')
  assert.equal(longProse.body, longProse.raw, 'unbroken notes stay whole instead of being cut mid-thought')

  const seen = memoryCard({ text: '链接《桌面设计》：讲了云白桌面和记忆层级。', source: { kind: 'object', title: '桌面设计' } })
  assert.equal(seen.kind, 'seen')
  assert.equal(seen.title, '桌面设计')
  assert.equal(seen.body, '讲了云白桌面和记忆层级。')

  const bracketed = splitMemoryLead('会话卡（进行中：蓝点）已经改好，等待还是琥珀点，出错则是砖红点，而空闲时什么点都不留。')
  assert.equal(bracketed.head, '会话卡（进行中：蓝点）已经改好')
  assert.equal(bracketed.rest, '等待还是琥珀点，出错则是砖红点，而空闲时什么点都不留。', 'brackets protect inner punctuation')
  assert.equal(splitMemoryLead('没有停顿的一整句话'), null)
})

test('memory search looks through titles, gists, tags and the original Agent text', () => {
  const { filterMemories } = viewMath
  const entries = [
    { id: 'a', text: '完成了任务《配色梳理》：主按钮统一成海蓝。', title: '按钮颜色定稿', summary: '主按钮统一成海蓝。', tags: ['UI', '配色'], source: { kind: 'task', title: '配色梳理' } },
    { id: 'b', text: '图片《晨光.png》：一张湖边的日出照片。', tags: ['图片'], source: { kind: 'object', title: '晨光.png' } },
    { id: 'c', text: '发布前先冻结文案。', tags: ['发布'], source: { kind: 'manual' } },
  ]
  assert.deepEqual(filterMemories(entries, '').map((e) => e.id), ['a', 'b', 'c'])
  assert.deepEqual(filterMemories(entries, '  ').map((e) => e.id), ['a', 'b', 'c'])
  assert.deepEqual(filterMemories(entries, '海蓝').map((e) => e.id), ['a'], 'finds newer entries by summary')
  assert.deepEqual(filterMemories(entries, 'ui').map((e) => e.id), ['a'], 'tags are searchable, case-insensitively')
  assert.deepEqual(filterMemories(entries, 'DESIGN').map((e) => e.id), [], 'no false positives')
  assert.deepEqual(filterMemories(entries, '晨光').map((e) => e.id), ['b'])
  assert.deepEqual(filterMemories(entries, '发布 文案').map((e) => e.id), ['c'], 'every term must match')
  assert.deepEqual(filterMemories(entries, '配色 不存在').map((e) => e.id), [])
})

test('memory dates read as today, yesterday, then a short date', () => {
  const { memoryDateLabel } = viewMath
  const now = new Date(2026, 11, 26, 14, 30)
  assert.equal(memoryDateLabel(new Date(2026, 11, 26, 0, 5), now, true), '今天')
  assert.equal(memoryDateLabel(new Date(2026, 11, 25, 23, 55), now, true), '昨天')
  assert.equal(memoryDateLabel(new Date(2026, 11, 21, 10, 0), now, true), '12月21日')
  assert.equal(memoryDateLabel(new Date(2025, 11, 21, 10, 0), now, true), '2025年12月21日')
  assert.equal(memoryDateLabel(new Date(2026, 11, 25, 10, 0), now, false), 'Yesterday')
  assert.equal(memoryDateLabel(new Date(2026, 11, 21, 10, 0), now, false), 'Dec 21')
  assert.equal(memoryDateLabel('not a date', now, true), '')
})

test('the 本桌 sheet carries the memory book pieces', () => {
  assert.match(source, /function MemoryItem\(/)
  assert.match(source, /function RememberedItem\(/)
  assert.match(source, /className: 'omd-ui omd-assist is-' \+ variant/)
  assert.match(source, /'memory\.forgetShort'/)
  assert.match(source, /type: 'restore-desk-memory'/)
  assert.match(source, /omd-tray-search/)
  assert.match(source, /className: 'omd-mem-body' \+ \(open \? '' : ' is-clamped'\)/)
  assert.doesNotMatch(source, /className: 'omd-memory'/, 'the old plain memory rows are gone')
})

test('the assistant home is one right rail: needs, recent, memory, tucked and settings', () => {
  assert.match(source, /function AssistantRail\(props\)/)
  assert.match(source, /className: 'omd-ui omd-assist is-' \+ variant/)
  const order = ['omd-asection-needs', 'omd-asection-recent', 'omd-asection-memory', 'omd-asection-archive']
    .map((name) => source.indexOf("'omd-asection " + name + "'"))
  assert.ok(order.every((index) => index > 0), 'all four assistant sections exist')
  assert.deepEqual([...order].sort((a, b) => a - b), order, 'needs → recent → memory → archive, in that order')
  assert.match(source, /className: 'omd-tasktoggle omd-assisttoggle'/)
  assert.doesNotMatch(source, /className: 'omd-tasktoggle omd-activitytoggle'/, 'the separate Activity button is gone')
  assert.doesNotMatch(source, /className: 'omd-tasktoggle', 'aria-haspopup': 'dialog'/, 'the second top-right 本桌 button is gone')
  assert.match(source, /const memoryBook = deskMemory\.filter\(\(entry\) => entry\?\.source\?\.kind !== 'task'\)/)
  assert.match(source, /ASSIST_PIN_MIN = 1500/)
  assert.match(source, /ASSIST_RAIL_W = 360/)
  assert.match(source, /\.omd-root\.is-assist-pinned \.omd-stage \{ margin-right: var\(--omd-assist-w\); \}/)
  assert.match(source, /omd-assist-shade/)
  assert.match(source, /is-assist-drawer/)
  assert.match(source, /'assist\.settingsOpen'/)
  assert.match(source, /openDeliverable/)
  assert.match(source, /omd-progressdetail/)
  assert.match(source, /\.omd-railmore \{/)
  assert.doesNotMatch(source, /\.omd-morebtn \{[^}]*width: 100%/, 'rail more-buttons must not reuse the paper menu class')
})

test('progress detail prefers the fullest human summary across the entry, legacy memory and task', () => {
  const { progressDetailText } = viewMath
  assert.equal(progressDetailText({ summary: '进展条目里已经写了最完整的那一段摘要' }, null, { summary: '任务摘要' }), '进展条目里已经写了最完整的那一段摘要')
  assert.equal(progressDetailText({ summary: '短' }, { summary: '旧记忆里留下来的更长更完整的一段摘要' }, null), '旧记忆里留下来的更长更完整的一段摘要')
  assert.equal(progressDetailText({}, { text: '完成了任务《做一件事》：从旧任务日志里解析出来的完整摘要。' }, null), '从旧任务日志里解析出来的完整摘要。')
  assert.equal(progressDetailText({}, null, { summary: '只有任务本身还有摘要。' }), '只有任务本身还有摘要。')
  assert.equal(progressDetailText({}, null, null), '')
})

test('new paper roles, stacked members and zones reshape the canvas without changing old notes', () => {
  const receipt = { id: 'r', kind: 'note', by: 'agent', role: 'receipt', folded: true, receipt: { kind: 'decision', status: 'open' }, body: '周五发不发公告？\n\n想听听你的意见。' }
  const live = { id: 'l', kind: 'note', by: 'agent', role: 'live', folded: true, body: '今天先看三件事\n\n内容。' }
  const clip = { id: 'c', kind: 'note', by: 'user', role: 'clip', folded: true, body: '发布前先冻结文案' }
  const compare = { id: 'k', kind: 'note', by: 'agent', role: 'compare', folded: true, body: '改前 / 改后\n\n改前\nA\n\n改后\nB' }
  const stacked = { id: 's', kind: 'note', by: 'user', role: 'note', stackedInto: 'st-1', body: '被夹起的便签' }
  const tucked = { id: 't', kind: 'note', by: 'agent', role: 'outcome', archivedAt: '2026-12-25T00:00:00.000Z', body: '收起的成果' }
  const zone = { id: 'z', kind: 'zone', title: '发布前', x: 0, y: 0, w: 500, h: 400 }
  const stack = { id: 'st-1', kind: 'stack', title: '发布资料', noteIds: ['s'], x: 0, y: 0, w: 300, h: 150 }
  const file = { id: 'f', kind: 'file', path: 'docs/release.md', name: 'release.md', ext: 'md', x: 0, y: 0, w: 300, h: 150 }
  const image = { id: 'i', kind: 'image', name: 'before.png', x: 0, y: 0, w: 200, h: 150 }
  const plain = { id: 'u', kind: 'note', by: 'user', body: '普通便签' }
  const desk = { notes: [plain, receipt, live, clip, compare, stacked, tucked, zone, stack, file, image] }

  assert.equal(clientNoteRole(receipt), 'receipt')
  assert.equal(clientNoteRole(live), 'live')
  assert.equal(clientNoteRole(clip), 'clip', 'a user clip is still a clip, not a plain note')
  assert.equal(clientNoteRole(compare), 'compare')
  assert.equal(clientNoteRole(zone), 'object')
  assert.equal(clientNoteRole(file), 'object')
  assert.equal(clientNoteRole({ kind: 'note', role: 'unknown' }), 'note')
  for (const paper of [receipt, live, clip, compare]) {
    assert.equal(paperIsFolded(paper), false, `${paper.role} never folds`)
  }
  assert.equal(paperIsFolded({ ...compare, folded: true, by: 'agent' }), false)
  assert.equal(paperIsFolded(zone), false, 'zones are surfaces, not folded papers')
  assert.equal(paperIsFolded(stack), false)
  assert.equal(paperIsFolded({ ...file, by: 'agent' }), false, 'an Agent file card is never counted as a folded paper')
  assert.equal(paperIsFolded({ kind: 'image', by: 'agent' }), false)

  assert.equal(isCanvasItem(stacked), false, 'a stacked paper leaves the canvas')
  assert.equal(isCanvasItem(tucked), false)
  assert.equal(isCanvasItem(zone), true)
  assert.equal(isCanvasItem(stack), true)
  assert.equal(isCanvasItem(file), true)
  assert.equal(isCanvasItem(null), false)
  assert.equal(isCanvasItem({ ...stacked, stackedInto: '' }), true, 'only a non-empty stackedInto hides a paper')

  assert.deepEqual(
    deskCanvasNotes(desk).map((note) => note.id),
    ['z', 'u', 'r', 'l', 'c', 'k', 'st-1', 'f', 'i'],
    'zones render first, stacked and tucked papers stay out, every other layer keeps its order',
  )

  assert.equal(paperTag('receipt'), 'paper.tag.receipt')
  assert.equal(paperTag('live'), 'paper.tag.live')
  assert.equal(paperTag('clip'), 'paper.tag.clip')
  assert.equal(paperTag('compare'), 'paper.tag.compare')
  assert.equal(noteTitleClient(zone), '发布前')
  assert.equal(noteTitleClient(stack), '发布资料')
  assert.equal(noteTitleClient(file), 'release.md')
  assert.equal(noteTitleClient({ kind: 'file', path: 'a/b/c.txt' }), 'c.txt')
  assert.equal(noteLabel(file, '文件'), 'release.md')
  assert.equal(noteLabel(zone, '桌区'), '发布前')
  assert.equal(noteLabel(stack, '一叠'), '发布资料')
  assert.equal(paperPreview(clip), '发布前先冻结文案', 'a clip previews its quote instead of dropping the first line')
  assert.equal(paperPreview(receipt), '想听听你的意见。')
})

test('stacks and zones derive their members from references and geometry', () => {
  const inside = { id: 'a', kind: 'note', x: 20, y: 20, w: 100, h: 100 }
  const edge = { id: 'b', kind: 'note', x: 440, y: 20, w: 100, h: 100 } // centre 490, inside 0..500
  const outside = { id: 'c', kind: 'note', x: 600, y: 20, w: 100, h: 100 }
  const stacked = { id: 'd', kind: 'note', x: 20, y: 20, w: 50, h: 50, stackedInto: 'st' }
  const tucked = { id: 'e', kind: 'note', x: 20, y: 20, w: 50, h: 50, archivedAt: '2026-12-25T00:00:00.000Z' }
  const file = { id: 'f', kind: 'file', x: 250, y: 60, w: 80, h: 80 }
  const zone = { id: 'z', kind: 'zone', title: '发布前', x: 0, y: 0, w: 500, h: 400 }
  const otherZone = { id: 'z2', kind: 'zone', x: 0, y: 0, w: 280, h: 400 }
  const stack = { id: 'st', kind: 'stack', x: 20, y: 20, w: 200, h: 100 }
  const notes = [inside, edge, outside, stacked, tucked, file, zone, otherZone, stack]
  assert.deepEqual([...zoneMembers(notes, zone).map((note) => note.id)], ['a', 'b', 'f'], 'centre in rect counts; hidden, archived and zones do not')
  assert.deepEqual([...zoneMembers(notes, otherZone).map((note) => note.id)], ['a'])
  assert.deepEqual([...zoneMembers(notes, { id: 'bad', kind: 'zone', x: 'x' })], [])
  assert.deepEqual([...zoneMembers(notes, null)], [])

  const desk = { notes: [inside, outside, file, zone, stack, { id: 'st2', kind: 'stack' }] }
  const stackNote = { id: 'st', kind: 'stack', noteIds: ['c', 'missing', 'a', 'a', 'z', 'st', 'st2'] }
  assert.deepEqual([...stackMembers(desk, stackNote).map((note) => note.id)], ['c', 'a'], 'order follows noteIds; missing, nested and duplicate ids drop')
  assert.deepEqual([...stackMembers(desk, null)], [])
  assert.deepEqual([...stackMembers(null, stackNote)], [])
})

test('reminders and live pages know when they are due and how to say it', () => {
  const now = new Date(2026, 11, 26, 14, 30, 0) // 2026-12-26 14:30 local
  const iso = (offsetMinutes, dayOffset = 0) => new Date(2026, 11, 26 + dayOffset, 14, 30 + offsetMinutes, 0).toISOString()
  const due = { id: 'due', kind: 'note', reminder: { at: iso(-5), text: '再看一遍' } }
  const later = { id: 'later', kind: 'note', reminder: { at: iso(60) } }
  const done = { id: 'done', kind: 'note', reminder: { at: iso(-5), done: true } }
  const bad = { id: 'bad', kind: 'note', reminder: { at: 'not a date' } }
  const objectReminder = { id: 'obj', kind: 'zone', reminder: { at: iso(-5) } }
  const tomorrow = { id: 'tom', kind: 'note', reminder: { at: iso(0, 1) } }
  const notes = [due, later, done, bad, objectReminder, tomorrow]
  assert.deepEqual(dueReminders(notes, now).map((note) => note.id), ['due'])
  assert.deepEqual(dueReminders(notes, new Date(now.getTime() + 2 * 86400000)).map((note) => note.id), ['due', 'later', 'tom'], 'later notes join once due; done, invalid and non-note reminders stay out')
  assert.equal(reminderIsDue(due, now), true)
  assert.equal(reminderIsDue(later, now), false)
  assert.equal(reminderIsDue(done, now), false)
  assert.equal(reminderIsDue({ kind: 'note', reminder: { at: iso(0) } }, now), true, 'at exactly now counts as due')
  assert.equal(reminderIsDue({ kind: 'note' }, now), false)
  assert.equal(dueReminders(null, now).length, 0)
  assert.equal(dueReminders(notes, 'not a date').length, 0)

  const at = new Date(2026, 11, 26, 14, 32)
  assert.equal(reminderTimeLabel(at, now, true), '今天 14:32')
  assert.equal(reminderTimeLabel(iso(0, 1), now, true), '明天 14:30')
  assert.equal(reminderTimeLabel(iso(0, 3), now, true), '12月29日 14:30')
  assert.equal(reminderTimeLabel(at, now, false), 'Today 14:32')
  assert.equal(reminderTimeLabel(iso(0, 1), now, false), 'Tomorrow 14:30')
  assert.equal(reminderTimeLabel('bad', now, true), '')
  assert.equal(clockLabel(at, now, true), '14:32')
  assert.equal(clockLabel(iso(0, 1), now, true), '12月27日 14:30')
  assert.equal(clockLabel(iso(0, 1), now, false), 'Dec 27 14:30')
  assert.equal(clockLabel('bad', now, true), '')

  assert.equal(liveCadenceLabel({ cadence: 'manual' }, true), '手动刷新')
  assert.equal(liveCadenceLabel({ cadence: 'daily', time: '08:15' }, true), '每天 08:15')
  assert.equal(liveCadenceLabel({ cadence: 'weekly', time: '09:00', weekday: 5 }, true), '每周五 09:00')
  assert.equal(liveCadenceLabel({ cadence: 'weekly' }, false), 'Every Mon 09:00')
  assert.equal(liveCadenceLabel({ cadence: 'daily', time: '09:00' }, false), 'Daily 09:00')
  assert.equal(liveCadenceLabel(null, false), 'Manual refresh')
  const pending = { pendingAt: new Date(now.getTime() - 30 * 1000).toISOString() }
  assert.equal(liveIsPending(pending, now), true)
  assert.equal(liveIsPending({ pendingAt: new Date(now.getTime() - 121 * 1000).toISOString() }, now), false)
  assert.equal(liveIsPending({ pendingAt: new Date(now.getTime() + 60 * 1000).toISOString() }, now), true)
  assert.equal(liveIsPending({}, now), false)
  assert.equal(liveIsPending(null, now), false)
})

test('marks, clip sources, comparisons and summaries are sanitised helpers', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(marksOf({ marks: { stamp: 'agreed', corner: 'focus' } }))), { stamp: 'agreed', corner: 'focus' })
  assert.deepEqual(JSON.parse(JSON.stringify(marksOf({ marks: { stamp: 'nope', corner: 'later' } }))), { stamp: null, corner: 'later' })
  assert.deepEqual(JSON.parse(JSON.stringify(marksOf({ kind: 'file', marks: { stamp: 'agreed' } }))), { stamp: 'agreed', corner: null }, 'reading never throws; the store decides what persists')
  assert.deepEqual(JSON.parse(JSON.stringify(marksOf(null))), { stamp: null, corner: null })

  const titled = (id) => (id === 's1' ? '发布前讨论' : '')
  assert.deepEqual(JSON.parse(JSON.stringify(clipSourceOf({ clip: { sourceKind: 'session', sessionId: 's1' } }, titled))), {
    label: '发布前讨论', sessionId: 's1', noteId: '', url: '', action: 'session', hasSource: true,
  })
  assert.deepEqual(JSON.parse(JSON.stringify(clipSourceOf({ clip: { sourceLabel: '手填出处', sourceKind: 'manual' } }, titled))), {
    label: '手填出处', sessionId: '', noteId: '', url: '', action: null, hasSource: true,
  })
  const fromNote = clipSourceOf({ clip: { sourceKind: 'note', noteId: 'n1', sourceLabel: '一张纸' } }, titled)
  assert.equal(fromNote.action, 'note')
  assert.equal(fromNote.label, '一张纸')
  const fromUrl = clipSourceOf({ clip: { sourceKind: 'link', url: 'https://example.com/a/b?q=1' } }, titled)
  assert.equal(fromUrl.action, 'url')
  assert.equal(fromUrl.label, 'example.com')
  const bare = clipSourceOf({ clip: {} }, titled)
  assert.equal(bare.hasSource, false)
  assert.equal(bare.action, null)
  assert.equal(clipSourceOf(null, titled).hasSource, false)

  assert.equal(compareModeOf({ compare: { mode: 'image' } }), 'image')
  assert.equal(compareModeOf({ compare: { mode: 'text' } }), 'text')
  assert.equal(compareModeOf({}), 'text')
  const receipt = { kind: 'note', role: 'receipt', receipt: { prompt: '发不发公告？' }, body: '周五发不发公告？\n\n发不发公告？' }
  const clip = { kind: 'note', role: 'clip', body: '发布前先冻结文案。\n\n再等一天。' }
  const outcome = { kind: 'note', role: 'outcome', outcome: { result: '桌面清楚了。' }, body: '桌面清楚了\n\n细节' }
  const file = { kind: 'file', name: 'release.md', path: 'docs/release.md' }
  const image = { kind: 'image', name: 'before.png' }
  assert.equal(paperSummary(receipt, 100), '发不发公告？')
  assert.equal(paperSummary(clip, 100), '发布前先冻结文案。 再等一天。')
  assert.equal(paperSummary(outcome, 100), '桌面清楚了。')
  assert.equal(paperSummary(file, 100), 'docs/release.md')
  assert.equal(paperSummary(image, 100), 'before.png')
  assert.equal(paperSummary({ kind: 'note', role: 'note', body: '标题\n\n' + '很长的内容'.repeat(20) }, 10), '很长的内容很长的内容…')
  assert.equal(paperSummary(null), '')
  assert.equal(formatFileSize(12), '12 B')
  assert.equal(formatFileSize(1536), '1.5 KB')
  assert.equal(formatFileSize(20 * 1024), '20 KB')
  assert.equal(formatFileSize(2.5 * 1024 * 1024), '2.5 MB')
  assert.equal(formatFileSize(undefined), '')
})

test('the tour picks at most six papers in a considered order', () => {
  const mk = (id, extra) => ({ id, kind: 'note', x: 0, y: 0, w: 100, h: 100, body: id, ...extra })
  const notes = [
    mk('plain-user', { by: 'user' }),
    mk('receipt', { role: 'receipt', by: 'agent', folded: true }),
    mk('live', { role: 'live', by: 'agent', folded: true }),
    mk('compare', { role: 'compare', by: 'agent', folded: true }),
    mk('checklist', { role: 'checklist', by: 'agent', folded: true }),
    mk('doc', { role: 'doc', by: 'agent', folded: true }),
    mk('clip', { role: 'clip', by: 'user' }),
    mk('outcome', { role: 'outcome', by: 'agent', folded: true }),
    mk('stacked', { role: 'clip', by: 'user', stackedInto: 'st' }),
    mk('tucked', { role: 'outcome', by: 'agent', archivedAt: '2026-12-25T00:00:00.000Z' }),
    { id: 'zone', kind: 'zone', x: 0, y: 0, w: 500, h: 400 },
    { id: 'stack', kind: 'stack', x: 0, y: 0, w: 300, h: 150 },
    { id: 'file', kind: 'file', name: 'a.md', x: 0, y: 0, w: 300, h: 150 },
    { id: 'image', kind: 'image', name: 'a.png', x: 0, y: 0, w: 200, h: 150 },
  ]
  assert.deepEqual(tourOrder(notes).map((note) => note.id), ['outcome', 'clip', 'doc', 'checklist', 'plain-user', 'live'])
  const fewer = notes.filter((note) => ['outcome', 'file', 'receipt', 'image', 'plain-user', 'live', 'clip'].includes(note.id))
  assert.deepEqual(tourOrder(fewer).map((note) => note.id), ['outcome', 'clip', 'plain-user', 'live', 'receipt', 'file'], 'files join before loose objects; the cap holds')
  assert.deepEqual(tourOrder([{ id: 'z', kind: 'zone' }, { id: 's', kind: 'stack' }]), [])
  assert.deepEqual([...tourOrder(null)], [])
})

test('every new play string exists in both locales and the dictionaries stay in parity', () => {
  const zhStart = source.indexOf('const ZH = {')
  const enStart = source.indexOf('const EN = {')
  const end = source.indexOf('let localeService', enStart)
  assert.ok(zhStart > 0 && enStart > zhStart && end > enStart)
  const keys = (text) => [...text.matchAll(/^\s+'([^']+)':/gm)].map((match) => match[1])
  const zh = keys(source.slice(zhStart, enStart))
  const en = keys(source.slice(enStart, end))
  const zhSet = new Set(zh)
  const enSet = new Set(en)
  assert.equal(zhSet.size, zh.length, 'no duplicate zh keys')
  assert.equal(enSet.size, en.length, 'no duplicate en keys')
  assert.deepEqual([...zhSet].filter((key) => !enSet.has(key)), [], 'zh keys missing from en')
  assert.deepEqual([...enSet].filter((key) => !zhSet.has(key)), [], 'en keys missing from zh')
  const prefixes = [
    'play.', 'menu.', 'marks.', 'reminder.', 'receipt.', 'live.', 'clip.', 'compare.',
    'stack.', 'zone.', 'file.', 'scratch.', 'sketch.', 'tour.', 'postcard.', 'resurface.', 'paper.tag.',
  ]
  for (const prefix of prefixes) {
    const matched = zh.filter((key) => key.startsWith(prefix))
    assert.ok(matched.length > 0, `${prefix} has zh strings`)
    for (const key of matched) assert.equal(enSet.has(key), true, `${key} exists in en`)
  }
  assert.equal(zh.filter((key) => key.startsWith('play.row.') && key.endsWith('.title')).length, 13, 'thirteen play rows are labelled')
  assert.equal(zh.filter((key) => key.startsWith('play.row.') && key.endsWith('.desc')).length, 13, 'thirteen play rows explain themselves')
  for (const key of ['play.label', 'receipt.tag', 'live.tag', 'clip.tag', 'compare.tag', 'stack.tag', 'zone.tag', 'file.tag', 'tour.title']) {
    if (key === 'tour.title') { assert.equal(zhSet.has('tour.start'), true); continue }
    assert.equal(zhSet.has(key), true, `${key} exists in zh`)
  }
})

test('every literal tt() key used anywhere in the client exists in both dictionaries', () => {
  const zhStart = source.indexOf('const ZH = {')
  const enStart = source.indexOf('const EN = {')
  const end = source.indexOf('let localeService', enStart)
  const keys = (text) => new Set([...text.matchAll(/^\s+'([^']+)':/gm)].map((match) => match[1]))
  const zh = keys(source.slice(zhStart, enStart))
  const en = keys(source.slice(enStart, end))
  const used = new Set([...source.matchAll(/\btt\(\s*(['"])([A-Za-z0-9_.]+)\1\s*[,)]/g)].map((match) => match[2]))
  assert.ok(used.size > 500, `found the literal tt() calls (${used.size})`)
  for (const key of used) {
    assert.equal(zh.has(key), true, `tt('${key}') has a zh string`)
    assert.equal(en.has(key), true, `tt('${key}') has an en string`)
  }
})

test('the thirteen new plays are wired into the desk and its contract routes', () => {
  for (const name of [
    'PlaySheet', 'PlayPaper', 'ZoneCard', 'StackCard', 'FileCard', 'PlayMenu', 'PaperMarks', 'ReminderChip',
    'PaperBadges', 'StackSheet', 'ClipDialog', 'FilePickerDialog', 'CompareDialog', 'StackDialog', 'ReminderDialog',
    'MarksDialog', 'ResurfaceDialog', 'SketchPad', 'TourOverlay', 'PostcardDialog',
  ]) {
    assert.match(source, new RegExp(`function ${name}\\(`), `${name} exists`)
  }
  // Hub button in the top bar and the context bar, opening the 13-row sheet.
  assert.match(source, /className: 'omd-tasktoggle omd-playtoggle'/)
  assert.match(source, /className: 'omd-ctxexpand omd-ctxplay'/)
  assert.match(source, /onClick: openPlaySheet/)
  assert.match(source, /playSheetOpen \? h\(PlaySheet, \{/)
  assert.match(source, /onAction: \(action\) => \{ playAction\(action\) \}/)
  for (const row of ['receipt', 'live', 'reminder', 'stack', 'zone', 'file', 'clip', 'scratch', 'marks', 'arrange', 'compare', 'resurface', 'tour']) {
    assert.match(source, new RegExp(`\\{ n: \\d+, key: '${row}'`), `PlaySheet has the ${row} row`)
  }
  const sheetStart = source.indexOf('function PlaySheet(')
  const sheetEnd = source.indexOf('function DeskBoard(')
  const sheetBlock = source.slice(sheetStart, sheetEnd)
  for (const action of ['receipt-decision', 'receipt-acceptance', 'live', 'reminder', 'stack', 'zone', 'files', 'clip', 'scratch', 'sketch', 'marks', 'compare', 'resurface', 'tour', 'postcard']) {
    assert.ok(sheetBlock.includes(`'${action}'`), `PlaySheet exposes the ${action} action`)
  }
  // Canvas dispatch for the new kinds and roles.
  for (const snippet of [
    'h(ZoneCard, {', 'h(StackCard, {', 'h(PlayPaper, {', 'onRevealFile: revealFile', 'onKeepScratch:',
    'stackMembers(desk, note)', 'zoneMembers(canvasNotes, note)', 'highlightIds.has(note.id)',
    'PLAY_PAPER_ROLES.includes(role)', 'dueIds.has(note.id)', 'due: dueIds.has(note.id)',
  ]) assert.ok(source.includes(snippet), `canvas wires ${snippet}`)
  // Contract routes.
  for (const route of [
    "api('receipt/respond'", "api('live/refresh'", "api('file/add'", "api('file/reveal'",
    "api('files?workspaceId='", "api('image'", "API_BASE + '/asset/'",
  ]) assert.ok(source.includes(route), `route ${route}`)
  // Contract ops.
  for (const op of [
    'create-receipt', 'create-live', 'create-compare', 'create-clip', 'create-stack', 'unstack', 'create-zone',
    'create-scratch', 'keep-scratch', 'purge-scratch', 'set-marks', 'set-reminder', 'ack-reminder', 'clear-reminder',
    'add-refs', 'restore-note',
  ]) {
    assert.ok(source.includes(`type: '${op}'`), `op ${op} is sent`)
  }
  // Receipt responses and live refreshes always fold the returned state back in.
  assert.match(source, /api\('receipt\/respond'[\s\S]{0,700}applyIncoming\(result\.state\)[\s\S]{0,200}result\.sent/)
  assert.match(source, /api\('live\/refresh'[\s\S]{0,700}applyIncoming\(result\.state\)/)
  // Selection clipping in chat, activity highlight, due reminders and tour targets.
  assert.match(source, /target\.closest\('\.omd-chatwin'\)/)
  assert.ok(source.includes("className: 'omd-ui omd-selclip'"))
  assert.ok(source.includes('clip.selectionButton'))
  assert.match(source, /activity\.highlight/)
  assert.ok(source.includes('is-pointed') && source.includes('is-tour-target') && source.includes('is-touring'))
  assert.ok(source.includes('REMINDER_SEEN_KEY') && source.includes('dueReminders(desk.notes') && source.includes('is-due'))
  assert.ok(source.includes('is-tour-target') && source.includes('data-tour-active'))
  assert.ok(source.includes('PostcardDialog') && source.includes('postcard.filename') && source.includes("toDataURL('image/png')"))
  assert.ok(source.includes('purge-scratch') && source.includes('sendBeacon'))
})

test('new overlays close on Escape, backdrop or explicit buttons and keep dialogs trap-ready', () => {
  const blockOf = (name, nextName) => {
    const start = source.indexOf(`function ${name}(`)
    const end = nextName
      ? source.indexOf(nextName.startsWith('const ') ? nextName + ' ' : `function ${nextName}(`, start)
      : start + 14000
    assert.ok(start >= 0 && end > start, `${name} block is discoverable`)
    return source.slice(start, end)
  }
  for (const [name, nextName] of [
    ['PlaySheet', 'PlayPaper'], ['StackSheet', 'ClipDialog'], ['ClipDialog', 'FilePickerDialog'],
    ['FilePickerDialog', 'CompareDialog'], ['CompareDialog', 'StackDialog'], ['StackDialog', 'ReminderDialog'],
    ['ReminderDialog', 'MarksDialog'], ['MarksDialog', 'ResurfaceDialog'], ['ResurfaceDialog', 'const SKETCH_W'],
    ['SketchPad', 'TourOverlay'], ['TourOverlay', 'fitCanvasText'], ['PostcardDialog', 'DeskBoard'], ['PlayMenu', 'PlaySheet'],
  ]) {
    const block = blockOf(name, nextName)
    assert.ok(block.includes("Escape"), `${name} handles Escape`)
  }
  for (const [name, nextName] of [
    ['PlaySheet', 'PlayPaper'], ['StackSheet', 'ClipDialog'], ['ClipDialog', 'FilePickerDialog'],
    ['FilePickerDialog', 'CompareDialog'], ['CompareDialog', 'StackDialog'], ['StackDialog', 'ReminderDialog'],
    ['ReminderDialog', 'MarksDialog'], ['MarksDialog', 'ResurfaceDialog'], ['SketchPad', 'TourOverlay'],
    ['PostcardDialog', 'DeskBoard'],
  ]) {
    const block = blockOf(name, nextName)
    assert.ok(block.includes('onMouseDown: (event) => { if (event.target === event.currentTarget')
      || block.includes("omd-tray-shade', onClick: onClose"), `${name} has a backdrop close`)
    assert.ok(block.includes('dialogTop(') || block.includes('omd-dialogclose') || block.includes('omd-tray-close') || block.includes('omd-tour-close'), `${name} has a close button`)
  }
  for (const [name, nextName] of [
    ['ClipDialog', 'FilePickerDialog'], ['FilePickerDialog', 'CompareDialog'], ['CompareDialog', 'StackDialog'],
    ['StackDialog', 'ReminderDialog'], ['ReminderDialog', 'MarksDialog'], ['MarksDialog', 'ResurfaceDialog'],
    ['ResurfaceDialog', 'const SKETCH_W'], ['SketchPad', 'TourOverlay'], ['PostcardDialog', 'DeskBoard'], ['PlaySheet', 'PlayPaper'],
  ]) {
    assert.ok(blockOf(name, nextName).includes('trapDialogTab'), `${name} keeps Tab inside the dialog`)
  }
  const tour = blockOf('TourOverlay', 'fitCanvasText')
  assert.ok(tour.includes("event.key === 'ArrowRight'") && tour.includes("event.key === 'ArrowLeft'") && tour.includes("event.key === 'Escape'"))
  assert.ok(tour.includes('tour.prev') && tour.includes('tour.next') && tour.includes('tour.done'))
  const menu = blockOf('PlayMenu', 'PlaySheet')
  assert.ok(menu.includes('role="menu"') || menu.includes("role: 'menu'"))
  assert.ok(menu.includes("event.key === 'ArrowDown'") && menu.includes("event.key === 'ArrowUp'"))
  // The toast moved above dialogs at root level so error toasts stay readable.
  assert.match(source, /\.omd-toast \{[^}]*z-index: 88;/)
  assert.ok(source.includes('style: { left: railInset + overlayLeft }'))
})

test('clipboard images come from items or files once, and text is left alone', () => {
  const png = { name: 'image.png', type: 'image/png', size: 120, lastModified: 7 }
  const gif = { name: 'clip.gif', type: 'image/gif', size: 30, lastModified: 8 }
  const fromBoth = {
    items: [
      { kind: 'string', type: 'text/plain', getAsFile: () => null },
      { kind: 'file', type: 'image/png', getAsFile: () => png },
      { kind: 'file', type: 'application/pdf', getAsFile: () => ({ name: 'a.pdf', type: 'application/pdf', size: 1 }) },
      { kind: 'file', type: 'image/gif', getAsFile: () => gif },
    ],
    files: [png, { ...png }, { name: 'b.pdf', type: 'application/pdf', size: 2 }],
  }
  const bothFiles = clipboardImageFiles(fromBoth)
  assert.equal(bothFiles.length, 2, 'duplicate item/files views of one picture count once')
  assert.equal(bothFiles[0], png)
  assert.equal(bothFiles[1], gif)
  assert.equal(clipboardImageFiles({ items: [{ kind: 'string', type: 'text/html' }], files: [] }).length, 0)
  assert.equal(clipboardImageFiles({ files: [{ name: 'note.txt', type: 'text/plain', size: 3 }] }).length, 0)
  assert.equal(clipboardImageFiles(null).length, 0)
  const webp = { name: '', type: 'image/webp', size: 4, lastModified: 9 }
  const itemFiles = clipboardImageFiles({ items: [{ kind: 'file', type: 'image/webp', getAsFile: () => webp }] })
  assert.equal(itemFiles.length, 1, 'an item-only clipboard is enough')
  assert.equal(itemFiles[0], webp)
})

test('a pasted picture centres on the pointer, or the visible canvas, using createImage card sizes', () => {
  for (const [naturalW, naturalH] of [[1600, 900], [1000, 1000], [600, 1000], [300, 100], [1, 1], [20000, 1]]) {
    const desk = { notes: [] }
    const image = createImage(desk, { mime: 'image/png', naturalW, naturalH, x: 0, y: 0 })
    const frame = imageFrameSize(naturalW, naturalH)
    assert.equal(frame.w, image.w, `${naturalW}×${naturalH} width`)
    assert.equal(frame.h, image.h, `${naturalW}×${naturalH} height`)
  }
  const view = { offsetX: 48, offsetY: 30, scale: 0.5, box: { w: 1000, h: 700 }, availW: 600, bottomInset: 120 }
  const underPointer = scenePointFromStage(view, 250, 180)
  assert.equal(underPointer.x, 404)
  assert.equal(underPointer.y, 300)
  const pastedAt = pasteSceneAnchor(view, { x: 250, y: 180 })
  assert.equal(pastedAt.x, 404)
  assert.equal(pastedAt.y, 300)
  const centred = pasteSceneAnchor(view, { x: Number.NaN, y: 0 })
  assert.equal(centred.x, (300 - 48) / 0.5)
  assert.equal(centred.y, (((VIEW_TOP + (700 - 120)) / 2) - 30) / 0.5,
    'without a pointer the anchor is the middle of the visible canvas, clear of the dock')
  const placed = createImage({ notes: [] }, { mime: 'image/png', naturalW: 800, naturalH: 600, x: 381.6, y: 222.2 })
  assert.equal(placed.x, 382)
  assert.equal(placed.y, 222)
})

test('the desk pastes clipboard images by shortcut or right-click without stealing text paste', () => {
  assert.ok(source.includes("window.addEventListener('paste', onPaste, true)"))
  assert.ok(source.includes('clipboardImageFiles(event.clipboardData)'))
  assert.match(source, /const onPaste = \(event\) => \{[\s\S]{0,900}target\.closest\('input, textarea, select, \[contenteditable=/)
  assert.ok(source.includes("className: 'omd-ui omd-playmenu omd-deskmenu'"))
  assert.ok(source.includes('onContextMenu: openDeskMenu'))
  assert.ok(source.includes('onPointerMoveCapture: rememberCanvasPoint'))
  assert.ok(source.includes('payload.x = Math.round(anchor.x - size.w / 2 + index * 24)'))
  assert.ok(source.includes("typeof clipboard.read !== 'function'"))
  assert.ok(source.includes('deskPasteScope === root'))
  assert.ok(source.includes('setDeskMenu(null)'))
  assert.ok(source.includes("'image.pastedName'"))
  assert.ok(source.includes("'deskMenu.pasteImage'"))
  assert.ok(source.includes("'image.pasteDenied'"))
})
