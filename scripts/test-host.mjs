// Dependency-free Host smoke test: mounts index.js with a mock DSH context in a tiny temp DSH_HOME.
// Run with: node scripts/test-host.mjs
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import assert from 'node:assert/strict'
import { apply as mount } from '../index.js'
import { seedState, deskById, ensureDesk, createNote, normalizeState, noteTitle } from '../lib/store.js'

const root = mkdtempSync(join(tmpdir(), 'omd-host-'))
process.env.DSH_HOME = root
const dataDir = join(root, 'on-my-desk'); mkdirSync(dataDir, { recursive: true })
const initial = seedState()
const daily = ensureDesk(initial, 'ws-daily')
createNote(daily, { body: '下次打开时\n\n昨天摊开的草稿还在。' }, 'user')
createNote(daily, { body: '这张桌子\n\n便签可以拖动、编辑，也可以换纸色。' }, 'user')
ensureDesk(initial, 'ws-product')
writeFileSync(join(dataDir, 'state.json'), JSON.stringify(initial))

// ---- mock DSH services that the real Host calls
let registry = null, promptSection = null, route = null
const prompts = []
let failNextPrompt = false
let createdSequence = 0
// The native registry is the single source for workspaces and their Session ledger.
const workspaces = new Map([
  ['ws-daily', { id: 'ws-daily', title: '日常', path: '/tmp/ws-daily', sessionIds: ['s1', 's2'] }],
  ['ws-product', { id: 'ws-product', title: '产品设计', path: '/tmp/ws-product', sessionIds: ['s-product'] }],
])
let restoredSequence = 0
function attachMockSession(workspace, sessionId) {
  if (!workspace.sessionIds.includes(sessionId)) workspace.sessionIds.unshift(sessionId)
}
for (const workspace of workspaces.values()) {
  workspace.attachSession = async function attach(sessionId) { attachMockSession(this, sessionId) }
}
const workspaceRegistry = {
  list() { return [...workspaces.values()] },
  get(id) { return workspaces.get(id) },
  async create(path, title) {
    const existing = [...workspaces.values()].find((workspace) => workspace.path === path)
    if (existing) return existing
    restoredSequence += 1
    const workspace = {
      id: `ws-restored-${restoredSequence}`,
      title: title || path.split('/').pop(),
      path,
      sessionIds: [],
      async attachSession(sessionId) { attachMockSession(this, sessionId) },
    }
    workspaces.set(workspace.id, workspace)
    return workspace
  },
}
const controller = {
  async create(request) {
    assert.equal(request.workspaceId !== undefined, true, 'new desk conversations ask DSH by WorkspaceId')
    assert.equal(request.cwd, undefined, 'the plugin never supplies a synthetic cwd')
    const workspace = workspaces.get(request.workspaceId)
    if (!workspace) throw new Error('missing workspace')
    createdSequence += 1
    const sessionId = `s-new-${createdSequence}`
    workspace.sessionIds.unshift(sessionId)
    return { sessionId }
  },
  async cancel() { return { accepted: true } },
  async prompt(request, signal) {
    if (failNextPrompt) { failNextPrompt = false; throw new Error('mock prompt rejected') }
    if (signal?.aborted) throw new Error('aborted')
    prompts.push(request)
    return { accepted: true }
  },
}
const fetchedUrls = []
const web = {
  async fetch(request) {
    fetchedUrls.push(request.url)
    return {
      url: request.url, statusCode: 200, truncated: false,
      body: {
        kind: 'html',
        content: '<html><head><title>发布检查清单 · 示例站</title><meta name="description" content="一份发布前的检查清单，覆盖文案、设计与回滚。"></head><body><nav>导航不要出现</nav><main><h1>发布检查清单</h1><p>发布前先冻结文案，再确认设计与回滚步骤。</p><p>第二段内容。</p></main><footer>页脚不要出现</footer></body></html>',
      },
    }
  },
}
const stateOfService = (key) => (key === 'sessionController' ? controller
  : key === 'workspaceRegistry' ? workspaceRegistry
    : key === 'web' ? web : undefined)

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
mount(ctx)
assert.ok(registry, 'tool registry captured')
assert.ok(route && route.path === '/on-my-desk/api', 'HTTP route captured')
assert.ok(promptSection && typeof promptSection.text === 'function', 'prompt section captured')

