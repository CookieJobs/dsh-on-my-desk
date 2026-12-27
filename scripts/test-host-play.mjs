// Host play-pack test: mounts index.js with a mock DSH context in a temp DSH_HOME,
// and uses a real temporary workspace directory for /files, /file/add and /file/reveal
// validation. /file/reveal's success path is never invoked (no Finder/editor is opened).
// Run with: node scripts/test-host-play.mjs
import {
  mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, symlinkSync, utimesSync, unlinkSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import assert from 'node:assert/strict'
import { apply as mount } from '../index.js'
import {
  seedState, deskById, ensureDesk, normalizeState, noteById, noteRole, objectKind, isCanvasNote, isFoldedNote,
  visibleNotes, liveIsDue, zoneMembers, createScratch, createLive,
} from '../lib/store.js'

// ---------------------------------------------------------------- temp dirs + workspace files
const dshHome = mkdtempSync(join(tmpdir(), 'omd-host-play-home-'))
process.env.DSH_HOME = dshHome
const dataDir = join(dshHome, 'on-my-desk')
mkdirSync(dataDir, { recursive: true })

const workspaceRoot = mkdtempSync(join(tmpdir(), 'omd-host-play-ws-'))
const outsideRoot = mkdtempSync(join(tmpdir(), 'omd-host-play-outside-'))

const readmeBody = '# 新玩法试验\n\n' + '这是一段用来验证预览截断的说明文字。'.repeat(60)
mkdirSync(join(workspaceRoot, 'src'), { recursive: true })
mkdirSync(join(workspaceRoot, 'docs'), { recursive: true })
mkdirSync(join(workspaceRoot, 'node_modules', 'pkg'), { recursive: true })
mkdirSync(join(workspaceRoot, '.git'), { recursive: true })
mkdirSync(join(workspaceRoot, 'browser-screenshots'), { recursive: true })
mkdirSync(join(workspaceRoot, 'a', 'b', 'c', 'd', 'e'), { recursive: true })
writeFileSync(join(workspaceRoot, 'README.md'), readmeBody)
writeFileSync(join(workspaceRoot, 'src', 'app.js'), 'export const answer = 42\n')
writeFileSync(join(workspaceRoot, 'docs', 'plan.txt'), '先写契约，再做实现。\n')
writeFileSync(join(workspaceRoot, 'image.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))
writeFileSync(join(workspaceRoot, 'notes.bin'), Buffer.from([1, 2, 3, 0, 4]))
writeFileSync(join(workspaceRoot, 'node_modules', 'pkg', 'index.js'), 'ignored')
writeFileSync(join(workspaceRoot, '.git', 'config'), 'ignored')
writeFileSync(join(workspaceRoot, 'browser-screenshots', 'shot.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47]))
writeFileSync(join(workspaceRoot, '.hidden.md'), 'hidden')
writeFileSync(join(workspaceRoot, 'a', 'b', 'c', 'd', 'ok.txt'), 'depth4')
writeFileSync(join(workspaceRoot, 'a', 'b', 'c', 'd', 'e', 'too-deep.txt'), 'depth5')
writeFileSync(join(workspaceRoot, 'huge.txt'), Buffer.alloc(5 * 1024 * 1024 + 1, 0x61))
writeFileSync(join(outsideRoot, 'secret.md'), '# 不该被读到\n\n秘密内容')
symlinkSync(join(outsideRoot, 'secret.md'), join(workspaceRoot, 'outside-link.md'))
symlinkSync(outsideRoot, join(workspaceRoot, 'link-dir'))
{
  const nowSec = Math.floor(Date.now() / 1000)
  const stamp = (rel, deltaSeconds) => {
    const when = nowSec - deltaSeconds
    utimesSync(join(workspaceRoot, rel), when, when)
  }
  stamp('README.md', 0)
  stamp('docs/plan.txt', 60)
  stamp('src/app.js', 120)
  stamp('image.png', 180)
  stamp('a/b/c/d/ok.txt', 240)
}

// ---------------------------------------------------------------- initial state
const initial = seedState()
ensureDesk(initial, 'ws-play')
ensureDesk(initial, 'ws-empty')
// A scratch paper left behind before a restart must be cleared when the Host starts.
const seededScratch = createScratch(deskById(initial, 'ws-play'), { body: '临时草稿\n\n启动时应该被清掉' })
assert.equal(seededScratch.scratch, true)
// A live sheet whose last update predates its latest scheduled moment is due for the auto timer.
const seededLive = createLive(deskById(initial, 'ws-play'), {
  title: '启动就到期', prompt: '看桌上进度', body: '启动就到期\n\n旧内容', cadence: 'daily', time: '09:00', sessionId: 's-play',
}, 'agent')
seededLive.live.updatedAt = '2020-01-01T00:00:00.000Z'
seededLive.updatedAt = '2020-01-01T00:00:00.000Z'
writeFileSync(join(dataDir, 'state.json'), JSON.stringify(initial))

// ---------------------------------------------------------------- mock DSH services
let registry = null, promptSection = null, route = null
const prompts = []
let failNextPrompt = false
let promptGate = null
let createdSequence = 0
// DSH 0.4 Workspaces expose no `path`; readers resolve the main directory of
// the environment named by `defaultEnvironmentId`.
const workspaceEnvironments = new Map([
  ['env-play', workspaceRoot],
  ['env-empty', join(workspaceRoot, 'no-such-dir')],
])
const workspaces = new Map([
  ['ws-play', { id: 'ws-play', title: '新玩法桌', defaultEnvironmentId: 'env-play', sessionIds: ['s-play', 's-play-2', 's-archived'] }],
  ['ws-empty', { id: 'ws-empty', title: '空工作区', defaultEnvironmentId: 'env-empty', sessionIds: ['s-empty'] }],
])
const workspaceRegistry = {
  archivedSessionIds: [],
  environments: {
    mainDirectory(id) {
      if (!workspaceEnvironments.has(id)) throw new Error(`unknown environment ${id}`)
      return workspaceEnvironments.get(id)
    },
  },
  list() { return [...workspaces.values()] },
  get(id) { return workspaces.get(id) },
}
const controller = {
  async create(request) {
    assert.equal(request.workspaceId !== undefined, true, 'new desk conversations ask DSH by WorkspaceId')
    const workspace = workspaces.get(request.workspaceId)
    if (!workspace) throw new Error('missing workspace')
    createdSequence += 1
    const sessionId = `s-new-${createdSequence}`
    workspace.sessionIds.unshift(sessionId)
    return { sessionId }
  },
  async cancel() { return { accepted: true } },
  async prompt(request) {
    if (failNextPrompt) { failNextPrompt = false; throw new Error('mock prompt rejected') }
    if (promptGate) {
      promptGate.entered = true
      await promptGate.promise
    }
    prompts.push(request)
    return { accepted: true }
  },
}
const stateOfService = (key) => (key === 'sessionController' ? controller
  : key === 'workspaceRegistry' ? workspaceRegistry : undefined)
const ctx = {
  get: stateOfService,
  effect(fn) { fn(); return () => {} },
  tools: { include(reg) { registry = reg } },
  inject(names, cb) {
    const scoped = (value) => ({ effect(fn) { fn(); return () => {} }, ...value })
    if (names.includes('webServer')) cb(scoped({ webServer: { register(spec) { route = spec; return () => {} } } }))
    if (names.includes('systemPrompt')) cb(scoped({ systemPrompt: { section(spec) { promptSection = spec; return () => {} } } }))
  },
}
// Capture the 60s auto-refresh timer callback so its due logic can be exercised
// without waiting a minute; assert it is unref'd so it never holds the process open.
let capturedLiveTick = null
let timerUnrefCalled = false
const realSetInterval = globalThis.setInterval
globalThis.setInterval = (fn, ms, ...rest) => {
  if (ms === 60_000 && capturedLiveTick === null) {
    capturedLiveTick = fn
    return { unref() { timerUnrefCalled = true } }
  }
  return realSetInterval(fn, ms, ...rest)
}
mount(ctx)
globalThis.setInterval = realSetInterval
assert.ok(registry, 'tool registry captured')
assert.ok(route && route.path === '/on-my-desk/api', 'HTTP route captured')
assert.ok(promptSection && typeof promptSection.text === 'function', 'prompt section captured')
assert.equal(typeof capturedLiveTick, 'function', 'the Host registers a 60s live-refresh timer')
assert.equal(timerUnrefCalled, true, 'the live-refresh timer is unref’d')

// ---------------------------------------------------------------- helpers
const scope = { session: { id: 's-play' } }
const defs = registry.getAll(scope)
const tool = (name) => defs.find((def) => def.name === name)
const exec = { agent: { session: { id: 's-play' } } }
const exec2 = { agent: { session: { id: 's-play-2' } } }
const execEmpty = { agent: { session: { id: 's-empty' } } }
const readState = () => normalizeState(JSON.parse(readFileSync(join(dataDir, 'state.json'), 'utf8')))
const deskOf = (state) => deskById(state, 'ws-play')
const noteIn = (state, id) => noteById(deskOf(state), id)
const idFrom = (text) => {
  const match = String(text).match(/\[(n-[a-f0-9]+)\]/)
  assert.ok(match, `expected a note id in tool output: ${text}`)
  return match[1]
}
const promptFor = (sessionId) => promptSection.text({ agent: { session: { id: sessionId } } })
const waitFor = async (check, label, ms = 2000) => {
  const start = Date.now()
  while (Date.now() - start < ms) {
    const value = check()
    if (value) return value
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  throw new Error(`timed out waiting for ${label}`)
}
assert.equal(readState().desks['ws-play'].notes.some((note) => note.id === seededScratch.id), false, 'scratch papers are purged on Host startup')
assert.equal(deskOf(readState()).notes.some((note) => note.scratch === true), false)
async function call(method, routePath, body, peer = {}) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))])
  req.method = method
  req.url = '/on-my-desk/api/' + routePath
  const res = {
    status: 0, headers: {}, chunks: [],
    writeHead(status, headers) { this.status = status; this.headers = headers || {} },
    end(value) { if (value !== undefined) this.chunks.push(Buffer.isBuffer(value) ? value : Buffer.from(String(value))) },
  }
  await route.handler(req, res, peer)
  const raw = Buffer.concat(res.chunks)
  let json = null
  try { json = JSON.parse(raw.toString('utf8')) } catch {}
  return { status: res.status, headers: res.headers, raw, json }
}

// ================================================================ 0. tool registration
assert.equal(defs.length, 27, 'the Host exposes 27 desk tools')
const NEW_TOOLS = [
  'desk_create_receipt', 'desk_create_live', 'desk_update_live', 'desk_create_compare',
  'desk_place_file', 'desk_arrange', 'desk_point',
]
for (const name of NEW_TOOLS) assert.ok(tool(name), `${name} is registered`)
assert.equal(registry.getAll({ session: { id: 'outsider' } }).length, 0)
assert.equal(registry.getAll({ session: { id: 's-empty' } }).length, 27)
assert.equal(new Set(defs.map((def) => def.name)).size, 27, 'tool names are unique')

// ================================================================ 0b. auto-refresh timer callback
// The captured timer tick refreshes a due live sheet (auto:true), stamps lastAutoAt and writes pendingAt.
{
  const beforeTick = prompts.length
  await capturedLiveTick()
  assert.equal(prompts.length, beforeTick + 1, 'the due live sheet triggers one automatic refresh prompt')
  const autoPrompt = prompts.at(-1)
  assert.equal(autoPrompt.sessionId, 's-play')
  assert.equal(autoPrompt.mode, 'queue')
  assert.ok(autoPrompt.content[0].text.startsWith(`【活页】请刷新桌上的活页 [${seededLive.id}]《启动就到期》。\n刷新要求：看桌上进度\n`), autoPrompt.content[0].text)
  let timerState = await waitFor(() => {
    const state = readState()
    return noteIn(state, seededLive.id).live.lastAutoAt ? state : null
  }, 'auto refresh to stamp lastAutoAt')
  let timerLive = noteIn(timerState, seededLive.id)
  assert.ok(timerLive.live.pendingAt, 'auto refresh sets pendingAt')
  assert.ok(Number.isFinite(Date.parse(timerLive.live.lastAutoAt)), 'auto refresh stamps lastAutoAt')
  const firstAutoStamp = timerLive.live.lastAutoAt
  // A second tick within 30 minutes is skipped even though the sheet is still due and pending.
  await capturedLiveTick()
  await new Promise((resolve) => setTimeout(resolve, 30))
  assert.equal(prompts.length, beforeTick + 1, 'auto refresh is not repeated within the 30 minute cooldown')
  timerState = readState()
  timerLive = noteIn(timerState, seededLive.id)
  assert.equal(timerLive.live.lastAutoAt, firstAutoStamp)
  // The Agent writes back (through the op the tool uses), which clears pendingAt.
  const settled = await call('POST', 'op', { type: 'update-live', workspaceId: 'ws-play', noteId: seededLive.id, body: '启动就到期\n\n已刷新' })
  assert.equal(settled.status, 200, JSON.stringify(settled.json))
  timerState = readState()
  timerLive = noteIn(timerState, seededLive.id)
  assert.equal(timerLive.live.pendingAt, undefined)
  assert.equal(timerLive.body, '启动就到期\n\n已刷新')
}

// ================================================================ 1. receipts: tool creation + /receipt/respond
const receiptOut = await tool('desk_create_receipt').execute({
  kind: 'decision', title: '周五发不发公告？', prompt: '周五上午十点发公告，还是下周一再发？', options: ['周五上午发', '下周一再发'],
}, exec)
assert.match(receiptOut, /拍板卡/)
assert.match(receiptOut, /等用户拍板/)
assert.match(receiptOut, /不要再催/)
const r1Id = idFrom(receiptOut)
let st = readState()
let r1 = noteIn(st, r1Id)
assert.equal(objectKind(r1), 'note')
assert.equal(noteRole(r1), 'receipt')
assert.equal(r1.receipt.kind, 'decision')
assert.equal(r1.receipt.status, 'open')
assert.equal(r1.receipt.sessionId, 's-play')
assert.equal(r1.by, 'agent')
assert.match(r1.receipt.prompt, /周五上午十点/)
assert.deepEqual(r1.receipt.options.map((option) => option.id), ['a', 'b'])
assert.deepEqual(r1.receipt.options.map((option) => option.label), ['周五上午发', '下周一再发'])
assert.equal(isFoldedNote(r1), false, 'a receipt is never folded')
let stateRes = await call('GET', 'state')
assert.equal(stateRes.status, 200)
assert.equal(stateRes.json.state.activity.highlight, undefined, 'plain create activity carries no highlight')
assert.match(stateRes.json.state.activity.text, /放了一张拍板卡/)

// decision → choose: state is recorded and the reply goes back to the creating session.
let before = prompts.length
const chosen = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r1Id, action: 'choose', choiceId: 'a' })
assert.equal(chosen.status, 200, JSON.stringify(chosen.json))
assert.equal(chosen.json.ok, true)
assert.equal(chosen.json.sent, true)
assert.equal(chosen.json.message, '已回复原会话')
assert.equal(chosen.json.state.desks['ws-play'].notes.find((note) => note.id === r1Id).receipt.status, 'chosen')
st = readState()
r1 = noteIn(st, r1Id)
assert.equal(r1.receipt.status, 'chosen')
assert.equal(r1.receipt.choiceId, 'a')
assert.ok(r1.receipt.decidedAt)
assert.equal(prompts.length, before + 1)
let sentPrompt = prompts.at(-1)
assert.equal(sentPrompt.sessionId, 's-play')
assert.equal(sentPrompt.mode, 'queue')
assert.equal(sentPrompt.content[0].type, 'text')
assert.match(sentPrompt.content[0].text, /【拍板 · 《周五发不发公告？》】/)
assert.match(sentPrompt.content[0].text, /我选了：「周五上午发」/)
assert.match(sentPrompt.content[0].text, /请按这个继续/)

