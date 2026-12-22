import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { bootBodyScript, bootHeadCss, bootInjections, themeCss } from '../src/shared/boot.js'
import { BOOT_TOKENS, tokensFor } from '../src/shared/tokens.js'
import { DEFAULT_CONFIG } from '../src/shared/config.js'

function runBoot({ config = DEFAULT_CONFIG, availability, darkAttribute = true, marked = true, mediaDark = false, reduced = false } = {}) {
  const written = {}
  const attrs = new Set()
  const dataset = {}
  const rootAttrs = new Set(marked ? ['data-ds-theme-source'] : [])
  const body = {
    hasAttribute: name => name === 'data-ds-dark-theme' && darkAttribute,
    style: { setProperty: (name, value) => { written[name] = value } },
  }
  const document = {
    body,
    documentElement: {
      dataset,
      hasAttribute: name => rootAttrs.has(name),
      setAttribute: (name) => attrs.add(name),
      removeAttribute: (name) => attrs.delete(name),
    },
  }
  const sandbox = {
    document,
    matchMedia(query) {
      return { matches: query.includes('prefers-color-scheme') ? mediaDark : query.includes('reduce') || query.includes('contrast') || query.includes('forced-colors') ? reduced : false }
    },
  }
  sandbox.globalThis = sandbox
  vm.runInNewContext(bootBodyScript(config, availability), sandbox, { timeout: 1000 })
  return { written, dataset, attrs, sandbox }
}

