/**
 * The wallpaper paints behind the main conversation frame (toolbar plus
 * content), the inner conversation stage for embedded conversations, and the
 * expanded right Sidebar. Aurora is the default. Local uploads use a contain
 * main image over a same-image cover blur extension; blur and wash are CSS
 * variables, so moving either slider never re-uploads or decodes the image
 * again.
 */
import { AURORA, DARK, LIGHT, alpha } from './palette.js'
import { DEFAULT_CONFIG, normalizeConfig } from './config.js'

/** The inner stages plus the main-frame backdrop. Never add body/root/left-sidebar here. */
export const STAGE_SELECTORS = Object.freeze([
  '[data-conversation-content]',
  // DSH keeps the right panel mounted off-screen while collapsed (its own
  // children slide away). Its pseudo-elements are not children of that slide,
  // so scope them to the real expanded state or they paint an empty slab.
  '[data-sidebar-right-panel][data-sidebar-right-open]',
])
export const STAGE_JOINED = STAGE_SELECTORS.join(',\n')

/**
 * The main conversation frame spans its toolbar and scroll body. DSH paints the
 * frame's own canvas behind the toolbar, so a transparent glass header there
 * would only blur a flat colour. Paint the active wallpaper on that frame as
 * well; the nested content stage is suppressed for main conversations so the
 * two layers never double their tint. Embedded conversations keep their own
 * content stage, and the right Sidebar remains an independent stage.
 */
export const CONVERSATION_BACKDROP_SELECTOR = '[data-dsh-center-col] div[data-phase]:has([data-conversation-content])'
export const WALLPAPER_PAINT_SELECTORS = Object.freeze([CONVERSATION_BACKDROP_SELECTOR, ...STAGE_SELECTORS])
export const WALLPAPER_ROUTE = '/dsh-theme-miravel/wallpaper'
export const WALLPAPER_UPLOAD_ROUTE = '/dsh-theme-miravel/wallpaper/upload'
export const WALLPAPER_MAX_BYTES = 20 * 1024 * 1024
export const WALLPAPER_OVERSCAN_PX = 144
export const WALLPAPER_FILL_FILTER = 'blur(56px) saturate(112%)'
export const WALLPAPER_MAIN_SATURATION = 'saturate(106%)'

/**
 * Aurora's three light pools over the five-stop gradient. The stops below
 * describe the same pools as MvAstrolabe's blurred circles using only radial
 * gradients. `end` is the transparent stop relative to the farthest corner.
 */
export const AURORA_POOLS = Object.freeze([
  Object.freeze({ name: 'astralPurple', rgb: '172,164,216', opacity: 0.44, x: 0.16, y: 0.18, end: 0.48 }),
  Object.freeze({ name: 'moonlightCyan', rgb: '157,216,219', opacity: 0.44, x: 0.86, y: 0.86, end: 0.50 }),
  Object.freeze({ name: 'amethyst', rgb: '121,113,183', opacity: 0.24, x: 0.78, y: 0.28, end: 0.44 }),
])

/**
 * Sampling the literal pools against dark ink required a more substantial
 * in-region canvas wash than on light. These are the smallest tested alphas
 * that keep every waxed-stop/pool sample at WCAG AA for inkMuted (see
 * scripts/check-contrast.mjs); no ink colour is changed for Aurora.
 */
export const AURORA_WASH = Object.freeze({ light: 0.16, dark: 0.68 })

export function auroraImage(mode) {
  if (mode !== 'light' && mode !== 'dark') throw new TypeError(`unknown color mode ${String(mode)}`)
  const wash = alpha(mode === 'dark' ? DARK.canvas : LIGHT.canvas, AURORA_WASH[mode])
  const washLayer = `linear-gradient(${wash},${wash})`
  const pools = AURORA_POOLS.map(pool =>
    `radial-gradient(ellipse at ${Number((pool.x * 100).toFixed(2))}% ${Number((pool.y * 100).toFixed(2))}%,rgba(${pool.rgb},${pool.opacity}) 0%,rgba(${pool.rgb},0) ${Number((pool.end * 100).toFixed(2))}%)`,
  )
  return [washLayer, ...pools, AURORA[mode]].join(',')
}