// duplicate / mismatched response after the decision was made → 400, no new prompt, state kept.
before = prompts.length
const duplicate = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r1Id, action: 'choose', choiceId: 'b' })
assert.equal(duplicate.status, 400)
assert.match(duplicate.json.error, /已经拍过板/)
const wrongAction = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r1Id, action: 'accept' })
assert.equal(wrongAction.status, 400)
assert.equal(prompts.length, before)
assert.equal(noteIn(readState(), r1Id).receipt.status, 'chosen')
assert.equal(noteIn(readState(), r1Id).receipt.choiceId, 'a')

// decision → custom ("都不行"): response text is kept and sent, no choice id.
const customOut = await tool('desk_create_receipt').execute({
  kind: 'decision', title: '公告口吻', prompt: '用哪种口吻？', options: ['正式', '轻松'],
}, exec)
const r2Id = idFrom(customOut)
before = prompts.length
const customRes = await call('POST', 'receipt/respond', {
  workspaceId: 'ws-play', noteId: r2Id, action: 'custom', text: '两种都不像我们，写成内部通知的口吻',
})
assert.equal(customRes.status, 200, JSON.stringify(customRes.json))
assert.equal(customRes.json.sent, true)
st = readState()
let r2 = noteIn(st, r2Id)
assert.equal(r2.receipt.status, 'chosen')
assert.equal(r2.receipt.choiceId, undefined)
assert.equal(r2.receipt.response, '两种都不像我们，写成内部通知的口吻')
assert.equal(prompts.length, before + 1)
assert.match(prompts.at(-1).content[0].text, /【拍板 · 《公告口吻》】/)
assert.match(prompts.at(-1).content[0].text, /都不行：两种都不像我们，写成内部通知的口吻。请按这个继续。/)
assert.equal(prompts.at(-1).sessionId, 's-play')

// invalid choice id on an open card → 400 and still open.
const r6Out = await tool('desk_create_receipt').execute({
  kind: 'decision', title: '待定的方案', prompt: '选一个方向', options: ['方案一', '方案二'],
}, exec)
const r6Id = idFrom(r6Out)
before = prompts.length
const badChoice = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r6Id, action: 'choose', choiceId: 'z' })
assert.equal(badChoice.status, 400)
assert.match(badChoice.json.error, /找不到这个选项/)
assert.equal(noteIn(readState(), r6Id).receipt.status, 'open')
assert.equal(prompts.length, before)
const notReceipt = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r2Id, action: 'choose', choiceId: 'a' })
assert.equal(notReceipt.status, 400)
assert.match(notReceipt.json.error, /已经拍过板/)
const missingReceipt = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: 'n-deadbeef', action: 'choose', choiceId: 'a' })
assert.equal(missingReceipt.status, 400)
assert.match(missingReceipt.json.error, /找不到这张回执/)
const ghostWorkspaceReceipt = await call('POST', 'receipt/respond', { workspaceId: 'ws-ghost', noteId: r6Id, action: 'choose', choiceId: 'a' })
assert.equal(ghostWorkspaceReceipt.status, 400)
assert.match(ghostWorkspaceReceipt.json.error, /工作区不存在/)

