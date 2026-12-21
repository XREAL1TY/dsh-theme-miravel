/**
 * Aether sRGB roles, taken from Miravel v1.5.0's compiled CSS values.
 *
 * The vendored token source is OKLCH; Miravel's own CSS compilation is the
 * rounding authority for this theme (see the design token map §2). Values are
 * literal sRGB here — no colour conversion happens while the theme runs.
 *
 * These are the extraction scope only: colour, glass, background and
 * accessibility. Miravel type, radii, optical shadows, focus rings and layout
 * are deliberately absent.
 */

export const LIGHT = Object.freeze({
  canvas: '#F7F5FD',
  surface1: '#FFFEFF',
  surface2: '#EFEFFA',
  recessedWell: '#F3F1FB',
  inkPrimary: '#0E1425',
  inkSecondary: '#323A4E',
  inkMuted: '#535B6D',
  border: '#DAD9E9',
  borderStrong: '#9FA4B7',
  primary: '#59459C',
  primaryTint: '#EEEBFE',
  secondary: '#2F747E',
  secondaryTint: '#E1F3F5',
  success: '#00665D',
  successTint: '#DEF5F1',
  warning: '#8A5900',
  warningTint: '#FAEFDF',
  danger: '#A03242',
  dangerTint: '#FEE8E9',
  accentFill: '#59459C',
  accentOnFill: '#FFFEFF',
  accentText: '#59459C',
  accentTint: '#EEEBFE',
  chrome: '#EFEFFA',
  signalFocus: '#2F747E',
  companion: '#8A5900',
  astralPurple: '#ACA4D8',
  moonlightCyan: '#9DD8DB',
  amethyst: '#7971B7',
  moonBlue: '#658EB0',
  mistLavender: '#DED4EF',
  opalWhite: '#F8F4FC',
})

export const DARK = Object.freeze({
  canvas: '#070C18',
  surface1: '#101627',
  surface2: '#1A2236',
  recessedWell: '#0B101E',
  inkPrimary: '#E9EDF6',
  inkSecondary: '#BDC4D4',
  inkMuted: '#8E98AF',
  border: '#323B53',
  borderStrong: '#4B5570',
  primary: '#C4B5FC',
  primaryTint: '#241E3C',
  secondary: '#8BD2D8',
  secondaryTint: '#0B292E',
  success: '#5AD4BC',
  successTint: '#032C26',
  warning: '#ECC06E',
  warningTint: '#33250A',
  danger: '#F38388',
  dangerTint: '#3C191C',
  accentFill: '#C4B5FC',
  accentOnFill: '#070C18',
  accentText: '#C4B5FC',
  accentTint: '#241E3C',
  chrome: '#101627',
  signalFocus: '#8BD2D8',
  companion: '#ECC06E',
  astralPurple: '#ACA4D8',
  moonlightCyan: '#9DD8DB',
  amethyst: '#7971B7',
  moonBlue: '#658EB0',
  mistLavender: '#DED4EF',
  opalWhite: '#F8F4FC',
})

/** Both colour schemes under the names used by the token map. */
export const AETHER = Object.freeze({ light: LIGHT, dark: DARK })

/** The role table is intentionally a plain data object for tests and docs. */
export const PALETTE = AETHER

/** Parse a six-digit hex colour into its three 0–255 channels. */
export function hexToRgb(hex) {
  const match = /^#([0-9a-fA-F]{6})$/.exec(hex)
  if (match === null) throw new TypeError(`expected #rrggbb, got ${String(hex)}`)
  const value = Number.parseInt(match[1], 16)
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 }
}

/** A literal rgba() string; the alpha is rounded to two decimal places. */
export function alpha(hex, opacity) {
  const { r, g, b } = hexToRgb(hex)
  const a = Math.max(0, Math.min(1, opacity))
  const rendered = Number(a.toFixed(2)).toString().replace(/^0\./, '.')
  return `rgba(${r},${g},${b},${rendered})`
}

/** Mix two sRGB colours and return a literal #rrggbb. */
export function mix(left, right, weight) {
  const a = hexToRgb(left)
  const b = hexToRgb(right)
  const t = Math.max(0, Math.min(1, weight))
  const channel = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0')
  return `#${channel(a.r, b.r)}${channel(a.g, b.g)}${channel(a.b, b.b)}`
}

export const rgba = Object.freeze({
  light: Object.freeze({
    primary: (opacity) => alpha(LIGHT.primary, opacity),
    primaryTint: (opacity) => alpha(LIGHT.primaryTint, opacity),
    secondary: (opacity) => alpha(LIGHT.secondary, opacity),
    danger: (opacity) => alpha(LIGHT.danger, opacity),
    dangerTint: (opacity) => alpha(LIGHT.dangerTint, opacity),
    success: (opacity) => alpha(LIGHT.success, opacity),
    warning: (opacity) => alpha(LIGHT.warning, opacity),
    inkPrimary: (opacity) => alpha(LIGHT.inkPrimary, opacity),
    inkSecondary: (opacity) => alpha(LIGHT.inkSecondary, opacity),
    border: (opacity) => alpha(LIGHT.border, opacity),
    borderStrong: (opacity) => alpha(LIGHT.borderStrong, opacity),
    canvas: (opacity) => alpha(LIGHT.canvas, opacity),
  }),
  dark: Object.freeze({
    primary: (opacity) => alpha(DARK.primary, opacity),
    primaryTint: (opacity) => alpha(DARK.primaryTint, opacity),
    secondary: (opacity) => alpha(DARK.secondary, opacity),
    danger: (opacity) => alpha(DARK.danger, opacity),
    dangerTint: (opacity) => alpha(DARK.dangerTint, opacity),
    success: (opacity) => alpha(DARK.success, opacity),
    warning: (opacity) => alpha(DARK.warning, opacity),
    inkPrimary: (opacity) => alpha(DARK.inkPrimary, opacity),
    inkSecondary: (opacity) => alpha(DARK.inkSecondary, opacity),
    border: (opacity) => alpha(DARK.border, opacity),
    borderStrong: (opacity) => alpha(DARK.borderStrong, opacity),
    canvas: (opacity) => alpha(DARK.canvas, opacity),
  }),
})

/** The Aurora canvas strings named by the design brief. */
export const AURORA = Object.freeze({
  light: 'linear-gradient(135deg,#F9F7FE 0%,#EFEEFF 28%,#E2F0FE 56%,#DCF4F9 80%,#E1F8F5 100%)',
  dark: 'linear-gradient(135deg,#070C18 0%,#1C1135 30%,#0C203D 58%,#002C38 82%,#023232 100%)',
})

/** Liquid-glass values, Regular first. Kept with the source palette. */
export const GLASS = Object.freeze({
  regular: Object.freeze({
    light: Object.freeze({ tint: 'rgba(250,248,255,.62)', filter: 'blur(28px) saturate(185%) brightness(1.04)' }),
    dark: Object.freeze({ tint: 'rgba(13,19,38,.52)', filter: 'blur(28px) saturate(185%)' }),
  }),
  clear: Object.freeze({
    light: Object.freeze({ tint: 'rgba(250,248,255,.38)', filter: 'blur(22px) saturate(190%) brightness(1.04)' }),
    dark: Object.freeze({ tint: 'rgba(13,19,38,.28)', filter: 'blur(22px) saturate(190%)' }),
  }),
})

/** Alias for consumers that prefer the variant's descriptive name. */
export const GLASS_TIERS = GLASS
