import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function fakeDocument() {
  const children = []
  const makeStyle = (text = '') => {
    const attrs = new Map()
    const node = {
      textContent: text,
      setAttribute(name, value) { attrs.set(name, value) },
      getAttribute(name) { return attrs.get(name) ?? null },
      remove() { const at = children.indexOf(node); if (at >= 0) children.splice(at, 1) },
    }
    return node
  }
  const head = {
    children,
    appendChild(node) { children.push(node); return node },
    querySelectorAll() { return [...children] },
  }
  const html = {
    dataset: {},
    attributes: new Set(),
    toggleAttribute(name, force) {
      if (force) this.attributes.add(name)
      else this.attributes.delete(name)
      return this.attributes.has(name)
    },
    removeAttribute(name) { this.attributes.delete(name) },
    hasAttribute(name) { return this.attributes.has(name) },
  }
  return {
    head,
    documentElement: html,
    createElement(tag) { if (tag !== 'style') throw new Error(`unexpected element ${tag}`); return makeStyle() },
  }
}

function fakeForm(initial) {
  let snapshot = {
    status: 'ready', value: { ...initial }, writable: true, revision: 0,
    base: undefined, user: undefined,
  }
  const listeners = new Set()
  return {
    listeners,
    getSnapshot: () => snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    async mutate(ops) {
      for (const op of ops) snapshot = { ...snapshot, value: { ...snapshot.value, [op.path[0]]: op.value }, revision: snapshot.revision + 1 }
      for (const fn of [...listeners]) fn()
      return true
    },
    push(next) {
      snapshot = { ...snapshot, value: { ...snapshot.value, ...next }, revision: snapshot.revision + 1 }
      for (const fn of [...listeners]) fn()
    },
  }
}