// acceptance: wrong action rejected; accept sends "我收下了"; rework sends feedback; rework can later be accepted.
const acceptOut = await tool('desk_create_receipt').execute({
  kind: 'acceptance', title: '发布公告定稿', prompt: '请验收这版公告',
}, exec)
assert.match(acceptOut, /签收条/)
assert.match(acceptOut, /请等用户签收/)
const r4Id = idFrom(acceptOut)
st = readState()
let r4 = noteIn(st, r4Id)
assert.equal(r4.receipt.kind, 'acceptance')
assert.equal(r4.receipt.status, 'open')
assert.equal(r4.receipt.options, undefined)
before = prompts.length
const acceptWrong = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r4Id, action: 'choose', choiceId: 'a' })
assert.equal(acceptWrong.status, 400)
assert.match(acceptWrong.json.error, /签收条只能收下或再改改/)
assert.equal(noteIn(readState(), r4Id).receipt.status, 'open')
assert.equal(prompts.length, before)
const accepted = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r4Id, action: 'accept' })
assert.equal(accepted.status, 200, JSON.stringify(accepted.json))
assert.equal(accepted.json.sent, true)
st = readState()
r4 = noteIn(st, r4Id)
assert.equal(r4.receipt.status, 'accepted')
assert.equal(prompts.length, before + 1)
assert.match(prompts.at(-1).content[0].text, /【验收 · 《发布公告定稿》】我收下了。/)
assert.equal(prompts.at(-1).sessionId, 's-play')

const reworkOut = await tool('desk_create_receipt').execute({
  kind: 'acceptance', title: '发布公告定稿（二改）', prompt: '请验收这版公告',
}, exec)
const r5Id = idFrom(reworkOut)
before = prompts.length
const rework = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r5Id, action: 'rework', text: '把发布时间也写进去' })
assert.equal(rework.status, 200, JSON.stringify(rework.json))
assert.equal(rework.json.sent, true)
st = readState()
let r5 = noteIn(st, r5Id)
assert.equal(r5.receipt.status, 'rework')
assert.equal(r5.receipt.response, '把发布时间也写进去')
assert.equal(prompts.length, before + 1)
assert.match(prompts.at(-1).content[0].text, /【验收 · 《发布公告定稿（二改）》】再改改：把发布时间也写进去/)
const acceptAgain = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r5Id, action: 'accept' })
assert.equal(acceptAgain.status, 200, JSON.stringify(acceptAgain.json))
assert.equal(acceptAgain.json.sent, true)
st = readState()
r5 = noteIn(st, r5Id)
assert.equal(r5.receipt.status, 'accepted')
assert.equal(r5.receipt.response, undefined)
assert.match(prompts.at(-1).content[0].text, /【验收 · 《发布公告定稿（二改）》】我收下了。/)
const reworkWithoutText = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r6Id, action: 'rework', text: '' })
assert.equal(reworkWithoutText.status, 400, 'decision cards do not accept rework')

// no origin session: state is recorded on the desk, nothing is sent.
const noSessionRes = await call('POST', 'op', {
  type: 'create-receipt', workspaceId: 'ws-play', kind: 'decision', title: '没有来源的回执', prompt: '选哪个？', options: ['甲', '乙'],
})
assert.equal(noSessionRes.status, 200, JSON.stringify(noSessionRes.json))
const r3Id = noSessionRes.json.state.desks['ws-play'].notes.at(-1).id
assert.equal(noteIn(readState(), r3Id).receipt.sessionId, undefined)
before = prompts.length
const noSession = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: r3Id, action: 'choose', choiceId: 'b' })
assert.equal(noSession.status, 200, JSON.stringify(noSession.json))
assert.equal(noSession.json.ok, true)
assert.equal(noSession.json.sent, false)
assert.match(noSession.json.message, /已记在桌上/)
assert.equal(prompts.length, before, 'no session means no prompt')
st = readState()
assert.equal(noteIn(st, r3Id).receipt.status, 'chosen')
assert.equal(noteIn(st, r3Id).receipt.choiceId, 'b')

// session no longer part of this workspace: state is kept, sent:false with a friendly reason.
const goneRes = await call('POST', 'op', {
  type: 'create-receipt', workspaceId: 'ws-play', by: 'agent', sessionId: 's-gone', kind: 'decision',
  title: '会话已离开的回执', prompt: '选哪个？', options: ['A', 'B'],
})
assert.equal(goneRes.status, 200, JSON.stringify(goneRes.json))
const goneId = goneRes.json.state.desks['ws-play'].notes.at(-1).id
before = prompts.length
const goneSent = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: goneId, action: 'choose', choiceId: 'a' })
assert.equal(goneSent.status, 200, JSON.stringify(goneSent.json))
assert.equal(goneSent.json.sent, false)
assert.match(goneSent.json.message, /已记在桌上/)
assert.match(goneSent.json.message, /不在这个工作区/)
assert.equal(prompts.length, before)
assert.equal(noteIn(readState(), goneId).receipt.status, 'chosen')

// archived session: state is kept, sent:false, no prompt.
const archivedRes = await call('POST', 'op', {
  type: 'create-receipt', workspaceId: 'ws-play', by: 'agent', sessionId: 's-archived', kind: 'decision',
  title: '归档会话的回执', prompt: '选哪个？', options: ['A', 'B'],
})
assert.equal(archivedRes.status, 200, JSON.stringify(archivedRes.json))
const archivedId = archivedRes.json.state.desks['ws-play'].notes.at(-1).id
workspaceRegistry.archivedSessionIds = ['s-archived']
before = prompts.length
const archivedSent = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: archivedId, action: 'choose', choiceId: 'a' })
workspaceRegistry.archivedSessionIds = []
assert.equal(archivedSent.status, 200, JSON.stringify(archivedSent.json))
assert.equal(archivedSent.json.sent, false)
assert.match(archivedSent.json.message, /已记在桌上/)
assert.match(archivedSent.json.message, /归档/)
assert.equal(prompts.length, before)
assert.equal(noteIn(readState(), archivedId).receipt.status, 'chosen')

// prompt failure: the recorded decision is not lost; the route still returns 200 with sent:false.
const failOut = await tool('desk_create_receipt').execute({
  kind: 'decision', title: '发不出去的回执', prompt: '选一个', options: ['好', '不好'],
}, exec)
const failId = idFrom(failOut)
before = prompts.length
failNextPrompt = true
const failedSend = await call('POST', 'receipt/respond', { workspaceId: 'ws-play', noteId: failId, action: 'choose', choiceId: 'a' })
assert.equal(failedSend.status, 200, JSON.stringify(failedSend.json))
assert.equal(failedSend.json.ok, true)
assert.equal(failedSend.json.sent, false)
assert.match(failedSend.json.message, /已记在桌上/)
assert.match(failedSend.json.message, /没能回复原会话/)
assert.match(failedSend.json.message, /mock prompt rejected/)
assert.equal(prompts.length, before)
st = readState()
assert.equal(noteIn(st, failId).receipt.status, 'chosen', 'state stays recorded when the prompt fails')
assert.equal(failNextPrompt, false)

// ================================================================ 2. /files, /file/add, /file/reveal
const listed = await call('GET', 'files?workspaceId=ws-play')
assert.equal(listed.status, 200, JSON.stringify(listed.json))
assert.equal(listed.json.ok, true)
const listedPaths = listed.json.files.map((file) => file.path)
assert.deepEqual(listedPaths, ['README.md', 'docs/plan.txt', 'src/app.js', 'image.png', 'a/b/c/d/ok.txt'],
  'whitelist-only, depth ≤ 4, skips hidden/vendor dirs, symlinks and files over 5MB; newest first')
const readmeEntry = listed.json.files.find((file) => file.path === 'README.md')
assert.deepEqual(Object.keys(readmeEntry).sort(), ['ext', 'mtime', 'name', 'path', 'size'])
assert.equal(readmeEntry.name, 'README.md')
assert.equal(readmeEntry.ext, 'md')
assert.equal(readmeEntry.size, Buffer.byteLength(readmeBody))
assert.ok(Number.isFinite(Date.parse(readmeEntry.mtime)))
for (const excluded of ['.hidden.md', 'node_modules/pkg/index.js', '.git/config', 'browser-screenshots/shot.png', 'notes.bin', 'huge.txt', 'a/b/c/d/e/too-deep.txt', 'outside-link.md', 'link-dir/secret.md']) {
  assert.equal(listedPaths.includes(excluded), false, `${excluded} must not be listed`)
}
assert.equal((await call('GET', 'files?workspaceId=ws-ghost')).status, 400)
assert.equal((await call('GET', 'files')).status, 400)
const emptyFiles = await call('GET', 'files?workspaceId=ws-empty')
assert.equal(emptyFiles.status, 400, 'a workspace whose directory is missing gives a friendly 400')
assert.match(emptyFiles.json.error, /找不到这个工作区/)

