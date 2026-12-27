#!/usr/bin/env node
/**
 * Repository checks for dsh-on-my-desk.
 *
 * Runs on a bare Node installation with no dependencies, in CI and locally
 * (`npm run check`). It covers what can break silently for a DSH bundle:
 * JavaScript syntax, JSON validity, manifest wiring, localized metadata,
 * the client half's registration contract, the plugin-market index and the
 * files a storefront needs.
 *
 * @module dsh-on-my-desk/scripts/check
 */

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const failures = []
const notes = []

/** Record a failure with the rule that produced it. */
function fail(message) {
  failures.push(message)
}

/** Read and parse a JSON file, recording a failure when it is unreadable. */
function readJson(relative) {
  const path = join(root, relative)
  if (!existsSync(path)) {
    fail(`missing file: ${relative}`)
    return undefined
  }
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    fail(`${relative} is not valid JSON: ${error.message}`)
    return undefined
  }
}

/** `node --check` one JavaScript file. */
function checkSyntax(relative) {
  const path = join(root, relative)
  if (!existsSync(path)) {
    fail(`missing file: ${relative}`)
    return
  }
  try {
    execFileSync(process.execPath, ['--check', path], { stdio: 'pipe' })
  } catch (error) {
    const detail = String(error.stderr ?? error.message).split('\n').slice(0, 4).join('\n')
    fail(`${relative} has a syntax error:\n${detail}`)
  }
}

/** Whether a package.json `files` entry covers a shipped file. */
function covers(entry, file) {
  if (entry === file) return true
  if (entry.endsWith('/*')) return file.startsWith(entry.slice(0, -1))
  if (entry.endsWith('/*.json')) return file.startsWith(entry.slice(0, -6)) && file.endsWith('.json')
  return file.startsWith(`${entry}/`)
}

// ---------------------------------------------------------------- manifest

const manifest = readJson('package.json')
if (manifest !== undefined) {
  const required = [
    'name', 'version', 'description', 'license', 'author', 'repository', 'homepage', 'bugs',
    'type', 'main', 'exports', 'files', 'dsh', 'engines', 'keywords', 'publishConfig',
  ]
  for (const field of required) {
    if (manifest[field] === undefined) fail(`package.json is missing "${field}"`)
  }
  if (manifest.private === true) fail('package.json "private" must not be true for a published package')
  if (manifest.type !== 'module') fail('package.json "type" must be "module" (the Host half is ESM)')
  if (manifest.main !== './index.js' && manifest.main !== 'index.js') {
    fail('package.json "main" must point at index.js')
  }
  if (manifest.dsh?.bundle?.patch === undefined) fail('package.json must declare dsh.bundle.patch')
  if (manifest.dsh?.client === undefined) fail('package.json must declare dsh.client for the browser half')
  if (manifest.dsh?.client?.platform !== 'web') {
    fail('package.json dsh.client.platform must be "web"')
  }
  if (manifest.engines?.dsh === undefined) fail('package.json declares no engines.dsh range')
  if (manifest.publishConfig?.access !== 'public') {
    fail('package.json publishConfig.access must be "public"')
  }

  // Every runtime or storefront file must be published, or an install breaks
  // while a local checkout still works.
  const shipped = Array.isArray(manifest.files) ? manifest.files : []
  for (const file of [
    'index.js', 'client.js', 'lib/store.js', 'cordis.patch.yml', 'icon.png',
    'assets/icon-180.png', 'locale/en.json', 'locale/zh.json', 'LICENSE',
    'README.md', 'docs/RELEASING.md', 'screenshots.json', 'market/index.json',
    'THIRD_PARTY_NOTICES.md', 'scripts/check.mjs', 'scripts/release-ci.mjs',
  ]) {
    if (!existsSync(join(root, file))) fail(`missing shipped file: ${file}`)
    if (!shipped.some(entry => covers(entry, file))) {
      fail(`package.json "files" does not include ${file}`)
    }
  }

  // The patch must insert a row whose name is this package, or the bundle mounts nothing.
  const patchPath = join(root, manifest.dsh?.bundle?.patch ?? '')
  if (existsSync(patchPath)) {
    const patch = readFileSync(patchPath, 'utf8')
    if (!patch.includes(manifest.name)) {
      fail(`${manifest.dsh.bundle.patch} does not mention the package name "${manifest.name}"`)
    }
    if (!/^\s*-?\s*insert:/m.test(patch)) fail(`${manifest.dsh.bundle.patch} has no insert row`)
    if (!/id:\s*on-my-desk\b/.test(patch)) fail(`${manifest.dsh.bundle.patch} declares no on-my-desk row id`)
  }
}

