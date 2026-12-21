import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as jsxRuntime from 'react/jsx-runtime'
import { DEFAULT_CONFIG } from '../src/shared/config.js'
import { ThemeController } from '../src/client/store.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const en = JSON.parse(readFileSync(resolve(root, 'locale/en.json'), 'utf8')).ui

function translate(key, params = {}) {
  return String(en[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`)
}

/** Load the real built client bundle, but with real React for SSR of its section. */
function loadSection() {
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
  Object.assign(sandbox, {
    document: {
      head: { appendChild() {}, querySelectorAll() { return [] } },
      createElement() { return { setAttribute() {}, textContent: '', remove() {} } },
      documentElement: { dataset: {}, toggleAttribute() {}, removeAttribute() {} },
    },
  })
  vm.runInNewContext(code, sandbox, { timeout: 1000 })
  const plugin = definition.factory((name) => {
    if (name === 'react') return React
    if (name === 'react/jsx-runtime') return jsxRuntime
    throw new Error(`unexpected require(${name})`)
  })
  let section
  const form = fakeForm()
  const ctx = {
    configForms: { get: () => form },
    theme: { overrideTokens: () => () => {} },
    effect(fn) { fn() }, // render tests do not exercise effect disposal
    locale: { bind: () => translate, register: () => () => {} },
    slots: {
      inject(_name, register) { return register() },
      register(options, component) { section = { options, component }; return () => {} },
    },
  }
  plugin.apply(ctx)
  assert.ok(section, 'settings.section registration')
  return { Section: section.component, plugin }
}

function fakeForm(initial = DEFAULT_CONFIG, writable = true) {
  let snapshot = { status: 'ready', value: { ...initial }, writable, revision: 0 }
  const listeners = new Set()
  return {
    getSnapshot: () => snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    async mutate(ops) {
      const value = { ...snapshot.value }
      for (const op of ops) value[op.path[0]] = op.value
      snapshot = { ...snapshot, value, revision: snapshot.revision + 1 }
      for (const fn of [...listeners]) fn()
      return true
    },
  }
}

function makeController(initial = DEFAULT_CONFIG, { writable = true, boot, fetchImpl } = {}) {
  const controller = new ThemeController({
    form: fakeForm(initial, writable),
    boot,
    fetchImpl: fetchImpl ?? (async () => ({ ok: false, status: 404 })),
    debounceMs: 0, setTimer: (fn) => setTimeout(fn, 0), clearTimer: clearTimeout,
  })
  return controller
}

const { Section } = loadSection()
const render = ({ controller, scheme = 'light' }) => renderToStaticMarkup(React.createElement(Section, {
  t: translate,
  controller,
  useTheme: (selector) => selector({ active: { colorScheme: scheme } }),
}))
const withoutStyle = (markup) => markup
  .replace(/<style>[\s\S]*?<\/style>/, '')
  .replace(/&#x27;|&#39;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, '&')

test('settings page renders the complete localized form with all six config controls', () => {
  const controller = makeController()
  const markup = withoutStyle(render({ controller }))
  assert.match(markup, /data-mvt-scheme="light"/)
  assert.ok(markup.includes(en.title))
  assert.ok(markup.includes('>dsh-theme-miravel</h3>'))
  assert.ok(markup.includes(en['power.description']))
  assert.ok(markup.includes(en['power.on']))
  const power = markup.match(/<input[^>]*id="mvt-power-toggle"[^>]*>/)?.[0]
  assert.ok(power, 'the default-on master switch is rendered')
  assert.match(power, /type="checkbox"/)
  assert.match(power, /role="switch"/)
  assert.match(power, /checked=""/)
  assert.match(power, /aria-labelledby="mvt-power-title"/)
  assert.match(power, /aria-describedby="mvt-power-description"/)
  assert.ok(!power.includes('disabled='))
  assert.ok(markup.includes(en['glass.title']))
  assert.ok(markup.includes(en['background.title']))
  assert.ok(markup.includes(en['blur.title']))
  assert.ok(markup.includes(en['wash.title']))
  assert.ok(markup.includes(en['reset.button']))
  assert.equal((markup.match(/type="radio"/g) ?? []).length, 2)
  assert.equal((markup.match(/type="file"/g) ?? []).length, 2)
  assert.match(markup, /<input[^>]*type="radio"[^>]*checked="" value="regular"/)
  assert.match(markup, /accept="image\/png,image\/jpeg,image\/webp,image\/avif"/)
  assert.ok(markup.includes(`<label for="mvt-wp-`))
  assert.ok(markup.includes(`class="mvt-visually-hidden">${translate('background.uploadAria', { slot: 'Light' })}</label>`))
  assert.match(markup, /data-mode="light" data-source="aurora"/)
  assert.equal((markup.match(/data-source="aurora"/g) ?? []).length, 2)
  const blur = markup.match(/<input[^>]*id="mvt-blur"[^>]*>/)?.[0]
  const wash = markup.match(/<input[^>]*id="mvt-wash"[^>]*>/)?.[0]
  assert.ok(blur && wash)
  assert.ok(blur.includes('disabled=""'), 'blur is disabled while both slots are Aurora')
  assert.ok(wash.includes('disabled=""'), 'wash is disabled while both slots are Aurora')
  assert.ok(markup.includes(en['background.auroraHint']))
  assert.ok(!markup.includes('type="range" aria-readonly'), 'disabled is native, not aria-only')
  controller.dispose()
})

test('master switch renders the persisted off state and accepts a live on toggle', () => {
  const controller = makeController({ ...DEFAULT_CONFIG, enabled: false })
  let markup = withoutStyle(render({ controller }))
  let power = markup.match(/<input[^>]*id="mvt-power-toggle"[^>]*>/)?.[0]
  assert.ok(power)
  assert.ok(!power.includes('checked='), 'off is not falsely shown as checked')
  assert.ok(markup.includes(`>${en['power.off']}</span>`))
  assert.ok(markup.includes(`>${en['power.on']}</span>`) === false)
  assert.equal(controller.setField('enabled', true), true)
  markup = withoutStyle(render({ controller }))
  power = markup.match(/<input[^>]*id="mvt-power-toggle"[^>]*>/)?.[0]
  assert.match(power, /checked=""/)
  assert.ok(markup.includes(`>${en['power.on']}</span>`))
  controller.dispose()
})

test('settings uses the actual color scheme and custom slots enable live tuning', async () => {
  const controller = makeController(
    { glassTier: 'clear', wallpaperLight: 'upload', wallpaperDark: 'upload', wallpaperBlur: 44, wallpaperWash: 60 },
    { fetchImpl: async () => ({ ok: true, status: 200 }) },
  )
  await controller.refreshAvailability()
  const markup = withoutStyle(render({ controller, scheme: 'dark' }))
  assert.match(markup, /data-mvt-scheme="dark"/)
  assert.equal((markup.match(/data-mode="dark"/g) ?? []).length, 2)
  assert.equal((markup.match(/data-source="custom"/g) ?? []).length, 2)
  assert.match(markup, /<input[^>]*type="radio"[^>]*checked="" value="clear"/)
  assert.ok(markup.includes(`aria-label="${translate('background.removeAria', { slot: 'Light' })}"`))
  assert.match(markup, /Replace/)
  const blur = markup.match(/<input[^>]*id="mvt-blur"[^>]*>/)?.[0]
  const wash = markup.match(/<input[^>]*id="mvt-wash"[^>]*>/)?.[0]
  assert.ok(blur && !blur.includes('disabled='), 'blur enabled once a custom wallpaper exists')
  assert.ok(wash && !wash.includes('disabled='), 'wash enabled once a custom wallpaper exists')
  assert.match(blur, /value="44"/)
  assert.match(wash, /value="60"/)
  assert.ok(markup.includes(en['wash.warning']))
  controller.dispose()
})

test('missing upload and read-only state render honest, accessible explanations', () => {
  const controller = makeController(
    { ...DEFAULT_CONFIG, wallpaperLight: 'upload' },
    { boot: { availability: { light: { available: false, version: '' }, dark: { available: false, version: '' } } } },
  )
  let markup = withoutStyle(render({ controller }))
  assert.ok(markup.includes(en['background.missingHint']))
  assert.ok(markup.includes(en['background.missing']))
  assert.equal((markup.match(/data-source="custom"/g) ?? []).length, 0)
  assert.equal((markup.match(/data-source="aurora"/g) ?? []).length, 2)
  controller.dispose()

  const readOnly = makeController(DEFAULT_CONFIG, { writable: false })
  markup = withoutStyle(render({ controller: readOnly }))
  assert.ok(markup.includes(en['status.readOnly']))
  // Native fieldset and input disabling, no fake read-only checkboxes.
  assert.match(markup, /<fieldset[^>]*disabled=""/)
  assert.match(markup, /<input[^>]*id="mvt-power-toggle"[^>]*disabled=""/)
  assert.match(markup, /<button[^>]*disabled=""[^>]*>Upload local image<\/button>/)
  readOnly.dispose()
})

test('notices and wash warnings are rendered through the localized vocabulary', async () => {
  const controller = makeController()
  controller.setField('glassTier', 'mirror')
  controller.setField('wallpaperBlur', 999)
  const markup = withoutStyle(render({ controller }))
  assert.ok(markup.includes(en['notice.invalidValue']))
  assert.ok(markup.includes(en['notice.valueClamped']))
  assert.match(markup, /role="status" aria-live="polite"/)
  assert.ok(markup.includes(`aria-label="${translate('notice.dismiss')}"`))
  controller.dispose()
})

test('settings stylesheet is page-local, prefixed, and leaves DSH focus/radius/font ownership intact', () => {
  const controller = makeController()
  const markup = render({ controller })
  const style = /<style>([\s\S]*?)<\/style>/.exec(markup)?.[1]
  assert.ok(style && style.length > 2000)
  const classes = [...style.matchAll(/\.([A-Za-z_][\w-]*)/g)].map(match => match[1])
  assert.ok(classes.length > 30)
  assert.ok(classes.every(name => name.startsWith('mvt-')), 'no global DSH/theme class is styled')
  assert.ok(!style.includes('--mv-'), 'does not load or depend on Miravel CSS variables')
  assert.ok(!/font-family\s*:/.test(style), 'font family is inherited')
  assert.ok(!/box-shadow\s*:/.test(style), 'DSH elevation is not replaced')
  assert.ok(!/outline\s*:/.test(style), 'DSH focus ring is inherited rather than overridden')
  assert.ok(!/border-radius\s*:\s*[\d.]/.test(style), 'radii come from DSH tokens')
  assert.ok(!/#[0-9a-f]{6}\b/i.test(style), 'no raw hex palette in settings CSS')
  assert.ok(!/\brgba?\(/.test(style), 'no raw colour literals in settings CSS')
  assert.ok(!/font-size\s*:\s*\d+px[^;]*;[\s\S]*?font-family/.test(style))
  // The style node is part of the section render, so unmounting removes it with the page.
  assert.ok(markup.includes('<style>'))
  controller.dispose()
})
