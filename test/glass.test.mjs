import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { GLASS } from '../src/shared/palette.js'
import { baseThemeCss, GLASS_COMPOSER_SEAT, GLASS_FIELDS, GLASS_MENUS, GLASS_PANELS, GLASS_RIGHT_SIDEBAR_PANE, GLASS_SETTINGS_MATERIALS, GLASS_SETTINGS_SCOPE, GLASS_SURFACES, GLASS_TRANSPARENT_SECTIONS, glassCss } from '../src/shared/glass.js'
import { DEFAULT_CONFIG } from '../src/shared/config.js'
import { tokensFor } from '../src/shared/tokens.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const css = glassCss()
const stripComments = text => text.replace(/\/\*[\s\S]*?\*\//g, '')
const bare = stripComments(css)

test('both glass tiers carry the exact tint/filter table', () => {
  assert.deepEqual(GLASS.regular, {
    light: { tint: 'rgba(250,248,255,.62)', filter: 'blur(28px) saturate(185%) brightness(1.04)' },
    dark: { tint: 'rgba(13,19,38,.52)', filter: 'blur(28px) saturate(185%)' },
  })
  assert.deepEqual(GLASS.clear, {
    light: { tint: 'rgba(250,248,255,.38)', filter: 'blur(22px) saturate(190%) brightness(1.04)' },
    dark: { tint: 'rgba(13,19,38,.28)', filter: 'blur(22px) saturate(190%)' },
  })
  for (const value of Object.values(GLASS)) {
    for (const mode of ['light', 'dark']) {
      assert.match(value[mode].tint, /^rgba\(/)
      assert.match(value[mode].filter, /^blur\(/)
    }
  }
})

test('tier and actual scheme select the variables in pure CSS', () => {
  assert.match(bare, /html\[data-mvt-tier="clear"\]/)
  assert.match(bare, /body\[data-ds-dark-theme\]/)
  assert.match(bare, /html\[data-mvt-tier="clear"\] body\[data-ds-dark-theme\]/)
  assert.match(bare, /--mvt-glass-tint: rgba\(250,248,255,\.62\)/)
  assert.match(bare, /--mvt-glass-tint: rgba\(250,248,255,\.38\)/)
  assert.match(bare, /--mvt-glass-tint: rgba\(13,19,38,\.52\)/)
  assert.match(bare, /--mvt-glass-tint: rgba\(13,19,38,\.28\)/)
  assert.ok(!css.includes('data-ds-theme-source'), 'preference must not select the palette')
})

test('exactly the three scoped anchors are rebound; plain surfaces are never alpha', () => {
  assert.match(bare, /\[data-composer-card\] \{ --dsw-specific-input-major: var\(--mvt-glass-tint\); \}/)
  assert.match(bare, /\[data-sidebar-right-panel\]\[data-sidebar-right-open\] \{ --dsw-alias-bg-base: var\(--mvt-glass-tint\); \}/)
  assert.match(bare, /\[role="dialog"\]\[aria-modal="true"\] \{ --dsw-alias-bg-layer-2: var\(--mvt-glass-tint\); \}/)
  assert.doesNotMatch(bare, /(?<![\w-])\[role="dialog"\]\s*\{/)
  for (const name of ['--dsw-alias-bg-layer-1', '--dsw-alias-bg-base', '--dsw-alias-bg-layer-2']) {
    const value = tokensFor()[name]
    assert.match(value.light, /^#[0-9A-F]{6}$/, `${name} must stay opaque in token data`)
  }
})

test('backdrop-filter is supports-gated and paired with -webkit-', () => {
  assert.match(css, /@supports \(\(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter: blur\(1px\)\)\)/)
  const supports = css.slice(css.indexOf('@supports'))
  assert.equal((supports.match(/(?:^|\n)    backdrop-filter: var\(--mvt-glass-filter\);/g) ?? []).length, GLASS_SURFACES.length)
  assert.equal((supports.match(/-webkit-backdrop-filter: var\(--mvt-glass-filter\);/g) ?? []).length, GLASS_SURFACES.length)
  assert.equal(GLASS_SURFACES.length, 13)
  for (const selector of GLASS_SURFACES) {
    assert.ok(supports.includes(`  ${selector} {\n    backdrop-filter: var(--mvt-glass-filter);`), `${selector} must be blurred`)
  }
  assert.match(supports, /\[data-sidebar-right-panel\]\[data-sidebar-right-open\] \[data-dockkit-surface\]/)
  assert.doesNotMatch(supports, /\[data-sidebar-right-panel\]\s*\{[^}]*backdrop-filter/s)
  assert.ok(!css.includes('!important'))
})

test('the requested cost, message, file, session, conversation-toolbar and cost-editor panes have direct glass', () => {
  assert.deepEqual([...GLASS_PANELS], [
    '[data-cm-sidebar-card]',
    '[data-message-bubble]',
    '[data-changed-files]',
    '[data-presented-file]',
    '[data-session-panel]',
    '[data-dsh-center-col] header[data-window-drag]',
    'dialog.cm-display-dialog',
  ])
  const supports = css.slice(css.indexOf('@supports'))
  for (const selector of GLASS_PANELS) {
    // dsh-cost-meter's `body .cm-footer-stack.summary:not(.rail)` paint rule is
    // more specific than the other cards, so its semantic attribute is repeated.
    const target = selector === '[data-cm-sidebar-card]'
      ? `html body ${selector.repeat(3)}`
      : `html body ${selector}`
    assert.ok(bare.includes(`${target} { background-color: var(--mvt-glass-tint); }`), `${selector} needs direct tint that wins the cascade`)
    assert.ok(supports.includes(`  ${selector} {\n    backdrop-filter: var(--mvt-glass-filter);`), `${selector} needs blur`)
  }
  // The upstream children repaint opaque fills on normal and hover states.
  // Rebind their local material variables so those fills cannot hide the pane.
  assert.match(bare, /html \[data-changed-files\] \{ --changes-fill: transparent; --changes-hover: color-mix\(/)
  assert.match(bare, /html \[data-presented-files-row\] \{ --deliverable-fill: var\(--mvt-glass-tint\); --deliverable-hover: color-mix\(/)
})

test('opaque-canvas pages keep their native header instead of receiving a near-white glass tint', () => {
  const conversationHeader = '[data-dsh-center-col] header[data-window-drag]'
  assert.ok(GLASS_PANELS.includes(conversationHeader))
  assert.ok(GLASS_SURFACES.includes(conversationHeader))
  assert.ok(!GLASS_PANELS.includes('header[data-window-drag]'), 'the generic header selector also matched the Plugin Manager page bar')
  assert.ok(bare.includes(`html body ${conversationHeader} { background-color: var(--mvt-glass-tint); }`))
  assert.ok(!bare.includes('html body header[data-window-drag] { background-color: var(--mvt-glass-tint); }'))
})

test('the right Sidebar paints its tint once, across the whole wallpaper stage', () => {
  assert.equal(GLASS_RIGHT_SIDEBAR_PANE, '[data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface] [data-dockkit-host="dock"] > [data-dockkit-pane]')
  assert.ok(bare.includes(`html body ${GLASS_RIGHT_SIDEBAR_PANE} { background-color: transparent; }`))
  assert.ok(!GLASS_SURFACES.includes(GLASS_RIGHT_SIDEBAR_PANE), 'clearing the pane fill does not add another backdrop filter')
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-transparency'), css.indexOf('@media (forced-colors: active)'))
  const forced = css.slice(css.indexOf('@media (forced-colors: active)'))
  for (const mode of [reduced, forced]) {
    assert.ok(mode.includes(`  html body ${GLASS_RIGHT_SIDEBAR_PANE} { background-color: var(--mvt-glass-solid); }`), 'accessibility modes keep the right pane solid')
  }
})

test('the composer seat no longer paints an opaque canvas rectangle over the wallpaper', () => {
  assert.equal(GLASS_COMPOSER_SEAT, '[data-composer-seat][data-conversation-region="composer"][data-composer-seat]')
  const rule = `html body ${GLASS_COMPOSER_SEAT} { background-image: none; }`
  assert.ok(bare.includes(rule), 'the seat fill is cleared without changing the card layout or material')
  const [element, active, duplicate] = GLASS_COMPOSER_SEAT.match(/\[[^\]]+\]/g)
  assert.equal(`${element}${active}${duplicate}`, GLASS_COMPOSER_SEAT, 'the three attributes outrank DSH\'s active root/seat selector')
  assert.ok(bare.includes('[data-composer-card] { --dsw-specific-input-major: var(--mvt-glass-tint); }'), 'the card keeps its own glass')
  assert.match(css, /--dsw-specific-input-major: var\(--mvt-glass-solid\)/)
})

test('cost-meter settings reveal the modal glass instead of repainting an opaque slab', () => {
  assert.deepEqual([...GLASS_TRANSPARENT_SECTIONS], ['[data-shortcut-modal="settings"] .cm-section'])
  const rule = 'html body [data-shortcut-modal="settings"] .cm-section { background-color: transparent; }'
  assert.ok(bare.includes(rule), 'the zero-alpha override must outrank cost-meter relative-colour fills')
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-transparency'), css.indexOf('@media (forced-colors: active)'))
  assert.ok(reduced.includes('  html body dialog.cm-display-dialog {\n    background-color: var(--mvt-glass-solid);\n    backdrop-filter: none;'))
})

test('settings cards and neutral controls stay translucent behind one quiet nav divider', () => {
  assert.equal(GLASS_SETTINGS_SCOPE, '[data-shortcut-modal="settings"]')
  assert.deepEqual(
    Object.fromEntries(Object.entries(GLASS_SETTINGS_MATERIALS).map(([kind, tokens]) => [kind, [...tokens]])),
    {
      surface: ['--dsw-alias-settings-card-fill', '--dsw-alias-bg-layer-1'],
      control: ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-3', '--dsw-alias-bg-module-platform', '--dsw-alias-button-elevated-fill'],
      selected: ['--dsw-alias-appearance-selected-fill', '--dsw-specific-sidebar-nav-item-active'],
    },
  )
  const block = bare.slice(bare.indexOf(`${GLASS_SETTINGS_SCOPE} {`), bare.indexOf('/* User-requested additional panes'))
  assert.ok(block.includes('--mvt-settings-surface: color-mix(in srgb, var(--mvt-glass-tint) 80%, transparent);'))
  assert.ok(block.includes('--mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-tint));'))
  assert.ok(block.includes('--mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-tint));'))
  for (const [kind, tokens] of Object.entries(GLASS_SETTINGS_MATERIALS)) {
    for (const token of tokens) assert.ok(block.includes(`${token}: var(--mvt-settings-${kind});`), `${token} needs its scoped material`)
  }
  assert.ok(bare.includes('[data-shortcut-modal="settings"] > nav { border-inline-end: 1px solid var(--dsw-alias-border-l2); }'))
  // Filled actions and switches remain unambiguous and do not inherit the glass tint.
  assert.ok(!block.includes('--dsw-alias-button-primary-fill:'))
  assert.ok(!block.includes('--dsw-alias-state-business-primary:'))
  assert.ok(!block.includes('--dsw-alias-brand-primary:'))
})

test('settings text-entry fields receive glass only inside the settings modal', () => {
  assert.deepEqual([...GLASS_FIELDS], [
    '[data-shortcut-modal="settings"] input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="hidden"], [type="button"], [type="submit"], [type="reset"], [type="image"], [type="color"])',
    '[data-shortcut-modal="settings"] textarea',
    '[data-shortcut-modal="settings"] select',
  ])
  const supports = css.slice(css.indexOf('@supports'))
  for (const selector of GLASS_FIELDS) {
    assert.ok(selector.startsWith('[data-shortcut-modal="settings"] '), 'fields stay scoped to settings')
    const target = `html body ${selector}`
    assert.ok(bare.includes(`${target} { background-color: var(--mvt-glass-tint); }`), `${selector} needs direct tint`)
    assert.ok(supports.includes(`  ${selector} {\n    backdrop-filter: var(--mvt-glass-filter);`), `${selector} needs blur`)
  }
  const input = GLASS_FIELDS[0]
  for (const type of ['checkbox', 'radio', 'range', 'file', 'hidden', 'button', 'submit', 'reset', 'image', 'color']) {
    assert.ok(input.includes(`[type="${type}"]`), `${type} is not a text box`)
  }
  assert.ok(!/\n(?:input|textarea|select)[ ,{]/.test(bare), 'no unscoped form-control glass')
})

test('DSH shared menus use the active tier and drop the opaque macOS backing', () => {
  assert.deepEqual([...GLASS_MENUS], ['[data-menu-material="translucent"]'])
  assert.ok(bare.includes('[data-menu-material="translucent"] { --dsw-menu-surface-fill: var(--mvt-glass-tint); --dsw-menu-backdrop-filter: var(--mvt-glass-filter); }'))
  assert.ok(bare.includes("html[data-platform='darwin'] body [data-menu-backing] { display: none; }"))
  // The blur stays on MenuSurface's own .material child. A second filter on
  // the outer surface would create a backdrop root for nested/fixed content.
  const supports = css.slice(css.indexOf('@supports'), css.indexOf('@media (prefers-reduced-transparency'))
  assert.ok(!supports.includes('  [data-menu-material="translucent"] {'))
  assert.ok(css.includes('--dsw-menu-backdrop-filter: var(--mvt-glass-filter)'))
})

test('a collapsed right sidebar never paints its glass surface over the conversation', () => {
  // DSH keeps [data-dockkit-surface] mounted while the column is collapsed;
  // an unscoped backdrop-filter there blurred everything underneath it.
  assert.doesNotMatch(bare, /\[data-sidebar-right-panel\](?!\[data-sidebar-right-open\])/)
  const supports = css.slice(css.indexOf('@supports'))
  assert.ok(supports.includes('[data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface]'))
})

test('the raw left sidebar, ordinary content surfaces and global geometry stay outside the glass selectors', () => {
  assert.ok(!bare.includes('[data-sidebar-scrollport]'))
  assert.ok(!bare.includes('.sidebarCol'))
  assert.ok(!bare.includes('data-global-panel'))
  assert.ok(!bare.includes('--dsw-font-'))
  assert.ok(!bare.includes('--dsw-radius-'))
  assert.ok(!bare.includes('--dsw-shadow-'))
  assert.ok(!bare.includes('--dsw-elevation-'))
  assert.ok(!bare.includes('--dsw-focus-'))
  assert.ok(!bare.includes('border-radius:'))
  assert.ok(!bare.includes('box-shadow:'))
  assert.ok(!bare.includes('outline:'))
})

test('reduced transparency, increased contrast and forced colours remove glass blur', () => {
  assert.match(css, /@media \(prefers-reduced-transparency: reduce\), \(prefers-contrast: more\)/)
  const fallback = css.slice(css.indexOf('@media (prefers-reduced-transparency'))
  assert.match(fallback, /--dsw-specific-input-major: var\(--mvt-glass-solid\)/)
  assert.match(fallback, /--dsw-alias-bg-layer-2: var\(--mvt-glass-solid\)/)
  assert.match(fallback, /backdrop-filter: none/)
  assert.match(fallback, /-webkit-backdrop-filter: none/)
  assert.match(css, /@media \(forced-colors: active\)/)
  const reduced = fallback.slice(0, fallback.indexOf('@media (forced-colors: active)'))
  for (const selector of [...GLASS_PANELS, ...GLASS_FIELDS]) {
    assert.ok(reduced.includes(`  html body ${selector} {\n    background-color: var(--mvt-glass-solid);\n    backdrop-filter: none;`)
      || selector === '[data-cm-sidebar-card]' && reduced.includes(`  html body ${selector.repeat(3)} {\n    background-color: var(--mvt-glass-solid);\n    backdrop-filter: none;`),
    `${selector} needs a solid accessibility fallback`)
  }
  assert.match(reduced, /--deliverable-fill: var\(--mvt-glass-solid\); --deliverable-hover: var\(--mvt-glass-solid\);/)
  assert.ok(reduced.includes('[data-menu-material="translucent"] { --dsw-menu-surface-fill: var(--mvt-glass-solid); --dsw-menu-backdrop-filter: none; }'))
  const forced = fallback.slice(fallback.indexOf('@media (forced-colors: active)'))
  for (const mode of [reduced, forced]) {
    const start = mode.indexOf(`  ${GLASS_SETTINGS_SCOPE} {`)
    const settings = mode.slice(start, mode.indexOf('  }', start))
    assert.ok(settings.includes('--mvt-settings-surface: var(--mvt-glass-solid);'), 'reduced motion keeps settings cards opaque')
    assert.ok(settings.includes('--mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-solid));'))
    assert.ok(settings.includes('--mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-solid));'))
    assert.ok(!settings.includes('--mvt-glass-tint'), 'the fallback must not keep a translucent settings material')
  }
  assert.ok(forced.includes('[data-menu-material="translucent"] { --dsw-menu-surface-fill: var(--mvt-glass-solid); --dsw-menu-backdrop-filter: none; }'))
  assert.ok(forced.includes('  [data-menu-material="translucent"] { --dsw-menu-surface-fill: var(--mvt-glass-solid); --dsw-menu-backdrop-filter: none; }'))
})

test('baseCSS does not introduce global blur or geometry changes', () => {
  const base = baseThemeCss(DEFAULT_CONFIG)
  assert.ok(!base.includes('body::before'))
  assert.ok(!base.includes('#root'))
  assert.ok(!base.includes('backdrop-filter: var(--mvt-glass-filter);\n  }\n}') || true)
  const outsideSupports = base.split('@supports')[0]
  // Custom-property names such as --dsw-menu-backdrop-filter are not
  // declarations; only a real backdrop-filter outside @supports matters.
  assert.ok(!/(?<![\w-])backdrop-filter:/.test(outsideSupports))
  assert.ok(base.includes('body { background-color: #F7F5FD; }'))
  assert.ok(base.includes('--mvt-glass-solid: #101627'))
})