// A file larger than 2MB is still allowed to sit on the desk, but no preview is read for it.
writeFileSync(join(workspaceRoot, 'big-text.txt'), 'a'.repeat(2 * 1024 * 1024 + 32))
const bigAdd = await call('POST', 'file/add', { workspaceId: 'ws-play', path: 'big-text.txt' })
assert.equal(bigAdd.status, 200, JSON.stringify(bigAdd.json))
const bigCard = noteIn(readState(), bigAdd.json.objectId)
assert.equal(bigCard.size, 2 * 1024 * 1024 + 32)
assert.equal(bigCard.preview, '', 'files over 2MB are accepted but get no preview')

// /file/add: text preview is truncated to 800 chars, binary preview is empty.
const addedReadme = await call('POST', 'file/add', { workspaceId: 'ws-play', path: 'README.md' })
assert.equal(addedReadme.status, 200, JSON.stringify(addedReadme.json))
const readmeId = addedReadme.json.objectId
st = readState()
let readmeCard = noteIn(st, readmeId)
assert.equal(objectKind(readmeCard), 'file')
assert.equal(readmeCard.path, 'README.md')
assert.equal(readmeCard.name, 'README.md')
assert.equal(readmeCard.ext, 'md')
assert.equal(readmeCard.size, Buffer.byteLength(readmeBody))
assert.equal(readmeCard.preview, readmeBody.slice(0, 800))
assert.equal(readmeCard.preview.length, 800)
assert.equal(readmeCard.by, 'user')
assert.ok(readmeCard.w >= 240 && readmeCard.w <= 460)
assert.ok(readmeCard.h >= 100 && readmeCard.h <= 260)
assert.ok(Number.isFinite(Date.parse(readmeCard.mtime)))

const addedNested = await call('POST', 'file/add', { workspaceId: 'ws-play', path: 'src/app.js' })
assert.equal(addedNested.status, 200, JSON.stringify(addedNested.json))
const appFile = noteIn(readState(), addedNested.json.objectId)
assert.equal(appFile.path, 'src/app.js')
assert.equal(appFile.name, 'app.js')
assert.equal(appFile.ext, 'js')
assert.equal(appFile.preview, 'export const answer = 42\n')

const addedBinary = await call('POST', 'file/add', { workspaceId: 'ws-play', path: 'image.png' })
assert.equal(addedBinary.status, 200, JSON.stringify(addedBinary.json))
const imageFile = noteIn(readState(), addedBinary.json.objectId)
assert.equal(imageFile.ext, 'png')
assert.equal(imageFile.preview, '', 'binary extensions get no text preview')

const addedDeep = await call('POST', 'file/add', { workspaceId: 'ws-play', path: 'a/b/c/d/ok.txt' })
assert.equal(addedDeep.status, 200, JSON.stringify(addedDeep.json))
assert.equal(noteIn(readState(), addedDeep.json.objectId).preview, 'depth4')

const fileCountBeforeBad = deskOf(readState()).notes.filter((note) => objectKind(note) === 'file').length
const badAdds = [
  ['../secret.md', /工作区以外/],
  ['docs/../../secret.md', /工作区以外/],
  [join(outsideRoot, 'secret.md'), /绝对路径/],
  ['/etc/passwd', /绝对路径/],
  ['outside-link.md', /链接|工作区以外/],
  ['link-dir/secret.md', /链接|工作区以外/],
  ['src', /不能放文件夹/],
  ['missing.md', /不在工作区里|已经不在了/],
  ['', /文件路径/],
  ['   ', /文件路径/],
]
for (const [badPath, expected] of badAdds) {
  const res = await call('POST', 'file/add', { workspaceId: 'ws-play', path: badPath })
  assert.equal(res.status, 400, `${badPath} should be rejected: ${JSON.stringify(res.json)}`)
  assert.match(res.json.error, expected, `${badPath} error message`)
}
assert.equal(deskOf(readState()).notes.filter((note) => objectKind(note) === 'file').length, fileCountBeforeBad, 'rejected paths never add a file card')
assert.equal((await call('POST', 'file/add', { workspaceId: 'ws-ghost', path: 'README.md' })).status, 400)
assert.equal((await call('POST', 'file/add', { workspaceId: 'ws-empty', path: 'README.md' })).status, 400)

// /file/reveal: validation errors only in tests (never invokes `open`).
assert.equal((await call('POST', 'file/reveal', { workspaceId: 'ws-play', objectId: 'n-deadbeef' })).status, 400)
const revealNote = await call('POST', 'file/reveal', { workspaceId: 'ws-play', objectId: r1Id })
assert.equal(revealNote.status, 400)
assert.match(revealNote.json.error, /找不到这张文件卡/)
writeFileSync(join(workspaceRoot, 'temp-gone.txt'), '马上删掉')
const goneAdd = await call('POST', 'file/add', { workspaceId: 'ws-play', path: 'temp-gone.txt' })
assert.equal(goneAdd.status, 200, JSON.stringify(goneAdd.json))
unlinkSync(join(workspaceRoot, 'temp-gone.txt'))
const revealGone = await call('POST', 'file/reveal', { workspaceId: 'ws-play', objectId: goneAdd.json.objectId })
assert.equal(revealGone.status, 400, 'a missing backing file is rejected before calling open')
assert.match(revealGone.json.error, /打不开|不在工作区|已经不在了/)
assert.equal((await call('POST', 'file/reveal', { workspaceId: 'ws-ghost', objectId: readmeId })).status, 400)

// desk_read_note exposes file path + preview and highlights the card.
const readFile = await tool('desk_read_note').execute({ noteId: readmeId }, exec)
assert.match(readFile, /文件卡《README\.md》/)
assert.match(readFile, /工作区相对路径：README\.md/)
assert.match(readFile, /预览（前 800 字）/)
assert.ok(readFile.includes(readmeBody.slice(0, 120)))
assert.match(readFile, /不能改正文/)
stateRes = await call('GET', 'state')
assert.deepEqual(stateRes.json.state.activity.highlight.noteIds, [readmeId], 'desk_read_note highlights the paper it read')
assert.ok(Number.isFinite(Date.parse(stateRes.json.state.activity.highlight.at)))
assert.match(await tool('desk_describe').execute({ objectId: readmeId, summary: 'x' }, exec), /不是图片、链接或应用入口/)

// ================================================================ 3. /live/refresh + desk_create_live / desk_update_live
const liveOut = await tool('desk_create_live').execute({
  title: '今天先看这三件事',
  prompt: '看桌上进度和最近对话，列今天最要紧的三件事',
  body: '今天先看这三件事\n\n先核对发布清单。\n再看公告。\n最后回消息。',
  cadence: 'daily', time: '09:00', auto: true,
}, exec)
assert.match(liveOut, /活页/)
assert.match(liveOut, /每天 09:00/)
assert.match(liveOut, /desk_update_live/)
assert.match(liveOut, /不要另建新纸/)
const liveId = idFrom(liveOut)
st = readState()
let liveNote = noteIn(st, liveId)
assert.equal(noteRole(liveNote), 'live')
assert.equal(liveNote.live.prompt, '看桌上进度和最近对话，列今天最要紧的三件事')
assert.equal(liveNote.live.cadence, 'daily')
assert.equal(liveNote.live.time, '09:00')
assert.equal(liveNote.live.auto, true)
assert.equal(liveNote.live.sessionId, 's-play')
assert.equal(liveNote.live.pendingAt, undefined)
assert.ok(Number.isFinite(Date.parse(liveNote.live.updatedAt)))
assert.equal(isFoldedNote(liveNote), false, 'a live sheet is never folded')
const originalLiveBody = liveNote.body
const originalLiveUpdatedAt = liveNote.live.updatedAt
assert.equal(liveNote.body, '今天先看这三件事\n\n先核对发布清单。\n再看公告。\n最后回消息。')

let looked = await tool('desk_look').execute({}, exec)
assert.match(looked, /活页《今天先看这三件事》/)
assert.match(looked, /每天 09:00/)
assert.match(looked, /上次更新 \d{4}-\d{2}-\d{2} \d{2}:\d{2}/)

before = prompts.length
const manualRefresh = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: liveId })
assert.equal(manualRefresh.status, 200, JSON.stringify(manualRefresh.json))
assert.equal(manualRefresh.json.ok, true)
assert.equal(manualRefresh.json.sessionId, 's-play')
assert.ok(manualRefresh.json.state.desks['ws-play'].notes.find((note) => note.id === liveId).live.pendingAt, 'pendingAt is set while waiting for the Agent')
assert.equal(prompts.length, before + 1)
const livePrompt = prompts.at(-1)
assert.equal(livePrompt.sessionId, 's-play')
assert.equal(livePrompt.mode, 'queue')
const livePromptText = livePrompt.content[0].text
assert.ok(livePromptText.startsWith(`【活页】请刷新桌上的活页 [${liveId}]《今天先看这三件事》。\n刷新要求：看桌上进度和最近对话，列今天最要紧的三件事\n`), livePromptText)
assert.match(livePromptText, /desk_look \/ desk_read_note \/ read_image \/ web_fetch/)
assert.match(livePromptText, /desk_update_live\(noteId, body\)/)
assert.match(livePromptText, /不要另建新纸，第一行保留标题/)
assert.match(livePromptText, /写完后回用户一句/)
st = readState()
liveNote = noteIn(st, liveId)
assert.ok(liveNote.live.pendingAt)
assert.equal(liveNote.live.lastAutoAt, undefined, 'a manual refresh is not marked as an automatic attempt')
assert.equal(liveNote.live.sessionId, 's-play')

