/**
 * The complete Miravel configuration surface: exactly six fields.
 *
 * `enabled` is the default-on master switch: off removes every Miravel token,
 * stylesheet and wallpaper override without discarding the other settings.
 * No flavour, panel-blur slider or URL field exists. Wallpaper sources are two
 * slots with only two states: '' (Aurora) or 'upload' (the local Host data
 * directory). All values entering theme CSS pass through normalizeConfig first.
 */

export const ENTRY_ID = 'dsh-theme-miravel'
export const PACKAGE_NAME = 'dsh-theme-miravel'
export const APP_ID = 'dsh-theme-miravel'

export const TIERS = Object.freeze(['regular', 'clear'])
export const SLOTS = Object.freeze(['light', 'dark'])
export const WALLPAPER_SOURCES = Object.freeze(['', 'upload'])

export const LIMITS = Object.freeze({
  wallpaperBlur: Object.freeze({ min: 0, max: 80, fallback: 32 }),
  wallpaperWash: Object.freeze({ min: 0, max: 90, fallback: 86 }),
})

export const DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  glassTier: 'regular',
  wallpaperLight: '',
  wallpaperDark: '',
  wallpaperBlur: 32,
  wallpaperWash: 86,
})

export const CONFIG_FIELDS = Object.freeze(Object.keys(DEFAULT_CONFIG))

/** Clamp an integer; non-finite input falls back, fractions round to nearest. */
export function clampInt(value, min, max, fallback) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  if (typeof number !== 'number' || !Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, Math.round(number)))
}

/** Read either a volatile reference or a plain value. */
export function readField(value, fallback) {
  try {
    if (value !== null && typeof value === 'object' && typeof value.get === 'function') {
      const live = value.get()
      return live === undefined ? fallback : live
    }
    return value === undefined ? fallback : value
  } catch {
    return fallback
  }
}

/**
 * Normalize untrusted input into the six-field shape. Invalid enum values use
 * their shipped default; `enabled` accepts only real booleans (so a string
 * like "false" cannot accidentally switch the theme on); numeric fields are
 * clamped into their documented ranges. The returned object is always fresh
 * and contains no extra fields.
 */
export function normalizeConfig(input) {
  const raw = input !== null && typeof input === 'object' ? input : {}
  const tier = TIERS.includes(raw.glassTier) ? raw.glassTier : DEFAULT_CONFIG.glassTier
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_CONFIG.enabled,
    glassTier: tier,
    wallpaperLight: WALLPAPER_SOURCES.includes(raw.wallpaperLight) ? raw.wallpaperLight : DEFAULT_CONFIG.wallpaperLight,
    wallpaperDark: WALLPAPER_SOURCES.includes(raw.wallpaperDark) ? raw.wallpaperDark : DEFAULT_CONFIG.wallpaperDark,
    wallpaperBlur: clampInt(raw.wallpaperBlur, LIMITS.wallpaperBlur.min, LIMITS.wallpaperBlur.max, DEFAULT_CONFIG.wallpaperBlur),
    wallpaperWash: clampInt(raw.wallpaperWash, LIMITS.wallpaperWash.min, LIMITS.wallpaperWash.max, DEFAULT_CONFIG.wallpaperWash),
  }
}

/** Normalize a Host `apply(ctx, config)` config, whose leaves are volatile refs. */
export function readConfig(config) {
  const raw = config !== null && typeof config === 'object' ? config : {}
  return normalizeConfig({
    enabled: readField(raw.enabled, DEFAULT_CONFIG.enabled),
    glassTier: readField(raw.glassTier, DEFAULT_CONFIG.glassTier),
    wallpaperLight: readField(raw.wallpaperLight, DEFAULT_CONFIG.wallpaperLight),
    wallpaperDark: readField(raw.wallpaperDark, DEFAULT_CONFIG.wallpaperDark),
    wallpaperBlur: readField(raw.wallpaperBlur, DEFAULT_CONFIG.wallpaperBlur),
    wallpaperWash: readField(raw.wallpaperWash, DEFAULT_CONFIG.wallpaperWash),
  })
}

/** Return the complete field set for a value, useful for reset mutations. */
export function configToOps(config) {
  const normalized = normalizeConfig(config)
  return CONFIG_FIELDS.map(field => ({ op: 'set', path: [field], value: normalized[field] }))
}

/** CSS time/filter helpers kept here so tests can pin the exact defaults. */
export function blurPx(config) {
  return `${normalizeConfig(config).wallpaperBlur}px`
}

/** Convert wash percent (0–90) to a CSS alpha literal for a mode's canvas. */
export function washAlpha(config) {
  return normalizeConfig(config).wallpaperWash / 100
}

/** True when a wash can no longer promise the default AA contrast envelope. */
export function washIsLow(config) {
  return normalizeConfig(config).wallpaperWash < 86
}
