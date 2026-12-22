/**
 * Prism glass: two tiers, three inherited-token anchors, and the content panes
 * the user explicitly added to the glass set.
 *
 * Tier selection is pure CSS through html[data-mvt-tier] + the DSH dark-mode
 * body attribute. The tint variables are deliberately scoped: only the three
 * anchors rebind DSH's inherited token, so ordinary content stays opaque.
 * Additional panes receive direct tint/blur rules by stable semantic attribute.
 */
import { GLASS } from './palette.js'
import { normalizeConfig } from './config.js'
import { chromeCss } from './chrome.js'

export const GLASS_ANCHORS = Object.freeze([
  '[data-composer-card]',
  // DSH leaves the panel's dockkit surface mounted when the column is
  // collapsed. backdrop-filter still paints there, so glass must follow the
  // expanded state; otherwise it blurs half the conversation and its aside.
  '[data-sidebar-right-panel][data-sidebar-right-open]',
  '[role="dialog"][aria-modal="true"]',
])

/** Panes added to the glass set at the user's request. */
export const GLASS_PANELS = Object.freeze([
  '[data-cm-sidebar-card]', // dsh-cost-meter billing card in the left sidebar
  '[data-message-bubble]', // user conversation bubbles
  '[data-changed-files]', // "Edited N files" card in the conversation
  '[data-presented-file]', // presented output/file cards in the conversation
  '[data-session-panel]', // right-hand environment / context session panel
  // Only the conversation toolbar has a wallpaper-painted backdrop. DSH's
  // other window-drag headers (for example the Plugin Manager page bar) sit
  // over the opaque canvas, where a light tint reads as a solid white slab.
  '[data-dsh-center-col] header[data-window-drag]',
  'dialog.cm-display-dialog', // dsh-cost-meter's enlarged display editor opened from Settings
])

/** DSH settings fields: native text-entry controls, textareas and selects. */
export const GLASS_FIELDS = Object.freeze([
  '[data-shortcut-modal="settings"] input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="hidden"], [type="button"], [type="submit"], [type="reset"], [type="image"], [type="color"])',
  '[data-shortcut-modal="settings"] textarea',
  '[data-shortcut-modal="settings"] select',
])

/** Menus built on DSH's shared MenuSurface material. */
export const GLASS_MENUS = Object.freeze([
  '[data-menu-material="translucent"]',
])

export const GLASS_SETTINGS_SCOPE = '[data-shortcut-modal="settings"]'

/**
 * Opaque neutral fills used throughout the settings contents. Within the
 * settings dialog only, retint cards, compact controls and selected states with
 * their own translucent materials. Accent fills (primary buttons, switches and
 * checkmarks) stay solid so action and state remain unambiguous.
 */
export const GLASS_SETTINGS_MATERIALS = Object.freeze({
  surface: Object.freeze([
    '--dsw-alias-settings-card-fill', // native settings cards
    '--dsw-alias-bg-layer-1', // Miravel wallpaper cards + dsh-cost-meter cards and notice
  ]),
  control: Object.freeze([
    '--dsw-alias-bg-base', // sidebar-card settings' select-like trigger
    '--dsw-alias-bg-layer-3', // inline banners and progress tracks
    '--dsw-alias-bg-module-platform', // selectors, theme choices, steppers and compact cards
    '--dsw-alias-button-elevated-fill', // dsh-cost-meter compact action buttons
  ]),
  selected: Object.freeze([
    '--dsw-alias-appearance-selected-fill', // selected appearance tile
    '--dsw-specific-sidebar-nav-item-active', // active settings navigation row
  ]),
})

/**
 * dsh-cost-meter normally paints this section from the dialog token but
 * forces the relative colour's alpha to 1. Inside Settings, reveal the
 * dialog's own glass instead of leaving an opaque slab over it.
 */
export const GLASS_TRANSPARENT_SECTIONS = Object.freeze([
  `${GLASS_SETTINGS_SCOPE} .cm-section`,
])

/**
 * DSH's dockkit tab host fills its box with --dsw-alias-bg-base. Inside the
 * open right Sidebar that token is the glass tint, while the wallpaper stage
 * also carries the tint once across the whole panel. Clear the pane's copy so
 * the entire frosted panel stays continuous, including when its content uses
 * a different width. Hidden/closed panels never match this selector.
 */
export const GLASS_RIGHT_SIDEBAR_PANE = '[data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface] [data-dockkit-host="dock"] > [data-dockkit-pane]'

/**
 * DSH's active-phase rule outranks a simple attribute selector and fades the
 * composer seat to opaque --dsw-alias-bg-base. Repeat its semantic attribute
 * (as with the cost-meter card) to clear that paint without `!important`.
 */
export const GLASS_COMPOSER_SEAT = '[data-composer-seat][data-conversation-region="composer"][data-composer-seat]'

export const GLASS_SURFACES = Object.freeze([
  '[data-composer-card]',
  '[data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface]',
  '[role="dialog"][aria-modal="true"]',
  ...GLASS_PANELS,
  ...GLASS_FIELDS,
])

