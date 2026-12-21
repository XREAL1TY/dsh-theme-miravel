/**
 * First-paint rows injected after ui-theme's own prepended rows.
 *
 * The head style contains the solid canvas, the two-stage Aurora/custom CSS,
 * the solid left sidebar, the glass anchors and user-added glass panes. The body script reads
 * ui-theme's resolved body attribute (never the preference attribute), writes
 * the eight critical tokens inline, and records the tier/accessibility state.
 * Every embedded string is JSON-safe; stylesheet values come from constants or
 * numeric validation only.
 */
import { baseThemeCss } from './glass.js'
import { normalizeConfig } from './config.js'
import { BOOT_TOKENS, tokensFor } from './tokens.js'
import { wallpaperCss, wallpaperVariablesCss } from './wallpaper.js'

/** Complete client stylesheet: canvas + glass + wallpaper variables + stages. */
export function themeCss(configInput, availability = undefined) {
  const config = normalizeConfig(configInput)
  if (!config.enabled) return ''
  return [
    baseThemeCss(config),
    wallpaperVariablesCss(config, availability),
    wallpaperCss(config, availability),
  ].join('\n\n')
}

/** The minimal critical style row (the shared builder keeps boot/client identical). */
export function bootHeadCss(configInput, availability = undefined) {
  const css = themeCss(configInput, availability)
  return css === '' ? '' : `/* dsh-theme-miravel:boot */\n${css}`
}

/** Serialize one value for an inline script without allowing a closing tag. */
function scriptValue(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
}

/**
 * Body script: choose the actual scheme from DSH's resolved body attribute.
 * If ui-theme's boot marker is absent, fall back to the OS media query.
 */
export function bootBodyScript(configInput, availability = undefined) {
  const config = normalizeConfig(configInput)
  // With the master switch off the Host emits no Miravel boot rows at all,
  // so DSH's own first-paint palette remains the only one on the wire.
  if (!config.enabled) return ''
  const tokens = tokensFor(config)
  const pairs = {}
  for (const name of BOOT_TOKENS) {
    if (tokens[name] === undefined) throw new Error(`boot token missing from overlay: ${name}`)
    pairs[name] = { light: tokens[name].light, dark: tokens[name].dark }
  }
  const normalizedAvailability = {}
  for (const slot of ['light', 'dark']) {
    const value = availability?.[slot]
    const available = typeof value === 'boolean' ? value : value?.available === true
    normalizedAvailability[slot] = {
      available,
      version: available ? String(value?.version ?? value?.mtimeMs ?? '') : '',
    }
  }
  const serialized = scriptValue({
    tokens: pairs,
    config,
    availability: normalizedAvailability,
  })
  return `(() => {
  try {
    const body = document.body
    if (!body) return
    const root = document.documentElement
    const boot = ${serialized}
    globalThis.__MIRAVEL_BOOT__ = boot
    const marked = root.hasAttribute('data-ds-theme-source')
    const systemDark = !marked && typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
    const dark = body.hasAttribute('data-ds-dark-theme') || systemDark
    for (const [name, value] of Object.entries(boot.tokens)) body.style.setProperty(name, dark ? value.dark : value.light)
    root.dataset.mvtTier = boot.config.glassTier
    const reduced = typeof matchMedia === 'function' && (
      matchMedia('(prefers-reduced-transparency: reduce)').matches ||
      matchMedia('(prefers-contrast: more)').matches ||
      matchMedia('(forced-colors: active)').matches
    )
    if (reduced) root.setAttribute('data-mvt-solid', '')
    else root.removeAttribute('data-mvt-solid')
  } catch (_) {
    /* A first-paint enhancement must never prevent the shell from booting. */
  }
})()`
}

/** Rows appended (not prepended) after ui-theme's head/body injections. */
export function bootInjections(configInput, availability = undefined) {
  const config = normalizeConfig(configInput)
  if (!config.enabled) return []
  return [
    { kind: 'style', text: bootHeadCss(config, availability) },
    { kind: 'script', placement: 'body', text: bootBodyScript(config, availability) },
  ]
}