function loadBuiltPlugin() {
  const code = readFileSync(resolve(root, 'client.js'), 'utf8')
  let definition
  const sandbox = {
    console, setTimeout, clearTimeout, URL,
    __ModuleLoader__: { load(value) { definition = value } },
    fetch: async () => ({ ok: false, status: 404 }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  }
  sandbox.window = sandbox
  sandbox.globalThis = sandbox
  sandbox.document = fakeDocument()
  vm.runInNewContext(code, sandbox, { timeout: 1000 })
  assert.equal(definition.id, 'dsh-theme-miravel')
  const plugin = definition.factory((name) => {
    if (name === 'react') return { createElement() {}, useState() {}, useSyncExternalStore() {}, useRef() {}, useId() {} }
    if (name === 'react/jsx-runtime') return { jsx() {}, jsxs() {}, Fragment: 'Fragment' }
    throw new Error(`unexpected require(${name})`)
  })
  return { plugin, sandbox }
}

test('fake ModuleLoader smoke: apply → effect → config change → cleanup leaves no residue', async () => {
  const { plugin, sandbox } = loadBuiltPlugin()
  assert.equal(plugin.name, 'dsh-theme-miravel')
  assert.deepEqual(Array.from(plugin.inject), ['theme', 'configForms', 'slots', 'locale'])
  const form = fakeForm({
    glassTier: 'regular', wallpaperLight: '', wallpaperDark: '', wallpaperBlur: 32, wallpaperWash: 86,
  })
  const overrides = []
  let overrideDisposed = 0
  const cleanups = []
  const localeRegistrations = []
  const slotRegistrations = []
  const ctx = {
    configForms: { get(id) { assert.equal(id, 'dsh-theme-miravel'); return form } },
    theme: { overrideTokens(source, tokens) { overrides.push({ source, tokens }); return () => { overrideDisposed++ } } },
    effect(fn) { const cleanup = fn(); if (cleanup) cleanups.push(cleanup) },
    locale: {
      bind(namespace) { return (key) => key },
      register(namespace, dictionaries) { localeRegistrations.push({ namespace, dictionaries }); return () => {} },
    },
    slots: {
      inject(name, factory) { assert.equal(name, 'settings.section'); const cleanup = factory(); cleanups.push(cleanup); return cleanup },
      register(options, component) { slotRegistrations.push({ options, component }); return () => {} },
    },
  }
  // A server-rendered boot style with our marker must be adopted and removed.
  sandbox.document.head.appendChild({
    textContent: '/* dsh-theme-miravel:boot */\nhtml{}',
    remove() {
      this.removed = true
      const at = sandbox.document.head.children.indexOf(this)
      if (at >= 0) sandbox.document.head.children.splice(at, 1)
    },
  })
  const bootStyle = sandbox.document.head.children[0]
  plugin.apply(ctx)
  assert.equal(overrides.length, 1)
  assert.equal(overrides[0].source, 'dsh-theme-miravel')
  assert.equal(Object.keys(overrides[0].tokens).length, 264)
  assert.equal(bootStyle.removed, true)
  const liveStyle = sandbox.document.head.children.find(node => node.getAttribute?.('data-miravel-theme') === '')
  assert.ok(liveStyle, 'live theme style must be attached')
  assert.match(liveStyle.textContent, /--mvt-wp-fill-light: linear-gradient\(rgba\(247,245,253,\.16\),rgba\(247,245,253,\.16\)\),radial-gradient/)
  assert.equal(sandbox.document.documentElement.dataset.mvtTier, 'regular')
  assert.equal(form.listeners.size, 1)
  assert.equal(localeRegistrations.length, 1)
  assert.equal(localeRegistrations[0].namespace, 'dsh-theme-miravel')
  assert.equal(typeof localeRegistrations[0].dictionaries.zh['glass.title'], 'string')
  assert.equal(typeof localeRegistrations[0].dictionaries.en['glass.title'], 'string')
  assert.equal(slotRegistrations.length, 1)
  assert.equal(slotRegistrations[0].options.name, 'settings.section')
  assert.equal(slotRegistrations[0].options.id, 'dsh-theme-miravel')
  assert.equal(slotRegistrations[0].options.order, 25)
  assert.equal(slotRegistrations[0].options.locale, 'dsh-theme-miravel')
  assert.equal(slotRegistrations[0].options.label(), 'title')
  assert.equal(slotRegistrations[0].options.inject().controller, slotRegistrations[0].options.inject().controller)
  assert.equal(typeof slotRegistrations[0].component, 'function')

  form.push({ glassTier: 'clear' })
  assert.equal(sandbox.document.documentElement.dataset.mvtTier, 'clear')
  assert.equal(overrides.length, 2, 'tier switch explicitly refreshes the override layer')
  assert.match(liveStyle.textContent, /html\[data-mvt-tier="clear"\]/)

  // Master switch off: both our stylesheet and token layer disappear at once.
  form.push({ enabled: false })
  assert.equal(overrides.length, 2, 'off must not install a fresh override layer')
  assert.equal(overrideDisposed, 2, 'the active layer is disposed so DSH can restore its own snapshot')
  assert.equal(liveStyle.textContent, '', 'no Miravel CSS remains while off')
  assert.equal('mvtTier' in sandbox.document.documentElement.dataset, false)
  assert.equal(sandbox.document.documentElement.attributes.has('data-mvt-solid'), false)
  assert.equal(form.listeners.size, 1, 'the settings controller stays alive so the switch can turn back on')
  assert.equal(slotRegistrations.length, 1, 'the Miravel settings page remains reachable while off')

  // Changing retained tuning while off must not leak the theme back in.
  form.push({ wallpaperBlur: 12, glassTier: 'regular' })
  assert.equal(overrides.length, 2)
  assert.equal(liveStyle.textContent, '')

  // Switched back on: reinstall the same token source and CSS without reload.
  form.push({ enabled: true })
  assert.equal(overrides.length, 3)
  assert.equal(overrides[2].source, 'dsh-theme-miravel')
  assert.equal(Object.keys(overrides[2].tokens).length, 264)
  assert.match(liveStyle.textContent, /--mvt-glass-tint: rgba\(250,248,255,\.62\);/)
  assert.equal(sandbox.document.documentElement.dataset.mvtTier, 'regular')

  for (const cleanup of cleanups) cleanup()
  for (const cleanup of cleanups) cleanup() // idempotent cleanup
  assert.equal(overrideDisposed, 3, 'every installed override is disposed')
  assert.equal(sandbox.document.head.children.length, 0)
  assert.equal('mvtTier' in sandbox.document.documentElement.dataset, false)
  assert.equal(sandbox.document.documentElement.attributes.has('data-mvt-solid'), false)
  assert.equal(form.listeners.size, 0)
})

test('a persisted off state boots with no Miravel override or CSS, then can be enabled live', () => {
  const { plugin, sandbox } = loadBuiltPlugin()
  const previousBoot = sandbox.__MIRAVEL_BOOT__
  assert.equal(previousBoot, undefined, 'a fresh page must not inherit a previous test boot hint')
  const form = fakeForm({
    enabled: false, glassTier: 'clear', wallpaperLight: 'upload', wallpaperDark: '', wallpaperBlur: 44, wallpaperWash: 70,
  })
  const overrides = []
  const cleanups = []
  const ctx = {
    configForms: { get: () => form },
    theme: { overrideTokens(source, tokens) { overrides.push({ source, tokens }); return () => {} } },
    effect(fn) { const cleanup = fn(); if (cleanup) cleanups.push(cleanup) },
    locale: { bind: () => key => key, register: () => () => {} },
    slots: {
      inject(name, factory) { assert.equal(name, 'settings.section'); const cleanup = factory(); if (cleanup) cleanups.push(cleanup) },
      register() { return () => {} },
    },
  }
  plugin.apply(ctx)
  assert.equal(overrides.length, 0, 'a persisted off state never installs the Miravel token layer')
  const liveStyle = sandbox.document.head.children.find(node => node.getAttribute?.('data-miravel-theme') === '')
  assert.ok(liveStyle)
  assert.equal(liveStyle.textContent, '')
  assert.equal('mvtTier' in sandbox.document.documentElement.dataset, false)
  assert.equal(sandbox.document.documentElement.attributes.has('data-mvt-solid'), false)
  form.push({ enabled: true })
  assert.equal(overrides.length, 1)
  assert.equal(Object.keys(overrides[0].tokens).length, 264)
  assert.match(liveStyle.textContent, /html\[data-mvt-tier="clear"\]/)
  assert.equal(sandbox.document.documentElement.dataset.mvtTier, 'clear')
  for (const cleanup of cleanups) cleanup()
  assert.equal(sandbox.document.head.children.length, 0)
})