test('boot style contains the conversation backdrop, inner stages and the solid canvas', () => {
  const css = bootHeadCss(DEFAULT_CONFIG)
  assert.ok(css.startsWith('/* dsh-theme-miravel:boot */'))
  assert.match(css, /html \{ background-color: #F7F5FD; \}/)
  assert.match(css, /body\[data-ds-dark-theme\] \{ background-color: #070C18; \}/)
  assert.match(css, /\[data-conversation-content\]::before/)
  assert.match(css, /\[data-sidebar-right-panel\]\[data-sidebar-right-open\]::before/)
  assert.match(css, /\[data-dsh-center-col\] div\[data-phase\]:has\(\[data-conversation-content\]\)::before/)
  assert.doesNotMatch(css, /\[data-sidebar-right-panel\]::before/, 'a collapsed right panel has no wallpaper stage')
  assert.ok(!css.includes('body::before'))
  assert.ok(!css.includes('body::after'))
  assert.ok(!css.includes('.sidebarCol'))
  assert.ok(!css.includes('[data-global-panel]'))
  assert.ok(!css.includes('[data-dsh-bottom-panel]'))
  assert.ok(css.includes('--mvt-wp-main-light: none'))
  assert.ok(css.includes('--mvt-wp-fill-filter-light: none'))
  // The default Aurora path never sets a custom blur/veil over the main layer.
  const vars = css.slice(0, css.indexOf('[data-conversation-content] {'))
  assert.match(vars, /--mvt-wp-fill-light: linear-gradient\(rgba\(247,245,253,\.16\),rgba\(247,245,253,\.16\)\),radial-gradient/)
  assert.match(vars, /radial-gradient\(ellipse at 86% 86%/)
  assert.match(vars, /--mvt-wp-main-light: none/)
  assert.ok(!vars.includes('url('))
})

test('boot injections are appended style then body script', () => {
  const rows = bootInjections(DEFAULT_CONFIG)
  assert.equal(rows.length, 2)
  assert.equal(rows[0].kind, 'style')
  assert.equal(rows[1].kind, 'script')
  assert.equal(rows[1].placement, 'body')
  assert.deepEqual(Object.keys(rows[1]).sort(), ['kind', 'placement', 'text'])
})

test('master switch off removes all Miravel first-paint CSS, tokens and boot state', () => {
  const off = { ...DEFAULT_CONFIG, enabled: false, glassTier: 'clear', wallpaperBlur: 80, wallpaperWash: 0 }
  assert.equal(themeCss(off), '')
  assert.equal(bootHeadCss(off), '', 'not even the boot comment or canvas is emitted')
  assert.equal(bootBodyScript(off), '', 'no token inline write or mvt data attributes')
  assert.deepEqual(bootInjections(off), [], 'the Host leaves DSH its own first-paint rows')
  assert.equal(DEFAULT_CONFIG.enabled, true)
})

test('boot script is JSON-safe and contains no closing script sequence', () => {
  const script = bootBodyScript({ ...DEFAULT_CONFIG, glassTier: 'clear', wallpaperBlur: 80, wallpaperWash: 0 })
  assert.ok(!/<\/script/i.test(script))
  assert.ok(!script.includes('\u2028'))
  assert.match(script, /data-ds-dark-theme/)
  assert.match(script, /matchMedia\('\(prefers-color-scheme: dark\)'\)/)
  assert.match(script, /prefers-reduced-transparency: reduce/)
  assert.match(script, /forced-colors: active/)
  for (const name of BOOT_TOKENS) assert.ok(script.includes(JSON.stringify(name)), name)
  assert.ok(script.includes('try {') && script.includes('catch (_)'))
})

test('dark boot writes the eight dark values inline', () => {
  const { written, dataset, attrs, sandbox } = runBoot({ darkAttribute: true })
  const tokens = tokensFor(DEFAULT_CONFIG)
  assert.equal(Object.keys(written).length, 8)
  for (const name of BOOT_TOKENS) assert.equal(written[name], tokens[name].dark, name)
  assert.equal(dataset.mvtTier, 'regular')
  assert.ok(!attrs.has('data-mvt-solid'))
  assert.equal(sandbox.__MIRAVEL_BOOT__.config.glassTier, 'regular')
  assert.deepEqual(Object.keys(sandbox.__MIRAVEL_BOOT__.tokens).sort(), [...BOOT_TOKENS].sort())
})

test('light boot writes light values and tier clear is reflected on html', () => {
  const config = { ...DEFAULT_CONFIG, glassTier: 'clear' }
  const { written, dataset } = runBoot({ config, darkAttribute: false })
  const tokens = tokensFor(config)
  for (const name of BOOT_TOKENS) assert.equal(written[name], tokens[name].light, name)
  assert.equal(dataset.mvtTier, 'clear')
})

test('only a missing ui-theme marker falls back to OS dark mode', () => {
  const fallback = runBoot({ darkAttribute: false, marked: false, mediaDark: true })
  assert.equal(fallback.written['--dsw-alias-bg-base'], '#070C18')
  const explicitLight = runBoot({ darkAttribute: false, marked: true, mediaDark: true })
  assert.equal(explicitLight.written['--dsw-alias-bg-base'], '#F7F5FD')
})

test('reduced transparency makes the boot script record the solid fallback', () => {
  const { attrs } = runBoot({ darkAttribute: true, reduced: true })
  assert.ok(attrs.has('data-mvt-solid'))
})

test('custom slot without a Host file falls back to Aurora with no custom URL', () => {
  const config = { ...DEFAULT_CONFIG, wallpaperLight: 'upload', wallpaperDark: '' }
  const css = bootHeadCss(config, {})
  assert.match(css, /--mvt-wp-main-light: none/)
  assert.match(css, /--mvt-wp-fill-light: linear-gradient\(rgba\(247,245,253,\.16\),rgba\(247,245,253,\.16\)\),radial-gradient/)
  assert.ok(!css.includes('url('))
  assert.ok(themeCss(config, {}).includes('--mvt-wp-main-dark: none'))
})

test('an available custom slot may use only the fixed same-origin local route', () => {
  const config = { ...DEFAULT_CONFIG, wallpaperDark: 'upload' }
  const css = bootHeadCss(config, { dark: { available: true, version: '1234' } })
  assert.match(css, /--mvt-wp-main-dark: linear-gradient\(rgba\(7,12,24,\.86\),rgba\(7,12,24,\.86\)\),url\("\/dsh-theme-miravel\/wallpaper\?slot=dark&v=1234"\)/)
  assert.match(css, /--mvt-wp-fill-filter-dark: blur\(56px\) saturate\(112%\)/)
  assert.match(css, /--mvt-wp-main-filter-dark: blur\(var\(--mvt-wp-blur\)\) saturate\(106%\)/)
  assert.match(css, /--mvt-wp-blur: 32px/)
  assert.match(css, /--mvt-wp-fill-overscan: 144px/)
})