// desk_update_live writes a new version, keeps the old one in history, clears pendingAt.
const updatedLive = await tool('desk_update_live').execute({
  noteId: liveId, body: '今天先看这三件事\n\n新版：先发内部公告。\n再看回执。',
}, exec)
assert.match(updatedLive, /已更新活页/)
assert.match(updatedLive, /等待刷新已清除/)
st = readState()
liveNote = noteIn(st, liveId)
assert.equal(liveNote.body, '今天先看这三件事\n\n新版：先发内部公告。\n再看回执。')
assert.ok(liveNote.body.startsWith('今天先看这三件事'))
assert.equal(liveNote.live.pendingAt, undefined)
assert.equal(liveNote.live.history.length, 1)
assert.equal(liveNote.live.history[0].body, originalLiveBody)
assert.equal(liveNote.live.history[0].at, originalLiveUpdatedAt)
assert.ok(Date.parse(liveNote.live.updatedAt) >= Date.parse(originalLiveUpdatedAt))

// history keeps at most 5 old versions, newest last.
for (let version = 2; version <= 6; version += 1) {
  const out = await tool('desk_update_live').execute({ noteId: liveId, body: `今天先看这三件事\n\n第 ${version} 版内容` }, exec)
  assert.match(out, /已更新活页/)
}
st = readState()
liveNote = noteIn(st, liveId)
assert.equal(liveNote.live.history.length, 5)
assert.match(liveNote.live.history[0].body, /新版：先发内部公告。/)
assert.match(liveNote.live.history[1].body, /第 2 版内容/)
assert.match(liveNote.live.history.at(-1).body, /第 5 版内容/)
assert.match(liveNote.body, /第 6 版内容/)

// updateLive guards.
assert.match(await tool('desk_update_live').execute({ noteId: r1Id, body: 'x' }, exec), /不是活页/)
assert.match(await tool('desk_update_live').execute({ noteId: 'n-deadbeef', body: 'x' }, exec), /没有 id 为/)
assert.match(await tool('desk_update_live').execute({ noteId: liveId, body: '   ' }, exec), /不能为空/)
assert.match(await tool('desk_update_note').execute({ noteId: liveId, body: '偷改活页' }, exec), /desk_update_live/)
assert.equal(noteIn(readState(), liveId).body.includes('偷改活页'), false)

// /live/refresh errors.
assert.equal((await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: 'n-deadbeef' })).status, 400)
const refreshReceipt = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: r1Id })
assert.equal(refreshReceipt.status, 400)
assert.match(refreshReceipt.json.error, /找不到这张活页/)
assert.equal((await call('POST', 'live/refresh', { workspaceId: 'ws-ghost', noteId: liveId })).status, 400)

// A live sheet created without a session gets a fresh desk conversation on refresh; sessionId is written back.
const orphanLiveRes = await call('POST', 'op', {
  type: 'create-live', workspaceId: 'ws-play', title: '自动活页', prompt: '每周看看进展',
  cadence: 'weekly', weekday: 3, time: '08:30', body: '自动活页\n\n第一版',
})
assert.equal(orphanLiveRes.status, 200, JSON.stringify(orphanLiveRes.json))
const autoId = orphanLiveRes.json.state.desks['ws-play'].notes.at(-1).id
st = readState()
let autoNote = noteIn(st, autoId)
assert.equal(autoNote.live.cadence, 'weekly')
assert.equal(autoNote.live.weekday, 3)
assert.equal(autoNote.live.time, '08:30')
assert.equal(autoNote.live.auto, true)
assert.equal(autoNote.live.sessionId, undefined)
before = prompts.length
const sessionCountBefore = workspaces.get('ws-play').sessionIds.length
const freshRefresh = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: autoId })
assert.equal(freshRefresh.status, 200, JSON.stringify(freshRefresh.json))
assert.equal(freshRefresh.json.sessionId, 's-new-1')
assert.equal(workspaces.get('ws-play').sessionIds.length, sessionCountBefore + 1)
assert.ok(workspaces.get('ws-play').sessionIds.includes('s-new-1'))
assert.equal(prompts.length, before + 1)
assert.equal(prompts.at(-1).sessionId, 's-new-1')
st = readState()
autoNote = noteIn(st, autoId)
assert.equal(autoNote.live.sessionId, 's-new-1')
assert.ok(autoNote.live.pendingAt)
looked = await tool('desk_look').execute({}, exec)
assert.match(looked, /活页《自动活页》/)
assert.match(looked, /每周三 08:30/)

// An archived owning session is replaced by a fresh desk conversation, written back to the live sheet.
const archivedLiveRes = await call('POST', 'op', {
  type: 'create-live', workspaceId: 'ws-play', title: '归档活页', prompt: '整理一下', cadence: 'manual', sessionId: 's-archived', body: '归档活页\n\n第一版',
})
assert.equal(archivedLiveRes.status, 200, JSON.stringify(archivedLiveRes.json))
const archivedLiveId = archivedLiveRes.json.state.desks['ws-play'].notes.at(-1).id
workspaceRegistry.archivedSessionIds = ['s-archived']
before = prompts.length
const archivedLiveRefresh = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: archivedLiveId })
workspaceRegistry.archivedSessionIds = []
assert.equal(archivedLiveRefresh.status, 200, JSON.stringify(archivedLiveRefresh.json))
const archivedReplacement = archivedLiveRefresh.json.sessionId
assert.match(archivedReplacement, /^s-new-\d+$/, 'an archived owning session is replaced by a new desk conversation')
assert.notEqual(archivedReplacement, 's-archived')
assert.equal(prompts.length, before + 1)
assert.equal(prompts.at(-1).sessionId, archivedReplacement)
st = readState()
assert.equal(noteIn(st, archivedLiveId).live.sessionId, archivedReplacement, 'the replacement session is written back to the live sheet')
assert.ok(noteIn(st, archivedLiveId).live.pendingAt)
await tool('desk_update_live').execute({ noteId: archivedLiveId, body: '归档活页\n\n第二版' }, exec)

// Manual refresh failure clears pendingAt but keeps the session; auto failure additionally records lastAutoAt.
failNextPrompt = true
const failManual = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: autoId })
assert.equal(failManual.status, 400, JSON.stringify(failManual.json))
assert.match(failManual.json.error, /mock prompt rejected/)
st = readState()
autoNote = noteIn(st, autoId)
assert.equal(autoNote.live.pendingAt, undefined)
assert.equal(autoNote.live.lastAutoAt, undefined)
assert.equal(autoNote.live.sessionId, 's-new-1')
failNextPrompt = true
const failAuto = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: autoId, auto: true })
assert.equal(failAuto.status, 400, JSON.stringify(failAuto.json))
assert.match(failAuto.json.error, /mock prompt rejected/)
st = readState()
autoNote = noteIn(st, autoId)
assert.equal(autoNote.live.pendingAt, undefined)
assert.ok(Number.isFinite(Date.parse(autoNote.live.lastAutoAt)), 'auto failure still stamps lastAutoAt so it is not retried every minute')
const firstAutoAt = autoNote.live.lastAutoAt

// Auto success also stamps lastAutoAt and keeps pendingAt until the Agent writes back.
const autoRefresh = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: autoId, auto: true })
assert.equal(autoRefresh.status, 200, JSON.stringify(autoRefresh.json))
st = readState()
autoNote = noteIn(st, autoId)
assert.ok(autoNote.live.pendingAt)
assert.ok(Date.parse(autoNote.live.lastAutoAt) >= Date.parse(firstAutoAt))
await tool('desk_update_live').execute({ noteId: autoId, body: '自动活页\n\n第二版' }, exec)
st = readState()
autoNote = noteIn(st, autoId)
assert.equal(autoNote.live.pendingAt, undefined)
assert.equal(autoNote.live.sessionId, 's-new-1')

// Concurrent refresh of the same sheet: the second request is rejected while the first is in flight.
before = prompts.length
let releaseGate
promptGate = { entered: false, promise: new Promise((resolve) => { releaseGate = resolve }) }
const firstCall = call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: autoId })
await waitFor(() => promptGate && promptGate.entered, 'first live refresh to reach controller.prompt')
const secondCall = await call('POST', 'live/refresh', { workspaceId: 'ws-play', noteId: autoId })
assert.equal(secondCall.status, 400, JSON.stringify(secondCall.json))
assert.match(secondCall.json.error, /正在刷新/)
assert.equal(prompts.length, before, 'the deduped request never reaches prompt twice')
releaseGate()
const firstCallRes = await firstCall
promptGate = null
assert.equal(firstCallRes.status, 200, JSON.stringify(firstCallRes.json))
assert.equal(prompts.length, before + 1)
await tool('desk_update_live').execute({ noteId: autoId, body: '自动活页\n\n第三版' }, exec)