const scope = { session: { id: 's1' } }
const defs = registry.getAll(scope)
assert.equal(defs.length, 18, 'the Host exposes 18 desk tools')
assert.equal(registry.getAll({ session: { id: 'outsider' } }).length, 0)
const tool = (name) => defs.find((def) => def.name === name)
const exec = { agent: { session: { id: 's1' } } }
const exec2 = { agent: { session: { id: 's2' } } }
const readState = () => normalizeState(JSON.parse(readFileSync(join(dataDir, 'state.json'), 'utf8')))
const promptFor = (sessionId) => promptSection.text({ agent: { session: { id: sessionId } } })
const waitFor = async (check, label, ms = 1500) => {
  const start = Date.now()
  while (Date.now() - start < ms) {
    const value = check()
    if (value) return value
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  throw new Error(`timed out waiting for ${label}`)
}

async function call(method, routePath, body, peer = {}) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))])
  req.method = method; req.url = '/on-my-desk/api/' + routePath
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

// The real package icon is served same-origin for the top bar and sidebar.
const brandIcon = await call('GET', 'brand-icon')
assert.equal(brandIcon.status, 200)
assert.equal(brandIcon.headers['content-type'], 'image/png')
assert.equal(brandIcon.headers['x-content-type-options'], 'nosniff')
assert.ok(brandIcon.raw.length > 1000 && brandIcon.raw.length < 256 * 1024)
assert.equal(brandIcon.raw.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')

// 1. The prompt carries the desk manifest, tasks, shared memory and understanding rules.
let p = promptFor('s1')
assert.match(p, /这张桌子此刻的物件清单/); assert.match(p, /下次打开时/)
assert.match(p, /read_image/); assert.match(p, /web_fetch/); assert.match(p, /desk_describe/)
assert.match(p, /desk_task_start/); assert.match(p, /desk_memory_search/); assert.match(p, /deliverableNoteId/)

// 2. Progressive draft tools still behave as before.
const started = await tool('desk_start_note').execute({ title: '第一版功能清单', color: 4 }, exec)
assert.match(started, /铺开一张/)
let st = readState(); let draft = deskById(st, 'ws-daily').notes.at(-1)
assert.equal(draft.draft, true); assert.equal(draft.draftSessionId, 's1'); assert.equal(draft.color, 4); assert.equal(draft.h, 300)
const write1 = await tool('desk_write_note').execute({ noteId: draft.id, append: '01 多桌面管理\n02 独立对话窗口' }, exec)
assert.match(write1, /已写下这一段/)
st = readState(); draft = deskById(st, 'ws-daily').notes.find((n) => n.id === draft.id)
assert.equal(draft.body, '第一版功能清单\n\n01 多桌面管理\n02 独立对话窗口'); assert.equal(draft.draft, true)
const tooLong = await tool('desk_write_note').execute({ noteId: draft.id, append: '字'.repeat(801) }, exec)
assert.match(tooLong, /太长了/); assert.match(tooLong, /拆成下一段/)
assert.match(await tool('desk_update_note').execute({ noteId: draft.id, body: '覆盖' }, exec), /逐段写作/)
assert.match(await tool('desk_write_note').execute({ noteId: draft.id, append: '03 桌面物件与引用\n04 任务管理\n\n依据 2 份材料生成。' }, exec), /现在共/)
st = readState(); draft = deskById(st, 'ws-daily').notes.find((n) => n.id === draft.id); assert.ok(draft.h > 300, `draft height grew to ${draft.h}`)
assert.match(await tool('desk_finish_note').execute({ noteId: draft.id }, exec), /写完了/)
st = readState(); draft = deskById(st, 'ws-daily').notes.find((n) => n.id === draft.id); assert.equal(draft.draft, undefined)
assert.match(await tool('desk_update_note').execute({ noteId: draft.id, append: '\n\n附注。' }, exec), /已更新/)

// 3. Creating a link returns immediately, then the background fetch enriches it and the desk memory.
const linkRes = await call('POST', 'op', { type: 'create-link', workspaceId: 'ws-daily', url: 'figma.com/files', title: '设计稿', app: false })
assert.equal(linkRes.status, 200, JSON.stringify(linkRes.json))
let link = linkRes.json.state.desks['ws-daily'].notes.at(-1)
assert.equal(link.kind, 'link'); assert.equal(link.url, 'https://figma.com/files')
assert.equal(link.linkMeta?.status, 'pending', 'response carries the transient pending marker')
st = await waitFor(() => { const state = readState(); const found = deskById(state, 'ws-daily').notes.find((n) => n.id === link.id); return found?.linkMeta?.status === 'ready' ? state : null }, 'link enrichment')
link = deskById(st, 'ws-daily').notes.find((n) => n.id === link.id)
assert.equal(link.linkMeta.title, '发布检查清单 · 示例站')
assert.match(link.linkMeta.description, /发布前的检查清单/)
assert.match(link.linkMeta.excerpt, /发布前先冻结文案/)
assert.doesNotMatch(link.linkMeta.excerpt, /导航不要出现|页脚不要出现/)
assert.equal(link.linkMeta.statusCode, 200)
assert.ok(fetchedUrls.includes('https://figma.com/files'))
const linkMemory = deskById(st, 'ws-daily').memory.find((entry) => entry.source?.kind === 'object' && entry.source.id === link.id)
assert.ok(linkMemory, 'fetched link is mirrored into shared desk memory')
assert.match(linkMemory.text, /发布检查清单/)
assert.match(promptFor('s1'), /页面《发布检查清单 · 示例站》/)
assert.match(promptFor('s2'), /页面《发布检查清单 · 示例站》/, 'another conversation on the same desk sees the same material')
assert.equal(promptFor('outsider'), '')

const appRes = await call('POST', 'op', { type: 'create-link', workspaceId: 'ws-daily', url: 'https://www.notion.so/', title: '我的记录', app: true })
assert.equal(appRes.status, 200)
st = await waitFor(() => { const state = readState(); const found = deskById(state, 'ws-daily').notes.find((n) => n.kind === 'app'); return found?.linkMeta?.status === 'ready' ? state : null }, 'app entry enrichment')
const appObj = deskById(st, 'ws-daily').notes.find((n) => n.kind === 'app')

// 4. HTTP image upload, asset read, unsafe payload rejection, and understanding.
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=', 'base64')
const imgRes = await call('POST', 'image', { workspaceId: 'ws-daily', name: '白板.png', data: 'data:image/png;base64,' + png.toString('base64'), width: 1600, height: 900 })
assert.equal(imgRes.status, 200, JSON.stringify(imgRes.json)); st = imgRes.json.state
const image = deskById(st, 'ws-daily').notes.at(-1)
assert.equal(image.kind, 'image'); assert.equal(image.naturalW, 1600); assert.equal(image.name, '白板.png')
const assetFile = join(dataDir, 'assets', image.id + '.png'); assert.ok(existsSync(assetFile), 'image bytes live on disk')
const getAsset = await call('GET', 'asset/' + image.id)
assert.equal(getAsset.status, 200); assert.equal(getAsset.headers['content-type'], 'image/png'); assert.deepEqual(getAsset.raw, png)
const badImg = await call('POST', 'image', { workspaceId: 'ws-daily', name: 'x.svg', data: 'data:image/svg+xml;base64,' + Buffer.from('<svg onload=alert(1)>').toString('base64'), width: 10, height: 10 })
assert.equal(badImg.status, 400); assert.match(badImg.json.error, /支持 PNG/)
assert.equal((await call('POST', 'op', { type: 'create-link', workspaceId: 'ws-daily', url: 'javascript:alert(1)', title: 'x' })).status, 400)

const describedImage = await tool('desk_describe').execute({ objectId: image.id, summary: '一张蓝紫色调的桌面截图，左边排列着黄色便签。' }, exec)
assert.match(describedImage, /已记下对图片/)
st = readState(); const seenImage = deskById(st, 'ws-daily').notes.find((n) => n.id === image.id)
assert.match(seenImage.understanding, /蓝紫色调/)
assert.equal(seenImage.understanding.length > 0, true)
assert.ok(deskById(st, 'ws-daily').memory.some((entry) => entry.source?.id === image.id && /蓝紫色调/.test(entry.text)))
assert.match(await tool('desk_read_note').execute({ noteId: image.id }, exec), /assets\//)
assert.match(await tool('desk_read_note').execute({ noteId: image.id }, exec), /蓝紫色调/)
const describedLink = await tool('desk_describe').execute({ objectId: link.id, summary: '一份发布前检查清单，重点是先冻结文案并确认回滚。' }, exec)
assert.match(describedLink, /已记下对链接/)
st = readState(); link = deskById(st, 'ws-daily').notes.find((n) => n.id === link.id)
assert.match(link.understanding, /冻结文案/)
assert.equal(deskById(st, 'ws-daily').memory.filter((entry) => entry.source?.id === link.id).length, 1, 'understanding updates the existing memory entry')
assert.match(linkMemoryTextFrom(st, link.id), /一份发布前检查清单/)
function linkMemoryTextFrom(state, id) { return deskById(state, 'ws-daily').memory.find((entry) => entry.source?.id === id).text }
assert.match(promptFor('s1'), /理解：一份发布前检查清单/)
assert.match(promptFor('s1'), /文件 .*assets\//)
assert.match(await tool('desk_describe').execute({ objectId: draft.id, summary: 'x' }, exec), /不需要 desk_describe/)

// 5. Shared desk memory: write + keyword search, visible across conversations on the same desk only.
const wrote = await tool('desk_memory_write').execute({ text: '发布前要冻结文案，设计确认后才能发版。', tags: ['发布', '流程'] }, exec)
assert.match(wrote, /共同记忆/)
const manualId = wrote.match(/\[(m-[a-f0-9]+)\]/)[1]
const searched = await tool('desk_memory_search').execute({ query: '冻结文案 设计确认', limit: 3 }, exec)
assert.match(searched, /冻结文案，设计确认后才能发版/)
assert.match(searched, /对话记录/)
assert.match(await tool('desk_memory_search').execute({ query: '冻结文案' }, exec2), /发布前要冻结文案/, 'another conversation on the same desk searches the same memory')
assert.match(await tool('desk_memory_search').execute({ query: 'zzzz-no-such' }, exec), /没有找到/)
assert.match(await tool('desk_memory_search').execute({ query: '' }, exec), /最近/)
assert.match(await tool('desk_memory_search').execute({ query: '冻结' }, { agent: { session: { id: 'outsider' } } }), /用不了/)
assert.match(promptFor('s2'), /这张桌子的共同记忆（\d+ 条/, 'prompt digest is shared by the desk')

// 6. Real tasks: one conversation owns several; steps advance, waiting clears, finish attaches a deliverable.
const t1out = await tool('desk_task_start').execute({ title: '发布准备', brief: '把发布前的材料整理齐', steps: ['整理清单', '写公告', '复盘'] }, exec)
assert.match(t1out, /任务已经开始/)
st = readState()
const task1 = deskById(st, 'ws-daily').tasks[0]
assert.equal(deskById(st, 'ws-daily').tasks.length, 1)
assert.equal(task1.sessionId, 's1'); assert.equal(task1.status, 'running'); assert.ok(task1.paper.x >= 0)
assert.deepEqual(task1.steps.map((step) => step.status), ['active', 'pending', 'pending'])
assert.match(promptFor('s1'), /这张桌子上的真实任务/); assert.match(promptFor('s1'), /发布准备/)
assert.match(promptFor('s2'), /其他对话负责（只读）.*发布准备/)
assert.match(await tool('desk_task_step').execute({ taskId: task1.id, step: 2, status: 'done' }, exec2), /另一段对话/)
assert.match(await tool('desk_task_step').execute({ taskId: task1.id, step: 1, status: 'done', note: '清单齐了' }, exec), /已更新任务/)
st = readState(); let rt = deskById(st, 'ws-daily').tasks.find((task) => task.id === task1.id)
assert.equal(rt.steps[0].status, 'done'); assert.equal(rt.steps[0].note, '清单齐了'); assert.equal(rt.steps[1].status, 'active')
const waitOut = await tool('desk_task_wait').execute({ taskId: task1.id, question: '公告先发内部还是外部？' }, exec)
assert.match(waitOut, /等待用户确认/)
assert.match(promptFor('s1'), /等用户确认：公告先发内部还是外部/)
const retryWaiting = await call('POST', 'task/retry', { workspaceId: 'ws-daily', taskId: task1.id })
assert.equal(retryWaiting.status, 400); assert.match(retryWaiting.json.error, /等你回答/)
assert.match(await tool('desk_task_step').execute({ taskId: task1.id, step: 2, status: 'active' }, exec), /已更新任务/)
st = readState(); rt = deskById(st, 'ws-daily').tasks.find((task) => task.id === task1.id)
assert.equal(rt.status, 'running'); assert.equal(rt.waitingQuestion, null)
await tool('desk_task_step').execute({ taskId: task1.id, step: 2, status: 'done' }, exec)
st = readState(); rt = deskById(st, 'ws-daily').tasks.find((task) => task.id === task1.id); assert.equal(rt.steps[2].status, 'active')
await tool('desk_task_step').execute({ taskId: task1.id, step: 3, status: 'done', note: '复盘完毕' }, exec)
const noteOut = await tool('desk_create_note').execute({ body: '发布公告\n\n周五上午十点发布，先发内部再发外部。', color: 2 }, exec)
const noteId = noteOut.match(/\[(n-[a-f0-9]+)\]/)[1]
const finOut = await tool('desk_task_finish').execute({ taskId: task1.id, summary: '公告定稿，发布材料齐备。', deliverableNoteId: noteId }, exec)
assert.match(finOut, /已收尾为完成/); assert.match(finOut, /交付物是便签/)
st = readState(); rt = deskById(st, 'ws-daily').tasks.find((task) => task.id === task1.id)
assert.equal(rt.status, 'done'); assert.equal(rt.deliverableNoteId, noteId)
assert.ok(rt.steps.every((step) => step.status === 'done' || step.status === 'skipped'))
assert.ok(deskById(st, 'ws-daily').memory.some((entry) => entry.source?.kind === 'task' && entry.source.id === task1.id && /完成了任务《发布准备》/.test(entry.text)))
assert.match(await tool('desk_memory_search').execute({ query: '公告定稿' }, exec), /完成了任务《发布准备》/)

const t2out = await tool('desk_task_start').execute({ title: '收集反馈', steps: ['发问卷', '汇总'] }, exec)
assert.match(t2out, /任务已经开始/)
st = readState(); const task2 = deskById(st, 'ws-daily').tasks.find((task) => task.title === '收集反馈')
assert.equal(deskById(st, 'ws-daily').tasks.length, 2, 'one conversation can own several tasks')
const failOut = await tool('desk_task_fail').execute({ taskId: task2.id, reason: '问卷服务连不上' }, exec)
assert.match(failOut, /已标为失败/)
st = readState(); assert.equal(deskById(st, 'ws-daily').tasks.find((task) => task.id === task2.id).status, 'failed')
assert.match(promptFor('s1'), /收集反馈/); assert.match(promptFor('s1'), /原因：问卷服务连不上/)

// 7. Retry route wakes the owning conversation through DSH's session controller; a failed prompt restores the task.
const leftover = await tool('desk_task_start').execute({ title: '上轮遗留的任务', steps: ['还没继续'] }, exec)
assert.match(leftover, /任务已经开始/)
st = readState()
const leftoverId = deskById(st, 'ws-daily').tasks.find((task) => task.title === '上轮遗留的任务').id
const retryRes = await call('POST', 'task/retry', { workspaceId: 'ws-daily', taskId: task2.id })
assert.equal(retryRes.status, 200, JSON.stringify(retryRes.json))
assert.equal(prompts.length, 1); assert.equal(prompts[0].sessionId, 's1'); assert.equal(prompts[0].mode, 'queue')
assert.match(prompts[0].content[0].text, /\[桌上任务 · 重试\]/); assert.match(prompts[0].content[0].text, /收集反馈/); assert.match(prompts[0].content[0].text, /问卷服务连不上/)
st = readState(); let rt2 = deskById(st, 'ws-daily').tasks.find((task) => task.id === task2.id)
assert.equal(rt2.status, 'running'); assert.equal(rt2.attempts, 2); assert.equal(rt2.error, '')
const leftoverAfter = deskById(st, 'ws-daily').tasks.find((task) => task.id === leftoverId)
assert.equal(leftoverAfter.status, 'failed', 'stale running siblings become retryable failures instead of all looking active')
assert.match(leftoverAfter.error, /上一轮执行中断/)
const dropLeftover = await call('POST', 'op', { type: 'delete-task', workspaceId: 'ws-daily', taskId: leftoverId })
assert.equal(dropLeftover.status, 200)
await tool('desk_task_fail').execute({ taskId: task2.id, reason: '第二次失败' }, exec)
failNextPrompt = true
const failedRetry = await call('POST', 'task/retry', { workspaceId: 'ws-daily', taskId: task2.id })
assert.equal(failedRetry.status, 400); assert.match(failedRetry.json.error, /mock prompt rejected/)
st = readState(); rt2 = deskById(st, 'ws-daily').tasks.find((task) => task.id === task2.id)
assert.equal(rt2.status, 'failed'); assert.equal(rt2.error, '第二次失败'); assert.equal(rt2.attempts, 2, 'failed prompt restores the previous snapshot')

// 8. desk_look includes tasks, shared memory and understanding; refs now carry rich non-note context.
const looked = await tool('desk_look').execute({}, exec)
assert.match(looked, /7 件物品：4 张便签、1 个链接、1 个应用入口、1 张图片/)
assert.match(looked, /桌上的任务（2 个；当前对话是 s1）/)
assert.match(looked, /发布准备/); assert.match(looked, /收集反馈/); assert.match(looked, /原因：第二次失败/)
assert.match(looked, /桌上的共同记忆：\d+ 条/); assert.match(looked, /文件：.*assets\//); assert.match(looked, /已理解：一张蓝紫色调/)
for (const id of [link.id, appObj.id, image.id]) {
  assert.equal((await call('POST', 'op', { type: 'add-ref', workspaceId: 'ws-daily', sessionId: 's1', noteId: id })).status, 200)
}
const withRefs = promptFor('s1')
assert.match(withRefs, /明确引用了 3 件桌上的物品/)
assert.match(withRefs, /已经记下的内容：一张蓝紫色调/); assert.match(withRefs, /本机文件：.*assets\//)
assert.match(withRefs, /https:\/\/figma.com\/files/); assert.match(withRefs, /已理解：一份发布前检查清单/)

// 9. Non-note guards, asset cleanup and memory cleanup, task paper ops.
assert.match(await tool('desk_read_note').execute({ noteId: link.id }, exec), /不是便签/)
assert.match(await tool('desk_delete_note').execute({ noteId: image.id }, exec), /由用户自己管理/)
assert.match(await tool('desk_delete_note').execute({ noteId: link.id }, exec), /由用户自己管理/)
const deleteImage = await call('POST', 'op', { type: 'delete-note', workspaceId: 'ws-daily', noteId: image.id })
assert.equal(deleteImage.status, 200)
assert.equal(existsSync(assetFile), false, 'delete cleans the image asset')
assert.equal(deskById(deleteImage.json.state, 'ws-daily').refs.s1.includes(image.id), false)
assert.equal(deskById(deleteImage.json.state, 'ws-daily').memory.some((entry) => entry.source?.id === image.id), false)
assert.equal((await call('GET', 'asset/' + image.id)).status, 404)
const forget = await call('POST', 'op', { type: 'forget-desk-memory', workspaceId: 'ws-daily', id: manualId })
assert.equal(forget.status, 200); assert.equal(deskById(forget.json.state, 'ws-daily').memory.some((entry) => entry.id === manualId), false)
const hide = await call('POST', 'op', { type: 'hide-task-paper', workspaceId: 'ws-daily', taskId: task1.id })
assert.equal(hide.status, 200); assert.equal(deskById(hide.json.state, 'ws-daily').tasks.find((task) => task.id === task1.id).paperHidden, true)
const move = await call('POST', 'op', { type: 'move-task-paper', workspaceId: 'ws-daily', taskId: task1.id, x: 120.4, y: 250.6 })
assert.equal(move.status, 200); assert.deepEqual(deskById(move.json.state, 'ws-daily').tasks.find((task) => task.id === task1.id).paper, { x: 120, y: 251 })
const dropTask = await call('POST', 'op', { type: 'delete-task', workspaceId: 'ws-daily', taskId: task2.id })
assert.equal(dropTask.status, 200); assert.equal(deskById(dropTask.json.state, 'ws-daily').tasks.some((task) => task.id === task2.id), false)

// 10. Workspaces are the identity: every native Session gets its workspace's desk, title follows DSH, no plugin ledger is stored.
assert.equal(registry.getAll({ session: { id: 's-product' } }).length, 18, 'a normal Session in another workspace is on that desk too')
assert.match(promptFor('s-product'), /产品设计/)
assert.match(promptFor('s-product'), /这张桌子上还没有物件/)
assert.doesNotMatch(promptFor('s1'), /产品设计/)
assert.equal(deskById(st, 'ws-daily').sessionIds, undefined)
assert.equal(deskById(st, 'ws-daily').name, undefined)
const productNote = await call('POST', 'op', { type: 'create-note', workspaceId: 'ws-product', body: '只属于产品的材料' })
assert.equal(productNote.status, 200)
assert.match(promptFor('s-product'), /只属于产品的材料/)
assert.doesNotMatch(promptFor('s1'), /只属于产品的材料/)
assert.equal((await call('POST', 'op', { type: 'create-note', workspaceId: 'ws-ghost', body: 'x' })).status, 400)
assert.equal((await call('POST', 'image', { workspaceId: 'ws-ghost', name: 'x.png', data: 'x', width: 1, height: 1 })).status, 400)

workspaces.get('ws-daily').title = '日常（改名）'
assert.match(promptFor('s1'), /日常（改名）/, 'renaming in DSH changes Agent context immediately')
assert.match(promptFor('s2'), /日常（改名）/, 'the whole workspace shares the same titled desk')

const created = await call('POST', 'session/new', { workspaceId: 'ws-daily' })
assert.equal(created.status, 200)
assert.equal(typeof created.json.sessionId, 'string')
assert.ok(workspaces.get('ws-daily').sessionIds.includes(created.json.sessionId), 'DSH attachSession owns new Session membership')
assert.equal(deskById(readState(), 'ws-daily').sessionIds, undefined, 'creating a Session writes nothing to the desk ledger')
assert.equal(registry.getAll({ session: { id: created.json.sessionId } }).length, 18)

// 11. Removing the native workspace archives its sidecar desk; nothing is deleted and the active id clears.
assert.equal((await call('POST', 'op', { type: 'set-active-workspace', workspaceId: 'ws-product' })).status, 200)
assert.match(promptFor('s-product'), /只属于产品的材料/)
workspaces.delete('ws-product')
const afterDelete = await call('GET', 'state')
assert.equal(afterDelete.status, 200)
assert.equal(afterDelete.json.state.desks['ws-product'], undefined)
assert.ok(afterDelete.json.state.archivedDesks['ws-product'], 'removed workspace desk survives in archive')
assert.equal(afterDelete.json.state.archivedDesks['ws-product'].notes.at(-1).body, '只属于产品的材料')
assert.equal(afterDelete.json.state.activeWorkspaceId, null)
assert.equal(afterDelete.json.state.workspaceMeta['ws-product'].title, '产品设计')
assert.ok(afterDelete.json.state.archivedDesks['ws-product'].sessionIds.includes('s-product'), 'archive remembers the last native Session ledger for reattachment')
assert.equal(promptFor('s-product'), '', 'a Session whose workspace registration is gone no longer gets that desk')
assert.equal(registry.getAll({ session: { id: 's-product' } }).length, 0)

// 12. "Bring this desk back" re-registers the original directory, moves the desk to the new native id and reattaches its old Sessions.
const restored = await call('POST', 'archive/restore', { workspaceId: 'ws-product' })
assert.equal(restored.status, 200, JSON.stringify(restored.json))
assert.match(restored.json.workspaceId, /^ws-restored-/)
assert.equal(restored.json.state.archivedDesks['ws-product'], undefined)
assert.equal(restored.json.state.desks['ws-product'], undefined)
assert.equal(restored.json.state.desks[restored.json.workspaceId].notes.at(-1).body, '只属于产品的材料')
assert.equal(restored.json.state.activeWorkspaceId, restored.json.workspaceId)
assert.equal(restored.json.reattachedSessions, 1)
assert.equal(restored.json.skippedSessions, 0)
assert.ok(workspaces.get(restored.json.workspaceId).sessionIds.includes('s-product'), 'old Session returns to the re-created native workspace')
assert.match(promptFor('s-product'), /只属于产品的材料/)
assert.equal(registry.getAll({ session: { id: 's-product' } }).length, 18)
assert.equal((await call('POST', 'archive/restore', { workspaceId: 'ws-product' })).status, 400, 'archive is consumed once')

// 13. A conversation can be asked to leave a handoff paper; the Agent writes it with a structured tool.
const beforeHandoff = prompts.length
const asked = await call('POST', 'handoff/request', { workspaceId: 'ws-daily', sessionId: 's1' })
assert.equal(asked.status, 200, JSON.stringify(asked.json))
assert.equal(prompts.length, beforeHandoff + 1)
assert.equal(prompts.at(-1).sessionId, 's1')
assert.equal(prompts.at(-1).mode, 'queue')
assert.match(prompts.at(-1).content[0].text, /\[收工纸\]/)
assert.match(prompts.at(-1).content[0].text, /desk_write_handoff/)
assert.match(prompts.at(-1).content[0].text, /不要编造/)
assert.equal((await call('POST', 'handoff/request', { workspaceId: 'ws-daily', sessionId: 'outsider' })).status, 400)
const handoffOut = await tool('desk_write_handoff').execute({
  title: '发布准备收尾',
  done: ['完成发布清单', '写出公告初稿'],
  decided: ['周五上午发布'],
  open: ['外部渠道还没确认'],
  next: '先向用户确认外部渠道，再定稿公告。',
}, exec)
assert.match(handoffOut, /收工纸已经放到/)
st = readState()
let handoffNote = deskById(st, 'ws-daily').notes.find((note) => note.handoff?.sessionId === 's1')
assert.ok(handoffNote)
assert.equal(handoffNote.by, 'agent')
assert.match(handoffNote.body, /^收工纸 · 发布准备收尾/)
assert.match(handoffNote.body, /做成的事\n· 完成发布清单\n· 写出公告初稿/)
assert.match(handoffNote.body, /定下的事\n· 周五上午发布/)
assert.match(handoffNote.body, /还没完\n· 外部渠道还没确认/)
assert.match(handoffNote.body, /下一步\n先向用户确认外部渠道，再定稿公告。/)
const handoffCount = deskById(st, 'ws-daily').notes.length
const rewritten = await tool('desk_write_handoff').execute({
  title: '发布准备收尾（更新）', done: ['完成发布清单'], next: '直接发给内部渠道。',
}, exec)
assert.match(rewritten, /收工纸已经放到/)
st = readState()
assert.equal(deskById(st, 'ws-daily').notes.length, handoffCount, 'asking again rewrites the Session handoff instead of stacking duplicates')
handoffNote = deskById(st, 'ws-daily').notes.find((note) => note.id === handoffNote.id)
assert.match(handoffNote.body, /发布准备收尾（更新）/)
assert.doesNotMatch(handoffNote.body, /外部渠道还没确认/)
assert.equal(deskById(st, 'ws-daily').notes.filter((note) => note.handoff).length, 1)
assert.match(await tool('desk_look').execute({}, exec), /\[.*?\] 便签《收工纸 · 发布准备收尾/)

// 14. "Continue from this paper" opens a fresh native Session in the same workspace and queues the handoff prompt there.
const resumed = await call('POST', 'handoff/resume', { workspaceId: 'ws-daily', noteId: handoffNote.id })
assert.equal(resumed.status, 200, JSON.stringify(resumed.json))
assert.equal(typeof resumed.json.sessionId, 'string')
assert.ok(workspaces.get('ws-daily').sessionIds.includes(resumed.json.sessionId))
assert.equal(registry.getAll({ session: { id: resumed.json.sessionId } }).length, 18)
const resumePrompt = prompts.at(-1)
assert.equal(resumePrompt.sessionId, resumed.json.sessionId)
assert.match(resumePrompt.content[0].text, /\[接着做\]/)
assert.match(resumePrompt.content[0].text, new RegExp(handoffNote.id))
assert.match(resumePrompt.content[0].text, /已经做成的事不要重做/)
assert.equal((await call('POST', 'handoff/resume', { workspaceId: 'ws-daily', noteId: 'missing' })).status, 400)
assert.equal((await call('POST', 'handoff/resume', { workspaceId: 'ws-daily', noteId: doneTaskNoteId() })).status, 400)
function doneTaskNoteId() { return deskById(readState(), 'ws-daily').notes.find((note) => !note.handoff && note.by === 'user').id }

rmSync(root, { recursive: true, force: true })
console.log('host smoke passed: workspace-keyed desks, archived recovery, 18 tools, handoff request + rewrite + resume, tasks/retry, link + image understanding')
