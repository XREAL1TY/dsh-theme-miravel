/**
 * Host half: declares the six volatile fields, suppresses the automatic
 * generic form, and contributes the first-paint rows after ui-theme's rows.
 * P1 adds the local wallpaper routes in src/host/wallpaper.js.
 */
import Schema from '@deepseek-ai/schemastery'
import { bootInjections } from './shared/boot.js'
import { DEFAULT_CONFIG, ENTRY_ID, TIERS, readConfig } from './shared/config.js'
import { WALLPAPER_ROUTE, WALLPAPER_UPLOAD_ROUTE } from './shared/wallpaper.js'
import {
  handleUploadRoute,
  handleWallpaperRoute,
  resolveDataDir,
  wallpaperAvailability,
} from './host/wallpaper.js'

export const name = ENTRY_ID
export const inject = ['webServer', 'connection']

export const Config = Schema.object({
  enabled: Schema.boolean().default(DEFAULT_CONFIG.enabled).volatile(),
  glassTier: Schema.union([...TIERS]).default(DEFAULT_CONFIG.glassTier).volatile(),
  wallpaperLight: Schema.union(['', 'upload']).default(DEFAULT_CONFIG.wallpaperLight).volatile(),
  wallpaperDark: Schema.union(['', 'upload']).default(DEFAULT_CONFIG.wallpaperDark).volatile(),
  wallpaperBlur: Schema.natural().max(80).default(DEFAULT_CONFIG.wallpaperBlur).volatile(),
  wallpaperWash: Schema.natural().max(90).default(DEFAULT_CONFIG.wallpaperWash).volatile(),
})

/** @param {import('@deepseek-ai/cordis').Context} ctx */
export function apply(ctx, config = {}) {
  // The Miravel page is bespoke; DSH must not also synthesize a generic one.
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })

  // Registered without prepend: ui-theme prepends its rows, so ours append
  // after its resolved light/dark boot script and head canvas style.
  ctx.on('webserver/index-inject', (table) => {
    const state = readConfig(config)
    const dataDir = resolveDataDir()
    table.push(...bootInjections(state, wallpaperAvailability(state, dataDir)))
  })

  const fenceAndRun = (run) => async (req, res, peer) => {
    // DSH 0.3.0-rc.4 enforces the route's `auth: 'required'` policy in
    // WebServer.authorize and hands the handler a live Peer only after
    // admission. Older connection services also exposed requestRejection;
    // call it when present, but never turn its removal into a hard 500.
    let rejection
    if (typeof ctx.connection?.requestRejection === 'function') {
      rejection = ctx.connection.requestRejection(req)
    } else if (peer === undefined) {
      // Defence in depth if a future WebServer stops injecting the Peer.
      rejection = 401
    }
    if (rejection !== undefined) {
      res.writeHead(rejection, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end(rejection === 401 ? 'unauthorized' : 'forbidden')
      return
    }
    try {
      await run(req, res, { dataDir: resolveDataDir() })
    } catch (error) {
      console.warn('[miravel] wallpaper route failed', error)
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('wallpaper route failed')
      } else if (!res.writableEnded) {
        res.end()
      }
    }
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: WALLPAPER_ROUTE,
    auth: 'required',
    handler: fenceAndRun(handleWallpaperRoute),
  }), 'miravel: local wallpaper GET/HEAD/DELETE route')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: WALLPAPER_UPLOAD_ROUTE,
    auth: 'required',
    handler: fenceAndRun(handleUploadRoute),
  }), 'miravel: local wallpaper upload route')
}
