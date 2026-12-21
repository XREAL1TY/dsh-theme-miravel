/**
 * P0 Aether core overlay.
 *
 * The final P1 layer covers all 264 tokens from the inventory. P0 installs
 * only the tokens needed for the first Aether screen, both glass tiers' three
 * anchors, the solid left sidebar and the menu/mask material. Every value is
 * an explicit {light, dark} pair of literals; nothing here relies on DSH's
 * native indirect `var()` chains.
 */
import { DARK, LIGHT, alpha, mix } from './palette.js'
import { STATIC_TOKENS } from './static-tokens.js'

export const TOKEN_SOURCE = 'dsh-theme-miravel'

/** The eight tokens written inline by the body boot script. */
export const BOOT_TOKENS = Object.freeze([
  '--dsw-alias-bg-base',
  '--dsw-alias-label-primary',
  '--dsw-alias-label-secondary',
  '--dsw-alias-label-tertiary',
  '--dsw-alias-markdown-code-block',
  '--dsw-specific-sidebar-fill',
  '--dsw-alias-border-l2',
  '--dsw-alias-brand-primary',
])

const pair = (light, dark) => ({ light, dark })
const role = (name) => pair(LIGHT[name], DARK[name])
const alphaPair = (name, lightOpacity, darkOpacity = lightOpacity) =>
  pair(alpha(LIGHT[name], lightOpacity), alpha(DARK[name], darkOpacity))
const mixPair = (from, to, lightWeight, darkWeight = lightWeight) =>
  pair(mix(LIGHT[from], LIGHT[to], lightWeight), mix(DARK[from], DARK[to], darkWeight))

const inkPrimary = role('inkPrimary')
const inkSecondary = role('inkSecondary')
const inkMuted = role('inkMuted')
const canvas = role('canvas')
const surface1 = role('surface1')
const surface2 = role('surface2')
const recessedWell = role('recessedWell')
const primary = role('primary')
const primaryTint = role('primaryTint')
const secondary = role('secondary')
const danger = role('danger')
const warning = role('warning')
const success = role('success')
const onColor = role('accentOnFill')