const MASK_LAYER = '@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))'
// A hover still tinted with the current tier, with a little of DSH's primary
// interaction colour added so the control remains visibly interactive.
const GLASS_HOVER_TINT = 'color-mix(in srgb, var(--mvt-glass-tint) 88%, var(--dsw-alias-state-business-primary))'
// dsh-cost-meter paints its summary card via the high-specificity selector
// `body .cm-footer-stack.summary:not(.rail)`. Repeating the semantic attribute
// beats that without `!important` and also covers its other display modes.
const BOOSTED_PANELS = new Map([
  ['[data-cm-sidebar-card]', '[data-cm-sidebar-card][data-cm-sidebar-card][data-cm-sidebar-card]'],
])

function glassTarget(selector) {
  return `html body ${BOOSTED_PANELS.get(selector) ?? selector}`
}

function glassVariables() {
  const { regular, clear } = GLASS
  return [
    'html {',
    `  --mvt-glass-tint: ${regular.light.tint};`,
    `  --mvt-glass-filter: ${regular.light.filter};`,
    '  --mvt-glass-solid: #FFFEFF;',
    '}',
    'html[data-mvt-tier="clear"] {',
    `  --mvt-glass-tint: ${clear.light.tint};`,
    `  --mvt-glass-filter: ${clear.light.filter};`,
    '}',
    'body[data-ds-dark-theme] {',
    `  --mvt-glass-tint: ${regular.dark.tint};`,
    `  --mvt-glass-filter: ${regular.dark.filter};`,
    '  --mvt-glass-solid: #101627;',
    '}',
    'html[data-mvt-tier="clear"] body[data-ds-dark-theme] {',
    `  --mvt-glass-tint: ${clear.dark.tint};`,
    `  --mvt-glass-filter: ${clear.dark.filter};`,
    '}',
  ].join('\n')
}

function glassAnchors() {
  return [
    '/* Scoped tint rebinds: these custom properties inherit only inside the anchor. */',
    '[data-composer-card] { --dsw-specific-input-major: var(--mvt-glass-tint); }',
    '[data-sidebar-right-panel][data-sidebar-right-open] { --dsw-alias-bg-base: var(--mvt-glass-tint); }',
    '[role="dialog"][aria-modal="true"] { --dsw-alias-bg-layer-2: var(--mvt-glass-tint); }',
    '/* The right Sidebar tint is painted once by its wallpaper stage. */',
    `${glassTarget(GLASS_RIGHT_SIDEBAR_PANE)} { background-color: transparent; }`,
    '/* DSH fades its composer seat into an opaque canvas. Over the wallpaper that',
    '   reads as a bright rectangle behind the glass card. Keep only the card paint. */',
    `${glassTarget(GLASS_COMPOSER_SEAT)} { background-image: none; }`,
    '',
    '/* Settings keeps the dialog glass through its cards and compact controls.',
    '   These aliases build on the active Regular/Clear and light/dark tint, then',
    '   feed only neutral DSH tokens already scoped inside the settings dialog. */',
    `${GLASS_SETTINGS_SCOPE} {`,
    '  --mvt-settings-surface: color-mix(in srgb, var(--mvt-glass-tint) 80%, transparent);',
    '  --mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-tint));',
    '  --mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-tint));',
    ...Object.entries(GLASS_SETTINGS_MATERIALS).flatMap(([kind, tokens]) =>
      tokens.map(token => `  ${token}: var(--mvt-settings-${kind});`)),
    '}',
    `/* A single quiet rule separates the navigation column from settings content. */`,
    `${GLASS_SETTINGS_SCOPE} > nav { border-inline-end: 1px solid var(--dsw-alias-border-l2); }`,
    '',
    '/* User-requested additional panes: tint the painted layer directly. */',
    ...GLASS_PANELS.map(selector => `${glassTarget(selector)} { background-color: var(--mvt-glass-tint); }`),
    ...GLASS_FIELDS.map(selector => `${glassTarget(selector)} { background-color: var(--mvt-glass-tint); }`),
    ...GLASS_TRANSPARENT_SECTIONS.map(selector => `${glassTarget(selector)} { background-color: transparent; }`),
    // ChangedFiles sets --changes-fill on its root; keep its header transparent
    // over the root pane and keep a tinted (not opaque surface) hover.
    `html [data-changed-files] { --changes-fill: transparent; --changes-hover: ${GLASS_HOVER_TINT}; }`,
    // Deliverables define --deliverable-* on their row root and paint the file
    // card through them. Rebind there so its normal and hover states stay glass.
    `html [data-presented-files-row] { --deliverable-fill: var(--mvt-glass-tint); --deliverable-hover: ${GLASS_HOVER_TINT}; }`,
    '',
    '/* DSH shared menus already own a backdrop-filtered material child. Retint it on the',
    '   material owner (not on the outer panel) so the active Prism tier and scheme apply. */',
    ...GLASS_MENUS.map(selector => `${selector} { --dsw-menu-surface-fill: var(--mvt-glass-tint); --dsw-menu-backdrop-filter: var(--mvt-glass-filter); }`),
    '/* On macOS DSH places an opaque native-vibrancy backing behind MenuSurface.',
    '   Hide that backing so Prism glass actually blurs the page content behind a menu. */',
    "html[data-platform='darwin'] body [data-menu-backing] { display: none; }",
    '',
    '/* Blur only where the engine supports backdrop-filter; otherwise tint remains. */',
    `${MASK_LAYER} {`,
    ...GLASS_SURFACES.flatMap(selector => [
      `  ${selector} {`,
      '    backdrop-filter: var(--mvt-glass-filter);',
      '    -webkit-backdrop-filter: var(--mvt-glass-filter);',
      '  }',
    ]),
    '}',
  ].join('\n')
}