// liveIsDue sanity (the timer itself is unref'd and not waited on in tests).
const day = (y, m, d, hh = 0, mm = 0) => new Date(y, m - 1, d, hh, mm, 0, 0)
assert.equal(liveIsDue({ cadence: 'daily', auto: true, time: '09:00', updatedAt: day(2026, 1, 1, 10, 0).toISOString() }, day(2026, 1, 2, 10, 0)), true)
assert.equal(liveIsDue({ cadence: 'daily', auto: true, time: '09:00', updatedAt: day(2026, 1, 1, 10, 0).toISOString() }, day(2026, 1, 2, 8, 0)), false)
assert.equal(liveIsDue({ cadence: 'weekly', auto: true, time: '08:30', weekday: 3, updatedAt: day(2026, 1, 5, 10, 0).toISOString() }, day(2026, 1, 7, 9, 0)), true)
assert.equal(liveIsDue({ cadence: 'manual', updatedAt: day(2026, 1, 1).toISOString() }, day(2026, 1, 3)), false)
assert.equal(liveIsDue({ cadence: 'daily', auto: false, time: '09:00', updatedAt: day(2026, 1, 1).toISOString() }, day(2026, 1, 3)), false)

// ================================================================ 4. compare, place file, arrange, point
const compareOut = await tool('desk_create_compare').execute({
  title: '公告口吻对照', before: '各位同事，周五上午十点发布新版本。', after: '周五上午十点，新版本和大家见面。', beforeLabel: '旧版', afterLabel: '新版',
}, exec)
assert.match(compareOut, /对照纸/)
assert.match(compareOut, /旧版 \/ 新版/)
const compareId = idFrom(compareOut)
st = readState()
let compareNote = noteIn(st, compareId)
assert.equal(noteRole(compareNote), 'compare')
assert.equal(compareNote.by, 'agent')
assert.equal(compareNote.compare.mode, 'text')
assert.equal(compareNote.compare.before, '各位同事，周五上午十点发布新版本。')
assert.equal(compareNote.compare.after, '周五上午十点，新版本和大家见面。')
assert.equal(compareNote.compare.beforeLabel, '旧版')
assert.equal(compareNote.compare.afterLabel, '新版')
assert.ok(compareNote.body.startsWith('公告口吻对照\n\n改前\n各位同事'))
assert.ok(compareNote.body.includes('改后\n周五上午十点，新版本和大家见面。'))
assert.equal(isFoldedNote(compareNote), false)
assert.match(await tool('desk_create_compare').execute({ title: '空对照', before: '有内容', after: '   ' }, exec), /没有放成对照纸/)
assert.match(await tool('desk_update_note').execute({ noteId: compareId, body: '改对照' }, exec), /desk_create_compare/)
assert.match(await tool('desk_describe').execute({ objectId: compareId, summary: 'x' }, exec), /不需要 desk_describe/)

// desk_place_file (Agent side) shares the safe resolver with /file/add.
const placeOut = await tool('desk_place_file').execute({ path: 'docs/plan.txt' }, exec)
assert.match(placeOut, /文件卡/)
assert.match(placeOut, /docs\/plan\.txt/)
const placedId = idFrom(placeOut)
st = readState()
let placedCard = noteIn(st, placedId)
assert.equal(objectKind(placedCard), 'file')
assert.equal(placedCard.by, 'agent')
assert.equal(placedCard.path, 'docs/plan.txt')
assert.equal(placedCard.name, 'plan.txt')
assert.equal(placedCard.ext, 'txt')
assert.ok(placedCard.preview.startsWith('先写契约，再做实现。'))
const placeReadmeOut = await tool('desk_place_file').execute({ path: 'README.md' }, exec)
assert.match(placeReadmeOut, /README\.md/)
const placedReadmeId = idFrom(placeReadmeOut)
assert.equal(noteIn(readState(), placedReadmeId).preview.length, 800)
const placedCountBeforeBad = deskOf(readState()).notes.filter((note) => objectKind(note) === 'file').length
for (const [badPath, expected] of [['../secret.md', /工作区以外/], ['/etc/passwd', /绝对路径/], ['src', /不能放文件夹/], ['missing.md', /不在工作区里|已经不在了/], ['outside-link.md', /链接|工作区以外/]]) {
  const out = await tool('desk_place_file').execute({ path: badPath }, exec)
  assert.match(out, /没有放上文件卡/)
  assert.match(out, expected)
}
assert.equal(deskOf(readState()).notes.filter((note) => objectKind(note) === 'file').length, placedCountBeforeBad)
const readPlaced = await tool('desk_read_note').execute({ noteId: placedId }, exec)
assert.match(readPlaced, /工作区相对路径：docs\/plan\.txt/)
assert.match(readPlaced, /预览/)
assert.match(readPlaced, /先写契约/)
assert.match(readPlaced, /不能改正文/)
stateRes = await call('GET', 'state')
assert.deepEqual(stateRes.json.state.activity.highlight.noteIds, [placedId])

// --- arrange: create notes, build a zone away from every existing paper, place papers by zone title/id.
const noteOuts = []
for (const [title, note] of [['便签甲', '用于摆桌测试的第一张。'], ['便签乙', '用于摆桌测试的第二张。'], ['便签丙', '挪到桌区外面的一张。'], ['便签丁', '后来再排进桌区的一张。']]) {
  const out = await tool('desk_create_note').execute({ body: `${title}\n\n${note}` }, exec)
  noteOuts.push({ id: idFrom(out), title })
}
const [aNoteId, bNoteId, cNoteId, dNoteId] = noteOuts.map((item) => item.id)
st = readState()
const aBefore = noteIn(st, aNoteId)
const bBefore = noteIn(st, bNoteId)
const dBefore = noteIn(st, dNoteId)
const maxRight = Math.max(0, ...deskOf(st).notes.filter((note) => isCanvasNote(note)).map((note) => note.x + note.w))
// Park the test zone far to the right of the auto-placement area so no paper
// placed later by placeNote() can accidentally drift into it (membership is geometric).
const zoneX = Math.max(9000, Math.round(maxRight + 80))
const zoneY = 40
const cTargetX = zoneX + 560 + 120
const cTargetY = 60
const arrangeOut = await tool('desk_arrange').execute({
  zone: { title: '发布前', x: zoneX, y: zoneY, w: 560, h: 800, color: 2 },
  moves: [
    { id: aNoteId, zone: '发布前' },
    { id: bNoteId, zone: '发布前' },
    { id: cNoteId, x: cTargetX, y: cTargetY },
  ],
  point: [cNoteId],
}, exec)
assert.match(arrangeOut, /建了桌区《发布前》/)
assert.match(arrangeOut, /挪了 3 张纸/)
assert.match(arrangeOut, /指给用户看 1 张纸/)
st = readState()
const zoneNote = deskOf(st).notes.find((note) => objectKind(note) === 'zone' && note.title === '发布前')
assert.ok(zoneNote, 'desk_arrange created the zone')
const zoneId = zoneNote.id
assert.equal(zoneNote.by, 'agent')
assert.equal(zoneNote.x, zoneX)
assert.equal(zoneNote.y, zoneY)
assert.equal(zoneNote.w, 560)
assert.equal(zoneNote.h, 800)
assert.equal(zoneNote.color, 2)
let aNote = noteIn(st, aNoteId)
let bNote = noteIn(st, bNoteId)
let cNote = noteIn(st, cNoteId)
assert.equal(aNote.x, zoneX + 24, 'first paper sits at the zone inner padding')
assert.equal(aNote.y, zoneY + 54, 'first paper leaves room for the zone title')
assert.equal(bNote.x, zoneX + 24, 'second paper wraps to the next row because two papers do not fit in one row')
assert.equal(bNote.y, zoneY + 54 + aBefore.h + 16)
assert.equal(cNote.x, cTargetX, 'a move with explicit x/y lands exactly there')
assert.equal(cNote.y, cTargetY)
let members = zoneMembers(deskOf(st), zoneId)
assert.deepEqual(members.map((note) => note.id).sort(), [aNoteId, bNoteId].sort(), 'zone membership is geometric: only the papers placed inside belong')
stateRes = await call('GET', 'state')
assert.deepEqual(stateRes.json.state.activity.highlight.noteIds, [cNoteId], 'arrange with point highlights the pointed paper')
assert.match(stateRes.json.state.activity.text, /摆了摆桌/)

// move a fourth paper into the existing zone by id; it is laid out below the existing members.
const arrangeAgain = await tool('desk_arrange').execute({ moves: [{ id: dNoteId, zone: zoneId }] }, exec)
assert.match(arrangeAgain, /挪了 1 张纸/)
assert.doesNotMatch(arrangeAgain, /建了桌区/)
st = readState()
const dNote = noteIn(st, dNoteId)
const bArranged = noteIn(st, bNoteId)
assert.equal(dNote.x, zoneX + 24)
assert.equal(dNote.y, bArranged.y + bArranged.h + 16, 'a paper added to a non-empty zone avoids the existing members')
assert.equal(dNote.y > dBefore.y || dNote.x !== dBefore.x, true)
members = zoneMembers(deskOf(st), zoneId)
assert.equal(members.length, 3)
assert.deepEqual(members.map((note) => note.id).sort(), [aNoteId, bNoteId, dNoteId].sort(), 'explicit x/y paper outside the zone is not a member')
stateRes = await call('GET', 'state')
assert.deepEqual(stateRes.json.state.activity.highlight.noteIds, [dNoteId], 'arrange without point highlights what moved')