export const CORE_TOKENS = Object.freeze({
  // ── Boot subset (also written inline by bootBodyScript) ─────────────────
  '--dsw-alias-bg-base': canvas,
  '--dsw-alias-label-primary': inkPrimary,
  '--dsw-alias-label-secondary': inkSecondary,
  '--dsw-alias-label-tertiary': inkMuted,
  '--dsw-alias-markdown-code-block': recessedWell,
  '--dsw-specific-sidebar-fill': role('chrome'),
  '--dsw-alias-border-l2': pair(alpha(LIGHT.border, 0.8), alpha(DARK.border, 0.8)),
  '--dsw-alias-brand-primary': primary,

  // ── Text and link roles ─────────────────────────────────────────────────
  '--dsw-alias-label-caption': inkMuted,
  '--dsw-alias-label-dimmed': inkMuted,
  '--dsw-alias-label-on-color': onColor,
  '--dsw-alias-label-primary-bluish': primary,
  '--dsw-alias-label-primary-dimmed': inkPrimary,
  '--dsw-alias-label-primary-foreground': onColor,
  // Native DSH inverts the light label too: this token is the light HARNESS
  // badge lettering on the dark wordmark, and dark ink on the light badge in
  // the dark theme. Copying inkPrimary here made the light badge text invisible.
  '--dsw-alias-label-primary-inverted': pair(LIGHT.surface1, DARK.surface2),
  '--dsw-alias-label-shimmer': alphaPair('inkPrimary', 0.3, 0.45),
  '--dsw-alias-link': secondary,
  '--dsw-alias-brand-text': primary,
  '--dsw-alias-brand-primary-invert': onColor,
  '--dsw-alias-brand-primary-new-colorprimary-new-color': primary,

  // ── Opaque content surfaces and scoped-glass bases ──────────────────────
  '--dsw-alias-bg-layer-1': surface1,
  '--dsw-alias-bg-layer-2': surface1,
  '--dsw-alias-bg-layer-3': surface2,
  '--dsw-alias-bg-overlay': surface2,
  '--dsw-alias-bg-module-platform': surface2,
  '--dsw-alias-bg-presentation-stage': pair('#070C18', '#070C18'),
  '--dsw-alias-bg-multi-select': primaryTint,
  '--dsw-alias-bg-skeleton': alphaPair('inkPrimary', 0.04, 0.08),
  '--dsw-alias-card-fill': surface1,
  '--dsw-alias-card-fill-hover': surface2,
  '--dsw-alias-card-tile-fill': recessedWell,
  '--dsw-alias-settings-card-fill': surface1,
  '--dsw-alias-settings-card-stroke': pair(alpha(LIGHT.border, 0.8), alpha(DARK.border, 0.8)),
  '--dsw-alias-appearance-selected-fill': primaryTint,
  '--dsw-alias-appearance-selected-border': alphaPair('primary', 0.55),
  '--dsw-alias-markdown-inline-code': pair(LIGHT.surface2, DARK.surface2),
  '--dsw-specific-bubble': primaryTint,
  '--dsw-specific-bubble-highlight': pair(mix(LIGHT.primaryTint, LIGHT.primary, 0.12), mix(DARK.primaryTint, DARK.primary, 0.15)),
  '--dsw-specific-input-major': surface1,
  '--dsw-specific-login-input': pair(LIGHT.surface2, DARK.canvas),
  '--dsw-specific-selector': surface2,
  '--dsw-specific-tip': surface2,
  '--dsw-specific-guide-hero': surface2,
  '--dsw-specific-file-upload-track': pair('rgba(0,0,0,.08)', 'rgba(0,0,0,.08)'),

  // ── Masks and overlays keep the cold indigo rather than pure black ──────
  '--dsw-alias-bg-mask-1': pair('rgba(14,20,37,.24)', 'rgba(7,12,24,.50)'),
  '--dsw-alias-bg-mask-2': pair('rgba(14,20,37,.12)', 'rgba(7,12,24,.20)'),
  '--dsw-alias-bg-mask-3': pair('rgba(14,20,37,.48)', 'rgba(7,12,24,.48)'),
  '--dsw-alias-bg-mask-photo': pair('rgba(14,20,37,.88)', 'rgba(7,12,24,.88)'),
  '--dsw-alias-bg-mask-drop': pair('rgba(247,245,253,.70)', 'rgba(7,12,24,.70)'),
  '--dsw-alias-bg-document-preview': pair(LIGHT.surface2, DARK.recessedWell),
  '--dsw-alias-bg-document-selection': alphaPair('primary', 0.22, 0.28),
  '--dsw-alias-label-document-preview': pair(LIGHT.inkSecondary, DARK.inkSecondary),
  '--dsw-alias-label-deep-diving': primary,
  '--dsw-alias-label-deep-diving-shimmer': mixPair('primary', 'primaryTint', 0.35, 0.35),

  // ── Borders ─────────────────────────────────────────────────────────────
  '--dsw-alias-border-l1': pair(alpha(LIGHT.border, 0.55), alpha(DARK.border, 0.55)),
  '--dsw-alias-border-l3': pair(alpha(LIGHT.borderStrong, 0.60), alpha(DARK.borderStrong, 0.60)),
  '--dsw-alias-border-l4': pair(alpha(LIGHT.borderStrong, 0.85), alpha(DARK.borderStrong, 0.85)),
  '--dsw-alias-border-l2-darkmode-thin': pair(alpha(LIGHT.border, 0.45), alpha(DARK.borderStrong, 0.45)),
  '--dsw-alias-border-selected': alphaPair('primary', 0.65),
  '--dsw-alias-border-inverted': pair('rgba(14,20,37,.06)', 'rgba(233,237,246,.06)'),
  '--dsw-alias-border-inverted2': pair('rgba(14,20,37,.10)', 'rgba(233,237,246,.10)'),

  // ── Brand, buttons and interactive layers ───────────────────────────────
  '--dsw-alias-button-primary-fill': primary,
  '--dsw-alias-button-primary-hover': mixPair('primary', 'inkPrimary', 0.16, 0.18),
  '--dsw-alias-button-primary-dimmed': pair(mix(LIGHT.primaryTint, LIGHT.primary, 0.22), mix(DARK.primaryTint, DARK.primary, 0.25)),
  '--dsw-alias-button-contrast-fill': pair(LIGHT.inkPrimary, DARK.inkPrimary),
  '--dsw-alias-button-elevated-fill': surface1,
  '--dsw-alias-button-floating-fill': surface1,
  '--dsw-alias-button-floating-hover': surface2,
  '--dsw-alias-button-ghost-active-border': pair(LIGHT.borderStrong, DARK.borderStrong),
  '--dsw-alias-button-ghost-active-fill': primaryTint,
  '--dsw-alias-button-ghost-active-hover': mixPair('primaryTint', 'primary', 0.10, 0.12),
  '--dsw-alias-button-info-fill': secondary,
  '--dsw-alias-button-info-hover': mixPair('secondary', 'inkPrimary', 0.12, 0.16),
  '--dsw-alias-button-tool-bar-fill': pair('rgba(14,20,37,.48)', 'rgba(7,12,24,.52)'),
  '--dsw-alias-button-tool-bar-fill-invisible': pair('rgba(14,20,37,.30)', 'rgba(7,12,24,.36)'),
  '--dsw-alias-button-tool-bar-hover': pair('rgba(14,20,37,.60)', 'rgba(7,12,24,.68)'),
  '--dsw-alias-interactive-bg-hover': alphaPair('inkPrimary', 0.06, 0.08),
  '--dsw-alias-interactive-bg-active': alphaPair('inkPrimary', 0.10, 0.14),
  '--dsw-alias-interactive-bg-hover-accent': alphaPair('primary', 0.14, 0.20),
  '--dsw-alias-interactive-bg-hover-danger': alphaPair('danger', 0.05, 0.15),
  '--dsw-alias-interactive-bg-hover-solid': surface2,

  // ── Status and semantic accents ─────────────────────────────────────────
  '--dsw-alias-state-success-primary': success,
  '--dsw-alias-state-success-secondary': pair(mix(LIGHT.success, LIGHT.canvas, 0.22), mix(DARK.success, DARK.canvas, 0.22)),
  '--dsw-alias-state-success-tertiary': role('successTint'),
  '--dsw-alias-state-error-primary': danger,
  '--dsw-alias-state-error-secondary': pair(mix(LIGHT.danger, LIGHT.canvas, 0.22), mix(DARK.danger, DARK.canvas, 0.18)),
  '--dsw-alias-state-warn-primary': warning,
  '--dsw-alias-state-warn-secondary': pair(mix(LIGHT.warning, LIGHT.canvas, 0.22), mix(DARK.warning, DARK.canvas, 0.18)),
  '--dsw-alias-state-warn-tertiary': role('warningTint'),
  '--dsw-alias-state-warn-label': warning,
  '--dsw-alias-state-business-primary': primary,
  '--dsw-alias-state-business-tertiary': role('primaryTint'),
  '--dsw-alias-state-done-primary': primary,
  '--dsw-alias-state-idle-primary': pair(LIGHT.borderStrong, DARK.borderStrong),

  // ── Left sidebar: solid fallback, no vibrancy wash and no backdrop ──────
  '--dsw-specific-sidebar-tint': role('chrome'),
  '--dsw-specific-sidebar-wash-top': pair('transparent', 'transparent'),
  '--dsw-specific-sidebar-wash-top-clear': pair('transparent', 'transparent'),
  '--dsw-specific-sidebar-wash-bottom': pair('transparent', 'transparent'),
  '--dsw-specific-sidebar-wash-bottom-clear': pair('transparent', 'transparent'),
  '--dsw-specific-sidebar-glass-fill': surface2,
  '--dsw-specific-sidebar-glass-hover': surface1,
  '--dsw-specific-sidebar-glass-collapsed-fill': surface2,
  '--dsw-specific-sidebar-glass-collapsed-hover': surface1,
  '--dsw-specific-sidebar-nav-item-active': primaryTint,
  '--dsw-specific-sidebar-nav-item-active-accent': pair(mix(LIGHT.primaryTint, LIGHT.primary, 0.12), mix(DARK.primaryTint, DARK.primary, 0.18)),
  '--dsw-specific-sidebar-right-flash': primary,

  // ── Menu token defaults are Regular; glass CSS retints MenuSurface for the active tier ──
  '--dsw-specific-menu': pair('rgba(250,248,255,.62)', 'rgba(13,19,38,.52)'),
  '--dsw-menu-surface-fill': pair('rgba(250,248,255,.62)', 'rgba(13,19,38,.52)'),
  '--dsw-menu-backdrop-filter': pair('blur(28px) saturate(185%) brightness(1.04)', 'blur(28px) saturate(185%)'),
  '--dsw-mask-blur': pair('none', 'none'),
  '--dsw-alias-menu-group-header-fill': pair('rgba(239,239,250,.94)', 'rgba(26,34,54,.94)'),
  '--dsw-alias-menu-icon': inkSecondary,
  '--dsw-alias-scrollbar-bg-l1': pair(alpha(LIGHT.border, 0.55), alpha(DARK.border, 0.70)),
  '--dsw-alias-scrollbar-bg-l2': pair(alpha(LIGHT.border, 0.70), alpha(DARK.border, 0.85)),
  '--dsw-alias-scrollbar-hover-l1': pair(alpha(LIGHT.borderStrong, 0.65), alpha(DARK.borderStrong, 0.75)),
  '--dsw-alias-scrollbar-hover-l2': pair(alpha(LIGHT.borderStrong, 0.80), alpha(DARK.borderStrong, 0.90)),

  // ── Tooltip, toast, switch and trajectory core ──────────────────────────
  '--dsw-alias-toast-bg': pair(LIGHT.recessedWell, DARK.surface2),
  '--dsw-alias-toast-label': inkPrimary,
  '--dsw-alias-toast-action': primary,
  '--dsw-alias-tooltip-bg': pair(LIGHT.inkPrimary, DARK.surface2),
  '--dsw-alias-tooltip-label': pair(LIGHT.surface1, DARK.inkPrimary),
  '--dsw-alias-tooltip-key-bg': pair('rgba(255,254,255,.14)', 'rgba(233,237,246,.12)'),
  '--dsw-alias-switch-thumb': surface1,
  '--dsw-alias-trajectory-accent': primary,
  '--dsw-alias-turn-trigger-bg': recessedWell,
  '--dsw-alias-turn-trigger-bg-hover': surface2,
})