export const AURORA_IMAGES = Object.freeze({
  light: auroraImage('light'),
  dark: auroraImage('dark'),
})

export function veilColor(mode, wash) {
  const base = mode === 'dark' ? DARK.canvas : LIGHT.canvas
  return alpha(base, normalizeConfig({ ...DEFAULT_CONFIG, wallpaperWash: wash }).wallpaperWash / 100)
}

/** Stable, traversal-free local URL for one of the two fixed slots. */
export function localWallpaperUrl(slot, version = '') {
  if (slot !== 'light' && slot !== 'dark') throw new TypeError(`unknown wallpaper slot ${String(slot)}`)
  const token = String(version ?? '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 64) || '0'
  return `${WALLPAPER_ROUTE}?slot=${slot}&v=${token}`
}

function availabilityOf(availability, slot) {
  const value = availability !== null && typeof availability === 'object' ? availability[slot] : undefined
  if (typeof value === 'boolean') return { available: value, version: '' }
  if (value !== null && typeof value === 'object') {
    return { available: value.available === true, version: value.version ?? value.mtimeMs ?? value.etag ?? '' }
  }
  return { available: false, version: '' }
}

/**
 * Effective source for one mode at this moment.
 * 'missing' means the config says upload but the Host file is absent/broken;
 * callers paint Aurora for it and the settings page surfaces the warning.
 */
export function slotState(mode, configInput, availability = undefined) {
  const config = normalizeConfig(configInput)
  const requested = mode === 'dark' ? config.wallpaperDark : config.wallpaperLight
  if (requested !== 'upload') return { mode: 'aurora', available: false, version: '' }
  const available = availabilityOf(availability, mode)
  if (!available.available) return { mode: 'missing', available: false, version: '' }
  return { mode: 'custom', available: true, version: available.version }
}

/** All --mvt-wp-* custom properties for the current six-field state. */
export function wallpaperVariables(configInput, availability = undefined) {
  const config = normalizeConfig(configInput)
  const variables = {
    '--mvt-wp-blur': `${config.wallpaperBlur}px`,
    '--mvt-wp-fill-overscan': `${WALLPAPER_OVERSCAN_PX}px`,
    '--mvt-wp-veil-light': veilColor('light', config.wallpaperWash),
    '--mvt-wp-veil-dark': veilColor('dark', config.wallpaperWash),
  }
  for (const mode of ['light', 'dark']) {
    const state = slotState(mode, config, availability)
    if (state.mode === 'custom') {
      const veil = variables[`--mvt-wp-veil-${mode}`]
      const url = localWallpaperUrl(mode, state.version)
      const image = `linear-gradient(${veil},${veil}),url("${url}")`
      variables[`--mvt-wp-fill-${mode}`] = image
      variables[`--mvt-wp-main-${mode}`] = image
      variables[`--mvt-wp-fill-filter-${mode}`] = WALLPAPER_FILL_FILTER
      variables[`--mvt-wp-main-filter-${mode}`] = `blur(var(--mvt-wp-blur)) ${WALLPAPER_MAIN_SATURATION}`
    } else {
      variables[`--mvt-wp-fill-${mode}`] = AURORA_IMAGES[mode]
      variables[`--mvt-wp-main-${mode}`] = 'none'
      variables[`--mvt-wp-fill-filter-${mode}`] = 'none'
      variables[`--mvt-wp-main-filter-${mode}`] = 'none'
    }
  }
  return variables
}

export function wallpaperVariablesCss(configInput, availability = undefined) {
  const variables = wallpaperVariables(configInput, availability)
  const lines = Object.entries(variables).map(([name, value]) => `  ${name}: ${value};`)
  return `html {\n${lines.join('\n')}\n}`
}

function fillPseudo() {
  return `${WALLPAPER_PAINT_SELECTORS.map(selector => `${selector}::before`).join(',\n')}`
}

function mainPseudo() {
  return `${WALLPAPER_PAINT_SELECTORS.map(selector => `${selector}::after`).join(',\n')}`
}

function darkFillPseudo() {
  return `${WALLPAPER_PAINT_SELECTORS.map(selector => `body[data-ds-dark-theme] ${selector}::before`).join(',\n')}`
}

function darkMainPseudo() {
  return `${WALLPAPER_PAINT_SELECTORS.map(selector => `body[data-ds-dark-theme] ${selector}::after`).join(',\n')}`
}

/** Backdrop and stage rules: the main outer frame, inner stages and right Sidebar. */
export function wallpaperCss(configInput, availability = undefined) {
  const config = normalizeConfig(configInput)
  return [
    '/* Stage geometry. The right panel is already absolute; isolation only while open. */',
    '[data-conversation-content] { position: relative; isolation: isolate; }',
    '[data-sidebar-right-panel][data-sidebar-right-open] { isolation: isolate; }',
    '/* Main conversation: one backdrop behind both its toolbar and content. */',
    `${CONVERSATION_BACKDROP_SELECTOR} { position: relative; isolation: isolate; background-color: transparent; }`,
    `${CONVERSATION_BACKDROP_SELECTOR} [data-conversation-content]::before,`,
    `${CONVERSATION_BACKDROP_SELECTOR} [data-conversation-content]::after { display: none; }`,
    '',
    '/* Edge extension (custom: same image cover + fixed blur) or Aurora pools. */',
    `${fillPseudo()} {`,
    '  content: "";',
    '  position: absolute;',
    '  z-index: -1;',
    '  pointer-events: none;',
    '  inset: calc(-1 * var(--mvt-wp-fill-overscan, 144px));',
    '  background-image: var(--mvt-wp-fill-light);',
    '  background-size: cover;',
    '  background-position: center;',
    '  background-repeat: no-repeat;',
    '  filter: var(--mvt-wp-fill-filter-light);',
    '  clip-path: inset(var(--mvt-wp-fill-overscan, 144px));',
    '}',
    `${darkFillPseudo()} {`,
    '  background-image: var(--mvt-wp-fill-dark);',
    '  filter: var(--mvt-wp-fill-filter-dark);',
    '}',
    '',
    '/* Main image: veil stretches, image is contained and centered — never cover. */',
    `${mainPseudo()} {`,
    '  content: "";',
    '  position: absolute;',
    '  z-index: -1;',
    '  pointer-events: none;',
    '  inset: 0;',
    '  background-image: var(--mvt-wp-main-light);',
    '  background-size: 100% 100%, contain;',
    '  background-position: center, center;',
    '  background-repeat: no-repeat, no-repeat;',
    '  filter: var(--mvt-wp-main-filter-light);',
    '}',
    `${darkMainPseudo()} {`,
    '  background-image: var(--mvt-wp-main-dark);',
    '  filter: var(--mvt-wp-main-filter-dark);',
    '}',
    '',
    '/* The open right Sidebar is one continuous glass pane. Tint its wallpaper',
    '   stage up front so gaps in docked content cannot expose a sharp rectangle. */',
    '[data-sidebar-right-panel][data-sidebar-right-open]::after {',
    '  background-image: linear-gradient(var(--mvt-glass-tint), var(--mvt-glass-tint)), var(--mvt-wp-main-light);',
    '  background-size: 100% 100%, 100% 100%, contain;',
    '}',
    'body[data-ds-dark-theme] [data-sidebar-right-panel][data-sidebar-right-open]::after {',
    '  background-image: linear-gradient(var(--mvt-glass-tint), var(--mvt-glass-tint)), var(--mvt-wp-main-dark);',
    '}',
    '',
    '@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {',
    `  ${fillPseudo()},`,
    `  ${mainPseudo()} { display: none; }`,
    '}',
    '@media (forced-colors: active) {',
    `  ${fillPseudo()},`,
    `  ${mainPseudo()} { display: none; background-image: none; }`,
    '}',
    '',
    `/* wash=${config.wallpaperWash}; blur=${config.wallpaperBlur}px; Aurora ignores both. */`,
  ].join('\n')
}
