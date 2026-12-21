/**
 * Client theme layer: one token override, one owned stylesheet and one config
 * subscription. Cleanup removes every DOM/store/theme resource this plugin
 * installed; a page reload is never required for disable semantics.
 */
import { themeCss } from '../shared/boot.js'
import { ENTRY_ID } from '../shared/config.js'
import { TOKEN_SOURCE, tokensFor } from '../shared/tokens.js'
import { ThemeController } from './store.js'
import { Section } from './settings/Section.jsx'
import zh from '../../locale/zh.json'
import en from '../../locale/en.json'

export const name = 'dsh-theme-miravel'
export const inject = ['theme', 'configForms', 'slots', 'locale']

const BOOT_STYLE_MARKER = '/* dsh-theme-miravel:boot */'
const LOCALE_NS = 'dsh-theme-miravel'

function reducedQueries() {
  if (typeof matchMedia !== 'function') return []
  return [
    matchMedia('(prefers-reduced-transparency: reduce)'),
    matchMedia('(prefers-contrast: more)'),
    matchMedia('(forced-colors: active)'),
  ]
}

function isReduced(queries) {
  return queries.some(query => query.matches)
}

/** Adopt and remove server-rendered first-paint styles once the live layer is up. */
function removeBootStyles(documentRef) {
  for (const node of [...documentRef.head.querySelectorAll('style')]) {
    if (node.textContent?.includes(BOOT_STYLE_MARKER)) node.remove()
  }
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  const form = ctx.configForms.get(ENTRY_ID)
  const controller = new ThemeController({ form })
  const t = ctx.locale.bind(LOCALE_NS)
  ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh: zh.ui, en: en.ui }), 'miravel: settings dictionaries')

  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: ENTRY_ID,
    order: 25,
    label: () => t('title'),
    locale: LOCALE_NS,
    inject: () => ({ controller }),
  }, Section))

  ctx.effect(() => {
    if (typeof document === 'undefined') {
      controller.dispose()
      return undefined
    }
    const style = document.createElement('style')
    style.setAttribute('data-miravel-theme', '')
    document.head.appendChild(style)
    // The first-paint style is no longer needed and must not survive disable.
    removeBootStyles(document)

    let current = controller.getSnapshot()
    let themeDispose
    let lastTier = current.config.glassTier
    let lastEnabled = current.config.enabled
    const queries = reducedQueries()

    const installOverride = () => {
      themeDispose?.()
      themeDispose = undefined
      // Master switch off: remove even the token layer. Disposing the layer
      // publishes DSH's original snapshot, so the presenter restores its own
      // inline tokens without discarding this plugin's saved configuration.
      if (current.config.enabled) {
        themeDispose = ctx.theme.overrideTokens(TOKEN_SOURCE, tokensFor(current.config))
      }
    }

    const syncCss = () => {
      current = controller.getSnapshot()
      if (!current.config.enabled) {
        style.textContent = ''
        delete document.documentElement.dataset.mvtTier
        document.documentElement.removeAttribute('data-mvt-solid')
        return
      }
      style.textContent = themeCss(current.config, current.availability)
      document.documentElement.dataset.mvtTier = current.config.glassTier
      document.documentElement.toggleAttribute('data-mvt-solid', isReduced(queries))
    }

    const onConfig = () => {
      const next = controller.getSnapshot()
      const tierChanged = next.config.glassTier !== lastTier
      const enabledChanged = next.config.enabled !== lastEnabled
      current = next
      lastTier = next.config.glassTier
      lastEnabled = next.config.enabled
      syncCss()
      // Tier is pure CSS. Replacing the same-source layer on a tier change is
      // harmless; toggling the master switch must install or dispose the token
      // layer to restore DSH's original palette immediately.
      if (tierChanged || enabledChanged) installOverride()
    }

    const onAccessibilityChange = () => {
      // Tokens stay opaque at all times; re-install them so a10y listeners also
      // observe the same source-of-truth update (and older hosts re-resolve).
      installOverride()
      syncCss()
    }

    installOverride()
    syncCss()
    const unsubscribe = controller.subscribe(onConfig)
    for (const query of queries) query.addEventListener?.('change', onAccessibilityChange)
    // Same-slot replacement in another window does not change the config, so
    // refresh the HEAD/ETag probe when this tab becomes active again.
    const onWake = () => {
      if (controller.getSnapshot().status === 'ready') void controller.refreshAvailability()
    }
    window.addEventListener?.('focus', onWake)
    void controller.refreshAvailability()

    return () => {
      unsubscribe()
      window.removeEventListener?.('focus', onWake)
      for (const query of queries) query.removeEventListener?.('change', onAccessibilityChange)
      themeDispose?.()
      themeDispose = undefined
      style.remove()
      delete document.documentElement.dataset.mvtTier
      document.documentElement.removeAttribute('data-mvt-solid')
      controller.dispose()
    }
  }, 'miravel: theme CSS, token layer and config subscription')
}