/**
 * P1 additions: the remaining alias roles, Shiki, gradients and the three
 * onboarding stop lists. Nothing here changes DSH geometry or typography.
 */
export const EXTRA_TOKENS = Object.freeze({
  // ── Charts and diffs ─────────────────────────────────────────────────────
  '--dsw-alias-chart-messages': primary,
  '--dsw-alias-chart-system': inkSecondary,
  '--dsw-alias-chart-tools': secondary,
  '--dsw-alias-code-diff-added': success,
  '--dsw-alias-code-diff-deleted': danger,
  '--dsw-alias-file-diff-added-bg': role('successTint'),
  '--dsw-alias-file-diff-added-gutter': pair(mix(LIGHT.successTint, LIGHT.success, 0.06), mix(DARK.successTint, DARK.success, 0.10)),
  '--dsw-alias-file-diff-added-marker': success,
  '--dsw-alias-file-diff-deleted-bg': role('dangerTint'),
  '--dsw-alias-file-diff-deleted-gutter': pair(mix(LIGHT.dangerTint, LIGHT.danger, 0.05), mix(DARK.dangerTint, DARK.danger, 0.10)),
  '--dsw-alias-file-diff-deleted-marker': danger,

  // ── Hovercard: an opaque deep-indigo card with luminous labels ──────────
  '--dsw-alias-hovercard-bg': pair(DARK.surface2, DARK.surface2),
  '--dsw-alias-hovercard-label-primary': pair('#F5F7FC', '#F5F7FC'),
  '--dsw-alias-hovercard-label-secondary': pair('#BDC4D4', '#BDC4D4'),
  '--dsw-alias-hovercard-label-tertiary': pair('#8E98AF', '#8E98AF'),
  '--dsw-alias-hovercard-state-done': pair('#C4B5FC', '#C4B5FC'),
  '--dsw-alias-hovercard-state-error': pair('#F38388', '#F38388'),

  // ── Illustrations: Aether pastel / deep surfaces, never native blue ─────
  '--dsw-alias-illustration-background': pair(LIGHT.surface2, DARK.surface2),
  '--dsw-alias-illustration-backing': pair(mix(LIGHT.surface2, LIGHT.border, 0.55), DARK.surface1),
  '--dsw-alias-illustration-detail': pair(mix(LIGHT.primary, LIGHT.surface2, 0.55), mix(DARK.primary, DARK.surface2, 0.45)),
  '--dsw-alias-illustration-inset': pair(LIGHT.surface1, DARK.recessedWell),
  '--dsw-alias-illustration-shadow': pair(LIGHT.surface1, DARK.surface1),
  '--dsw-alias-illustration-surface': pair(LIGHT.surface1, DARK.surface1),

  // ── JSON tree tokens ────────────────────────────────────────────────────
  '--dsw-alias-json-tree-hover': alphaPair('primary', 0.08, 0.12),
  '--dsw-alias-json-tree-icon': primary,
  '--dsw-alias-json-tree-keyword': primary,
  '--dsw-alias-json-tree-number': warning,
  '--dsw-alias-json-tree-property': secondary,
  '--dsw-alias-json-tree-punctuation': inkMuted,
  '--dsw-alias-json-tree-string': success,

  // ── Markdown surfaces and badges ────────────────────────────────────────
  '--dsw-alias-markdown-citation': role('secondaryTint'),
  '--dsw-alias-markdown-code-block-banner': surface2,
  '--dsw-alias-markdown-code-segment-selected': pair(LIGHT.surface1, DARK.surface2),
  '--dsw-alias-markdown-code-segment-unselected': pair(LIGHT.surface2, DARK.recessedWell),
  '--dsw-alias-markdown-placeholder': inkMuted,
  '--dsw-alias-markdown-tag': primaryTint,

  // ── Onboarding aliases ──────────────────────────────────────────────────
  '--dsw-alias-onboarding-accent': primary,
  '--dsw-alias-onboarding-card-fill': surface1,
  '--dsw-alias-onboarding-checkbox-border': pair(LIGHT.borderStrong, DARK.borderStrong),
  '--dsw-alias-onboarding-secondary-fill': surface2,

  // ── Shiki 11: syntax anchors on the recessed well ──────────────────────
  '--shiki-background': recessedWell,
  '--shiki-foreground': inkPrimary,
  '--shiki-token-comment': inkMuted,
  '--shiki-token-constant': warning,
  '--shiki-token-function': secondary,
  '--shiki-token-keyword': primary,
  '--shiki-token-link': secondary,
  '--shiki-token-parameter': primary,
  '--shiki-token-punctuation': inkSecondary,
  '--shiki-token-string': success,
  '--shiki-token-string-expression': success,

  // ── Gradients: full functions for the two think fades, stop lists for
  //    onboarding's conic/linear card border consumers (DSH's native shape).
  '--dsw-linear-gradient-think': pair(
    'linear-gradient(180deg, #FFFEFF 20.19%, transparent 100%)',
    'linear-gradient(180deg, #101627 20.19%, transparent 100%)',
  ),
  '--dsw-linear-think-select': pair(
    'linear-gradient(180deg, #EFEFFA 20.19%, transparent 100%)',
    'linear-gradient(180deg, #1A2236 20.19%, transparent 100%)',
  ),
  '--dsw-gradient-onboarding-violet-stops': pair(
    '#59459C 33.102%, #7971B7 50.954%, #ACA4D8 85.326%, #59459C 100%',
    '#7971B7 33.102%, #ACA4D8 50.954%, #C4B5FC 85.326%, #7971B7 100%',
  ),
  '--dsw-gradient-onboarding-blue-stops': pair(
    '#4D789B 18.75%, #658EB0 51.78%, #A5CEDF 86.252%, #4D789B 100%',
    '#658EB0 18.75%, #83B5D1 51.78%, #C3E6F2 86.252%, #658EB0 100%',
  ),
  '--dsw-gradient-onboarding-cyan-stops': pair(
    '#2F747E 21.154%, #63ADB4 50.954%, #9DD8DB 85.326%, #2F747E 100%',
    '#2F747E 21.154%, #5EAAB2 50.954%, #C5EAEC 85.326%, #2F747E 100%',
  ),
})

/** The complete 264-token overlay: 82 derived statics + 182 semantic roles. */
export const FULL_TOKENS = Object.freeze({
  ...STATIC_TOKENS,
  ...CORE_TOKENS,
  ...EXTRA_TOKENS,
})

/**
 * The token map is state-free: light/dark and glass tier are selected by DSH
 * and by CSS variables, never by 264 duplicated per-tier objects.
 * @param {{glassTier?: 'regular'|'clear'}} [_state]
 * @returns {Record<string, {light:string,dark:string}>}
 */
export function tokensFor(_state = undefined) {
  const out = {}
  for (const [key, value] of Object.entries(FULL_TOKENS)) out[key] = { light: value.light, dark: value.dark }
  return out
}