// arrange validation: nothing is created or moved when the request is malformed.
const stateSnapshot = readState()
const badArranges = [
  [{}, /至少给出 zone、moves 或 point/],
  [{ moves: [{ id: aNoteId }] }, /没给 x、y 或 zone|只给了 id/],
  [{ moves: [{ id: 'n-deadbeef', x: 1, y: 2 }] }, /桌上没有 id 为/],
  [{ moves: [{ id: aNoteId, zone: '不存在的桌区' }] }, /找不到桌区/],
  [{ moves: [{ id: aNoteId, x: '左边' }] }, /x 必须是数字/],
  [{ zone: { title: 'x', w: 'wide' } }, /zone\.w 必须是数字/],
  [{ point: [aNoteId, bNoteId, cNoteId, dNoteId, r1Id, r2Id] }, /point 最多 5 个/],
]
for (const [badArgs, expected] of badArranges) {
  const out = await tool('desk_arrange').execute(badArgs, exec)
  assert.match(out, /没有摆桌|没有完全摆完/)
  assert.match(out, expected)
}
assert.deepEqual(readState(), stateSnapshot, 'rejected arrange requests leave the desk untouched')

// --- desk_point: only highlights, never moves or edits.
const pointOut = await tool('desk_point').execute({ noteIds: [aNoteId, r4Id] }, exec)
assert.match(pointOut, /已指给用户看/)
assert.match(pointOut, /位置和内容都没有改动/)
stateRes = await call('GET', 'state')
assert.deepEqual(stateRes.json.state.activity.highlight.noteIds, [aNoteId, r4Id])
assert.ok(Number.isFinite(Date.parse(stateRes.json.state.activity.highlight.at)))
assert.match(stateRes.json.state.activity.text, /指给你看/)
st = readState()
assert.equal(noteIn(st, aNoteId).x, zoneX + 24)
assert.equal(noteIn(st, aNoteId).y, zoneY + 54)
assert.match(await tool('desk_point').execute({ noteIds: [] }, exec), /1–5 个物件 id/)
assert.match(await tool('desk_point').execute({ noteIds: ['n-deadbeef'] }, exec), /桌上没有 id 为/)
assert.match(await tool('desk_point').execute({ noteIds: [r1Id, r2Id, r3Id, r4Id, r5Id, r6Id] }, exec), /最多指 5 张/)
// old-rule calls still carry no highlight.
await tool('desk_create_note').execute({ body: '普通便签\n\n不带高亮。' }, exec)
stateRes = await call('GET', 'state')
assert.equal(stateRes.json.state.activity.highlight, undefined, 'ordinary create activity keeps the old shape')

// ================================================================ 5. clip + stack + marks/reminder ops, look/manifest/prompt
const clipRes = await call('POST', 'op', {
  type: 'create-clip', workspaceId: 'ws-play', quote: '发布前先冻结文案。\n设计确认后才能发版。',
  sourceLabel: '发布检查清单', sourceKind: 'link', url: 'https://example.com/checklist',
})
assert.equal(clipRes.status, 200, JSON.stringify(clipRes.json))
const clipId = clipRes.json.state.desks['ws-play'].notes.at(-1).id
st = readState()
let clipNote = noteIn(st, clipId)
assert.equal(noteRole(clipNote), 'clip')
assert.equal(clipNote.clip.sourceLabel, '发布检查清单')
assert.equal(clipNote.clip.sourceKind, 'link')
assert.equal(clipNote.clip.url, 'https://example.com/checklist')
assert.equal(clipNote.by, 'user')

const stackNotes = []
for (const [title, body] of [['待收资料一', '叠里第一张。'], ['待收资料二', '叠里第二张。']]) {
  const out = await tool('desk_create_note').execute({ body: `${title}\n\n${body}` }, exec)
  stackNotes.push(idFrom(out))
}
const [eNoteId, fNoteId] = stackNotes
const stackRes = await call('POST', 'op', { type: 'create-stack', workspaceId: 'ws-play', title: '发布资料', noteIds: [eNoteId, fNoteId] })
assert.equal(stackRes.status, 200, JSON.stringify(stackRes.json))
st = readState()
const stackNote = deskOf(st).notes.find((note) => objectKind(note) === 'stack')
assert.ok(stackNote, 'stack created through /op')
assert.equal(stackNote.title, '发布资料')
assert.deepEqual([...stackNote.noteIds].sort(), [eNoteId, fNoteId].sort())
assert.equal(isCanvasNote(noteIn(st, eNoteId)), false, 'stack members are not canvas items')
assert.equal(noteIn(st, eNoteId).stackedInto, stackNote.id)
assert.equal(isCanvasNote(noteIn(st, fNoteId)), false)
assert.match(await tool('desk_point').execute({ noteIds: [eNoteId] }, exec), /不在画布上/)
assert.match(await tool('desk_arrange').execute({ moves: [{ id: eNoteId, x: 10, y: 10 }] }, exec), /不在画布上/)

// marks + reminder are exposed by look/manifest (and don't disturb old papers).
const marksRes = await call('POST', 'op', { type: 'set-marks', workspaceId: 'ws-play', noteId: bNoteId, marks: { stamp: 'accepted', corner: 'focus' } })
assert.equal(marksRes.status, 200, JSON.stringify(marksRes.json))
const reminderAt = new Date(Date.now() - 60_000).toISOString()
const reminderRes = await call('POST', 'op', { type: 'set-reminder', workspaceId: 'ws-play', noteId: bNoteId, at: reminderAt, text: '再看一遍发布公告' })
assert.equal(reminderRes.status, 200, JSON.stringify(reminderRes.json))
st = readState()
assert.deepEqual(noteIn(st, bNoteId).marks, { stamp: 'accepted', corner: 'focus' })
assert.equal(noteIn(st, bNoteId).reminder.text, '再看一遍发布公告')
assert.equal(noteIn(st, bNoteId).reminder.done, false)

// desk_look now sees all new paper types, counts, marks and reminders.
looked = await tool('desk_look').execute({}, exec)
const finalDesk = deskOf(readState())
const canvasCount = visibleNotes(finalDesk).length
assert.ok(looked.includes(`画布上摊着 ${canvasCount} 件物品`), `look header counts canvas items (expected ${canvasCount})`)
assert.ok(looked.includes(`[${r1Id}] 回执《周五发不发公告？》`))
assert.match(looked, /已选：周五上午发/)
assert.match(looked, /选项：a\.周五上午发 \/ b\.下周一再发/)
assert.match(looked, /回执《公告口吻》.*另说：两种都不像我们，写成内部通知的口吻/)
assert.match(looked, /回执《发布公告定稿》.*已验收/)
assert.match(looked, /活页《今天先看这三件事》/)
assert.match(looked, /每天 09:00/)
assert.match(looked, /上次更新 \d{4}-\d{2}-\d{2} \d{2}:\d{2}/)
assert.ok(looked.includes('['
  + clipId + '] 剪报《发布前先冻结文案。》'))
assert.match(looked, /来自：发布检查清单/)
assert.match(looked, /引文：发布前先冻结文案。 设计确认后才能发版。/)
assert.ok(looked.includes(`[${compareId}] 对照《公告口吻对照》`))
assert.match(looked, /旧版 \/ 新版/)
assert.ok(looked.includes(`[${readmeId}] 文件《README.md》`))
assert.ok(looked.includes(`[${placedId}] 文件《plan.txt》`))
assert.match(looked, /预览：/)
assert.ok(looked.includes(`[${zoneId}] 桌区《发布前》`))
assert.match(looked, /里面 3 张/)
assert.ok(looked.includes(`[${stackNote.id}] 一叠《发布资料》`))
assert.ok(looked.includes(`[${eNoteId}]便签《待收资料一》`))
assert.match(looked, /盖章：已验收/)
assert.match(looked, /折角：重点/)
assert.match(looked, /约定：\d{4}-\d{2}-\d{2} \d{2}:\d{2} · 到期 · 再看一遍发布公告/)
assert.match(looked, /整张桌：.*\d+ 张回执/)
assert.match(looked, /整张桌：.*\d+ 张活页/)
assert.match(looked, /整张桌：.*\d+ 张剪报/)
assert.match(looked, /整张桌：.*\d+ 张对照/)
assert.match(looked, /整张桌：.*\d+ 张文件卡/)
assert.match(looked, /整张桌：.*\d+ 个桌区/)
assert.match(looked, /整张桌：.*\d+ 个一叠/)
const plainCanvasNotes = finalDesk.notes.filter((note) => objectKind(note) === 'note' && noteRole(note) === 'note' && isCanvasNote(note)).length
assert.ok(looked.includes(`${plainCanvasNotes} 张便签`), 'stacked members are not double-counted as canvas notes')
assert.equal(looked.includes(`${plainCanvasNotes + 2} 张便签`), false)
for (const toolName of NEW_TOOLS) assert.ok(looked.includes(toolName), `desk_look mentions ${toolName}`)