function accessibleFallback() {
  return [
    '@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {',
    '  [data-composer-card] {',
    '    --dsw-specific-input-major: var(--mvt-glass-solid);',
    '    backdrop-filter: none;',
    '    -webkit-backdrop-filter: none;',
    '  }',
    '  [data-sidebar-right-panel][data-sidebar-right-open] { --dsw-alias-bg-base: var(--mvt-glass-solid); }',
    '  [data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface] {',
    '    backdrop-filter: none;',
    '    -webkit-backdrop-filter: none;',
    '  }',
    `  ${glassTarget(GLASS_RIGHT_SIDEBAR_PANE)} { background-color: var(--mvt-glass-solid); }`,
    '  [role="dialog"][aria-modal="true"] {',
    '    --dsw-alias-bg-layer-2: var(--mvt-glass-solid);',
    '    backdrop-filter: none;',
    '    -webkit-backdrop-filter: none;',
    '  }',
    // Settings cards and controls normally stack a second tinted layer inside
    // the modal; fall back to opaque tokens without any extra backdrop filter.
    `  ${GLASS_SETTINGS_SCOPE} {`,
    '    --mvt-settings-surface: var(--mvt-glass-solid);',
    '    --mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-solid));',
    '    --mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-solid));',
    '  }',
    // Keep hover highlights on the opaque fallback without replacing the pane.
    '  html [data-changed-files] { --changes-fill: transparent; --changes-hover: var(--dsw-alias-interactive-bg-hover); }',
    '  html [data-presented-files-row] { --deliverable-fill: var(--mvt-glass-solid); --deliverable-hover: var(--mvt-glass-solid); }',
    ...GLASS_PANELS.flatMap(selector => [
      `  ${glassTarget(selector)} {`,
      '    background-color: var(--mvt-glass-solid);',
      '    backdrop-filter: none;',
      '    -webkit-backdrop-filter: none;',
      '  }',
    ]),
    ...GLASS_FIELDS.flatMap(selector => [
      `  ${glassTarget(selector)} {`,
      '    background-color: var(--mvt-glass-solid);',
      '    backdrop-filter: none;',
      '    -webkit-backdrop-filter: none;',
      '  }',
    ]),
    ...GLASS_MENUS.map(selector => `  ${selector} { --dsw-menu-surface-fill: var(--mvt-glass-solid); --dsw-menu-backdrop-filter: none; }`),
    '}',
    '@media (forced-colors: active) {',
    `  ${GLASS_SETTINGS_SCOPE} {`,
    '    --mvt-settings-surface: var(--mvt-glass-solid);',
    '    --mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-solid));',
    '    --mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-solid));',
    '  }',
    ...GLASS_SURFACES.flatMap(selector => [
      `  ${selector} {`,
      '    backdrop-filter: none;',
      '    -webkit-backdrop-filter: none;',
      '  }',
    ]),
    `  ${glassTarget(GLASS_RIGHT_SIDEBAR_PANE)} { background-color: var(--mvt-glass-solid); }`,
    ...GLASS_MENUS.map(selector => `  ${selector} { --dsw-menu-surface-fill: var(--mvt-glass-solid); --dsw-menu-backdrop-filter: none; }`),
    '}',
  ].join('\n')
}

/** Glass variables, scoped anchors, additional panes, blur gate and fallbacks. */
export function glassCss() {
  return [glassVariables(), glassAnchors(), accessibleFallback()].join('\n\n')
}

/** The opaque document canvas: the only global background this theme paints. */
export function canvasCss() {
  return [
    'html { background-color: #F7F5FD; }',
    'html:has(body[data-ds-dark-theme]) { background-color: #070C18; }',
    'body { background-color: #F7F5FD; }',
    'body[data-ds-dark-theme] { background-color: #070C18; }',
  ].join('\n')
}

/**
 * CSS owned by the client theme (first-frame boot uses the same builder plus
 * the wallpaper stage). The config argument is accepted to make the invariant
 * explicit: tier changes the CSS custom property selection, never token data.
 */
export function baseThemeCss(config = undefined) {
  normalizeConfig(config) // validate the caller passed a config-shaped value
  return [canvasCss(), glassCss(), chromeCss()].join('\n\n')
}