// ---------------------------------------------------------------- syntax

for (const file of [
  'index.js', 'client.js', 'lib/store.js',
  'scripts/check.mjs', 'scripts/check-dsh.mjs',
  'scripts/release.mjs', 'scripts/release-lib.mjs', 'scripts/release-ci.mjs',
  'scripts/test-store.mjs', 'scripts/test-play.mjs', 'scripts/test-host.mjs',
  'scripts/test-host-play.mjs', 'scripts/test-client-view.mjs', 'scripts/test-release.mjs',
]) checkSyntax(file)

// ---------------------------------------------------------------- locales

for (const locale of ['en', 'zh']) {
  const dict = readJson(`locale/${locale}.json`)
  if (dict === undefined) continue
  if (typeof dict.meta?.title !== 'string' || dict.meta.title.trim() === '') {
    fail(`locale/${locale}.json has no meta.title`)
  }
  if (typeof dict.meta?.description !== 'string' || dict.meta.description.trim() === '') {
    fail(`locale/${locale}.json has no meta.description`)
  }
}

// ---------------------------------------------------------------- client contract

const clientPath = join(root, 'client.js')
if (existsSync(clientPath)) {
  const client = readFileSync(clientPath, 'utf8')
  if (!client.includes('window.__ModuleLoader__.load(')) {
    fail('client.js must register through window.__ModuleLoader__.load')
  }
  for (const slot of [
    'sidebar.panellist', 'main', 'conversation.session.header.utilities',
    'sidebar.right.pane.tab', 'on-my-desk.chat',
  ]) {
    if (!client.includes(`'${slot}'`)) fail(`client.js does not reference the "${slot}" slot`)
  }
  if (!client.includes("'sidebarRightTabs'")) {
    fail('client.js does not register the right-sidebar tab type with sidebarRightTabs')
  }
  // The client module id must match the package name: DSH keys the bundle by it.
  if (manifest?.name !== undefined && !client.includes(`id: '${manifest.name}'`)) {
    fail(`client.js does not use the package name "${manifest.name}" as its module id`)
  }
  // A plain module must not pull Harness Client packages: they change without notice.
  if (/require\(\s*'@deepseek-ai\//.test(client)) {
    fail('client.js imports an @deepseek-ai Client package; copy the markup instead')
  }
}

// ---------------------------------------------------------------- host contract

const hostPath = join(root, 'index.js')
if (existsSync(hostPath)) {
  const host = readFileSync(hostPath, 'utf8')
  if (!host.includes('export function apply')) fail('index.js must export an apply(ctx) function')
  if (!host.includes("auth: 'required'")) {
    fail('index.js must register its HTTP routes with auth: "required"')
  }
  if (!host.includes("const ROUTE_PREFIX = '/on-my-desk/api'")) {
    fail('index.js must keep the /on-my-desk/api route prefix')
  }
}

// ---------------------------------------------------------------- market index

const index = readJson('market/index.json')
if (index !== undefined) {
  if (index.format !== 1) fail('market/index.json must declare format 1')
  if (index.title === undefined) fail('market/index.json has no title')
  if (!Array.isArray(index.plugins) || index.plugins.length === 0) {
    fail('market/index.json lists no plugins')
  }
  for (const plugin of index.plugins ?? []) {
    if (typeof plugin.name !== 'string') fail('a market plugin has no name')
    if (manifest !== undefined && plugin.name !== manifest.name) {
      fail(`market plugin "${plugin.name}" does not match the package name "${manifest.name}"`)
    }
    if (typeof plugin.icon !== 'string' || !plugin.icon.startsWith('https://raw.githubusercontent.com/CookieJobs/dsh-on-my-desk/main/')) {
      fail('market plugin icon must be a GitHub-hosted image from this repository')
    }
    if (typeof plugin.title?.en !== 'string' || typeof plugin.title?.zh !== 'string') {
      fail('market plugin needs en and zh titles')
    }
    if (typeof plugin.description?.en !== 'string' || typeof plugin.description?.zh !== 'string') {
      fail('market plugin needs en and zh descriptions')
    }
    if (!Array.isArray(plugin.versions) || plugin.versions.length === 0) {
      fail(`market plugin "${plugin.name}" lists no versions`)
    }
    if ((plugin.versions ?? []).length > 1) {
      fail('market index should keep only the current npm release entry')
    }
    for (const version of plugin.versions ?? []) {
      if (manifest !== undefined && version.version !== manifest.version) {
        fail(`market version ${version.version} does not match package.json ${manifest.version}`)
      }
      if (!Number.isInteger(version.publishTimestamp) || version.publishTimestamp <= 0) {
        fail(`market version ${version.version} has no positive integer publishTimestamp`)
      }
      if (version.source?.type !== 'npm') {
        fail(`market version ${version.version} must be sourced from npm`)
      }
      if (manifest?.engines?.dsh !== undefined && version.engines?.dsh !== manifest.engines.dsh) {
        fail(`market version ${version.version} engines.dsh does not match package.json`)
      }
    }
  }
}

// ---------------------------------------------------------------- storefront assets

const iconPath = join(root, 'assets/icon-180.png')
if (existsSync(iconPath)) {
  const png = readFileSync(iconPath)
  if (png.subarray(1, 4).toString('ascii') !== 'PNG') fail('assets/icon-180.png is not a PNG')
  else if (png.readUInt32BE(16) !== 180 || png.readUInt32BE(20) !== 180) {
    fail('assets/icon-180.png must be 180x180 for the storefront card')
  }
}

const screenshots = readJson('screenshots.json')
if (screenshots !== undefined) {
  const list = Array.isArray(screenshots) ? screenshots : screenshots.screenshots
  if (!Array.isArray(list) || list.length < 1 || list.length > 8) {
    fail('screenshots.json must list 1-8 images')
  } else {
    for (const relative of list) {
      if (typeof relative !== 'string' || relative.startsWith('/') || relative.includes('..')) {
        fail(`screenshots.json path must stay inside the repository: ${relative}`)
        continue
      }
      if (!/\.(png|jpe?g|webp)$/i.test(relative)) {
        fail(`screenshots.json image must be png/jpeg/webp: ${relative}`)
      }
      if (!existsSync(join(root, relative))) fail(`screenshots.json points at a missing image: ${relative}`)
    }
  }
}

// ---------------------------------------------------------------- README guardrails

const readme = existsSync(join(root, 'README.md')) ? readFileSync(join(root, 'README.md'), 'utf8') : ''
if (!readme.includes('dsh-on-my-desk')) fail('README.md does not mention the package')
if (!readme.includes('docs/RELEASING.md')) notes.push('README.md does not link to docs/RELEASING.md')
const versionInReadme = new RegExp(`v?${String(manifest?.version ?? '').replace(/\./g, '\\.')}`)
if (manifest?.version !== undefined && versionInReadme.test(readme)) {
  notes.push('README hardcodes the current version; the npm badge and release tags are the source of truth')
}

// ---------------------------------------------------------------- report

for (const note of notes) console.log(`note: ${note}`)
if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed:`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exitCode = 1
} else {
  console.log('all checks passed')
}