// desk_read_note for zone/stack/receipt.
const readZone = await tool('desk_read_note').execute({ noteId: zoneId }, exec)
assert.match(readZone, /桌区《发布前》/)
assert.match(readZone, /现在有 3 张/)
assert.ok(readZone.includes(`[${aNoteId}]`))
assert.ok(readZone.includes(`[${bNoteId}]`))
assert.ok(readZone.includes(`[${dNoteId}]`))
assert.equal(readZone.includes(`[${cNoteId}]`), false, 'the explicit paper outside the zone is not listed as a member')
const readStack = await tool('desk_read_note').execute({ noteId: stackNote.id }, exec)
assert.match(readStack, /一叠《发布资料》/)
assert.match(readStack, /里面收着 2 张纸/)
assert.ok(readStack.includes(`[${eNoteId}]`))
assert.ok(readStack.includes(`[${fNoteId}]`))
assert.match(readStack, /待收资料一/)
const readReceipt = await tool('desk_read_note').execute({ noteId: r1Id }, exec)
assert.match(readReceipt, /《周五发不发公告？》/)
assert.match(readReceipt, /周五上午十点发公告/)
assert.match(readReceipt, /（已定 · 选项：a\.周五上午发 \/ b\.下周一再发 · 已选：周五上午发）/)
const readMarked = await tool('desk_read_note').execute({ noteId: bNoteId }, exec)
assert.match(readMarked, /盖章：已验收/)
assert.match(readMarked, /折角：重点/)
assert.match(readMarked, /约定：\d{4}-\d{2}-\d{2} \d{2}:\d{2} · 到期 · 再看一遍发布公告/)
assert.match(readMarked, /便签乙/)
const readCompare = await tool('desk_read_note').execute({ noteId: compareId }, exec)
assert.match(readCompare, /各位同事，周五上午十点发布新版本。/)
assert.match(readCompare, /周五上午十点，新版本和大家见面。/)
assert.match(await tool('desk_update_note').execute({ noteId: r1Id, body: '直接改回执' }, exec), /回执/)

// the always-on manifest (system prompt) lists every new kind/role and skips stacked members as standalone papers.
const prompt = promptFor('s-play')
assert.match(prompt, /新玩法纸型/)
for (const toolName of NEW_TOOLS) assert.ok(prompt.includes(toolName), `system prompt mentions ${toolName}`)
assert.ok(prompt.includes(`回执 [${r1Id}]《周五发不发公告？》`))
assert.match(prompt, /回执 \[n-[a-f0-9]+\]《公告口吻》.*另说：两种都不像我们/)
assert.match(prompt, /回执 \[n-[a-f0-9]+\]《发布公告定稿》.*已验收/)
assert.ok(prompt.includes(`活页 [${liveId}]《今天先看这三件事》`))
assert.match(prompt, /活页 \[n-[a-f0-9]+\]《今天先看这三件事》.*每天 09:00 · 上次更新 \d{4}-\d{2}-\d{2} \d{2}:\d{2}/)
assert.ok(prompt.includes(`剪报 [${clipId}]《发布前先冻结文案。》`))
assert.match(prompt, /剪报 \[n-[a-f0-9]+\]《发布前先冻结文案。》.*来自：发布检查清单 · 引文：发布前先冻结文案。 设计确认后才能发版。/)
assert.ok(prompt.includes(`对照 [${compareId}]《公告口吻对照》`))
assert.match(prompt, /对照 \[n-[a-f0-9]+\]《公告口吻对照》.*旧版 \/ 新版/)
assert.ok(prompt.includes(`文件 [${readmeId}]《README.md》`))
assert.ok(prompt.includes(`文件 [${placedId}]《plan.txt》`))
assert.match(prompt, /文件 \[n-[a-f0-9]+\]《plan\.txt》.*docs\/plan\.txt/)
assert.match(prompt, new RegExp(`桌区 \\[${zoneId}\\]《发布前》.*560×800 · 里面 3 张`))
assert.ok(prompt.includes(`一叠 [${stackNote.id}]《发布资料》`))
assert.match(prompt, /一叠 \[n-[a-f0-9]+\]《发布资料》.*2 张：.*待收资料一/)
assert.equal(prompt.includes(`便签 [${eNoteId}]`), false, 'stacked members are not listed as standalone notes')
assert.equal(prompt.includes(`便签 [${fNoteId}]`), false)
assert.match(prompt, /盖章：已验收/)
assert.match(prompt, /折角：重点/)
assert.match(prompt, /约定：\d{4}-\d{2}-\d{2} \d{2}:\d{2} · 到期 · 再看一遍发布公告/)
assert.match(prompt, /回执、活页、剪报、对照/)
// another conversation on the same desk and workspace sees the same manifest; outsiders see nothing.
assert.match(promptFor('s-play-2'), /回执 \[n-[a-f0-9]+\]《周五发不发公告？》/)
assert.equal(promptFor('outsider'), '')
// empty desk: look/prompt explain the new tools without leaking another desk's papers.
const emptyPrompt = promptFor('s-empty')
assert.match(emptyPrompt, /这张桌子上还没有物件/)
assert.equal(emptyPrompt.includes('周五发不发公告'), false)
const emptyLook = await tool('desk_look').execute({}, execEmpty)
assert.match(emptyLook, /画布上还没有纸/)
for (const toolName of NEW_TOOLS) assert.ok(emptyLook.includes(toolName), `empty-desk desk_look mentions ${toolName}`)

// References carried into the prompt cover the new roles/kinds too; a stack reference expands to its members.
const refsRes = await call('POST', 'op', {
  type: 'add-refs', workspaceId: 'ws-play', sessionId: 's-play', noteIds: [r1Id, readmeId, zoneId, compareId, clipId],
})
assert.equal(refsRes.status, 200, JSON.stringify(refsRes.json))
const refsStack = await call('POST', 'op', { type: 'add-ref', workspaceId: 'ws-play', sessionId: 's-play', noteId: stackNote.id })
assert.equal(refsStack.status, 200, JSON.stringify(refsStack.json))
st = readState()
assert.ok(deskOf(st).refs['s-play'].includes(eNoteId), 'add-ref on a stack adds its member papers')
assert.ok(deskOf(st).refs['s-play'].includes(fNoteId))
assert.equal(deskOf(st).refs['s-play'].includes(stackNote.id), false, 'add-ref on a stack never pins the stack card itself')
const refsPrompt = promptFor('s-play')
assert.match(refsPrompt, /明确引用了 7 件桌上的物品/)
assert.ok(refsPrompt.includes(`—— [${r1Id}] 回执《周五发不发公告？》——`))
assert.match(refsPrompt, /（已定 · 选项：a\.周五上午发 \/ b\.下周一再发 · 已选：周五上午发）/)
assert.ok(refsPrompt.includes(`—— [${readmeId}] 文件《README.md》——`))
assert.match(refsPrompt, /文件卡指向工作区里的真实文件/)
assert.ok(refsPrompt.includes(`—— [${zoneId}] 桌区《发布前》——`))
assert.match(refsPrompt, /里面 3 张/)
assert.ok(refsPrompt.includes(`—— [${compareId}] 对照《公告口吻对照》——`))
assert.match(refsPrompt, /（旧版 \/ 新版 · 改前：/)
assert.ok(refsPrompt.includes(`—— [${clipId}] 剪报《发布前先冻结文案。》——`))
assert.match(refsPrompt, /（来自：发布检查清单 · https:\/\/example\.com\/checklist · 引文：/)
assert.ok(refsPrompt.includes(`—— [${eNoteId}] 便签《待收资料一》——`))
assert.ok(refsPrompt.includes(`—— [${fNoteId}] 便签《待收资料二》——`))
assert.equal(refsPrompt.includes(`—— [${stackNote.id}] 一叠`), false, 'the stack card is not expanded as a referenced object itself')

// desk_delete_note goes through the store delete op so references are cleaned up.
const deleteTargetOut = await tool('desk_create_note').execute({ body: '可删的临时便签\n\n用完就收走。' }, exec)
const deleteTargetId = idFrom(deleteTargetOut)
assert.equal((await call('POST', 'op', { type: 'add-ref', workspaceId: 'ws-play', sessionId: 's-play-2', noteId: deleteTargetId })).status, 200)
assert.ok(deskOf(readState()).refs['s-play-2'].includes(deleteTargetId))
const deleted = await tool('desk_delete_note').execute({ noteId: deleteTargetId }, exec)
assert.match(deleted, /已从/)
st = readState()
assert.equal(noteIn(st, deleteTargetId), undefined)
assert.equal((deskOf(st).refs['s-play-2'] ?? []).includes(deleteTargetId), false, 'deleting an Agent paper cleans refs')

// final /state still exposes activity.highlight shape.
stateRes = await call('GET', 'state')
assert.equal(stateRes.status, 200)
assert.equal(stateRes.json.state.desks['ws-play'].notes.some((note) => note.id === liveId), true)

// ---------------------------------------------------------------- cleanup
rmSync(dshHome, { recursive: true, force: true })
rmSync(workspaceRoot, { recursive: true, force: true })
rmSync(outsideRoot, { recursive: true, force: true })
console.log('host play smoke passed: 27 tools, receipt/respond, files/file-add/file-reveal validation, live refresh + concurrency + history, compare, place-file, arrange/zone layout, point/highlight, clip/stack/marks/reminder manifest')
