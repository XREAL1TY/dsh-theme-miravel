import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply, Config, inject } from '../src/host.js'
import { DEFAULT_CONFIG, readConfig } from '../src/shared/config.js'

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('host-boot-test')])

function fakeResponse() {
  return {
    headersSent: false, writableEnded: false, status: undefined, headers: undefined, body: '',
    writeHead(status, headers) { this.status = status; this.headers = headers; this.headersSent = true },
    end(body = '') { this.body += body; this.writableEnded = true },
  }
}

test('host Config projects exactly the six volatile fields with the switch on by default', () => {
  assert.deepEqual(Object.keys(Config.dict ?? {}).sort(), ['enabled', 'glassTier', 'wallpaperBlur', 'wallpaperDark', 'wallpaperLight', 'wallpaperWash'])
  const fallback = readConfig(Config({}))
  assert.equal(fallback.enabled, true)
  assert.equal(fallback.glassTier, 'regular')
  assert.equal(fallback.wallpaperLight, '')
  assert.equal(fallback.wallpaperDark, '')
  assert.equal(fallback.wallpaperBlur, 32)
  assert.equal(fallback.wallpaperWash, 86)
  assert.equal(readConfig({ ...Config({}), enabled: { get: () => false } }).enabled, false)
})

test('host apply registers both guarded exact routes and wires successful uploads into boot availability', async (t) => {
  assert.deepEqual(Array.from(inject), ['webServer', 'connection'])
  const home = await mkdtemp(join(tmpdir(), 'mvt-host-'))
  const previousHome = process.env.DSH_HOME
  process.env.DSH_HOME = home
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    await rm(home, { recursive: true, force: true })
  })

  const routes = new Map()
  const cleanups = []
  const injections = []
  let indexedListener
  const settingsCalls = []
  const ctx = {
    fiber: Symbol('fiber'),
    connection: {}, // 0.3.0-rc.4 connection has no requestRejection
    webServer: {
      register(route) {
        assert.equal(routes.has(route.path), false)
        routes.set(route.path, route)
        return () => routes.delete(route.path)
      },
    },
    effect(fn) { const dispose = fn(); if (typeof dispose === 'function') cleanups.push(dispose) },
    on(event, listener) { if (event === 'webserver/index-inject') indexedListener = listener },
    inject(dependencies, factory) {
      assert.deepEqual(Array.from(dependencies), ['settings'])
      factory({
        settings: {
          configure(options, fiber) {
            settingsCalls.push([options, fiber])
            return () => {}
          },
        },
        effect(fn) { const dispose = fn(); if (typeof dispose === 'function') cleanups.push(dispose) },
      })
    },
  }
  let enabled = true
  const config = { ...DEFAULT_CONFIG, enabled: { get: () => enabled }, wallpaperLight: 'upload' }
  apply(ctx, config)

  assert.equal(settingsCalls.length, 1)
  assert.deepEqual(settingsCalls[0][0], { auto: false })
  assert.equal(settingsCalls[0][1], ctx.fiber)
  assert.deepEqual([...routes.keys()].sort(), ['/dsh-theme-miravel/wallpaper', '/dsh-theme-miravel/wallpaper/upload'])
  for (const route of routes.values()) {
    assert.equal(route.kind, 'exact')
    assert.equal(route.auth, 'required', 'route-level authentication is the live DSH admission gate')
    assert.equal(typeof route.handler, 'function')
  }

  // A handler is never admitted without a live Peer even if called directly.
  const denied = fakeResponse()
  await routes.get('/dsh-theme-miravel/wallpaper').handler({ method: 'GET', headers: {}, url: '/dsh-theme-miravel/wallpaper?slot=light' }, denied, undefined)
  assert.equal(denied.status, 401)
  assert.equal(denied.body, 'unauthorized')

  // Write a real fixed-slot file: the index listener reads availability at emit time.
  const dataDir = join(home, 'dsh-theme-miravel')
  await mkdir(dataDir, { recursive: true })
  await writeFile(join(dataDir, 'wallpaper-light.png'), PNG)
  indexedListener(injections)
  assert.equal(injections.length, 2)
  assert.equal(injections[0].kind, 'style')
  assert.equal(injections[1].kind, 'script')
  const script = injections[1].text
  assert.match(script, /"wallpaperLight":"upload"/)
  assert.match(script, /"light":\{"available":true,"version":"\d+"\}/)
  assert.match(script, /"dark":\{"available":false,"version":""\}/)
  assert.match(injections[0].text, /url\("\/dsh-theme-miravel\/wallpaper\?slot=light&v=\d+"\)/)

  // The volatile switch is read on every index emit: off emits no Miravel
  // first-paint style or script at all, and on brings both rows back.
  enabled = false
  const disabledInjections = []
  indexedListener(disabledInjections)
  assert.deepEqual(disabledInjections, [])
  enabled = true
  const reenabledInjections = []
  indexedListener(reenabledInjections)
  assert.equal(reenabledInjections.length, 2)
  assert.equal(reenabledInjections[0].kind, 'style')
  assert.equal(reenabledInjections[1].kind, 'script')

  for (const cleanup of cleanups) cleanup()
  assert.equal(routes.size, 0, 'both routes and the settings effect are disposed')
})

test('legacy connection.requestRejection is honoured only when that API actually exists', async () => {
  const routes = new Map()
  let rejection = 403
  const ctx = {
    connection: { requestRejection() { return rejection } },
    webServer: { register(route) { routes.set(route.path, route); return () => routes.delete(route.path) } },
    effect(fn) { fn() }, on() {}, inject() {},
  }
  apply(ctx, DEFAULT_CONFIG)
  const res = fakeResponse()
  await routes.get('/dsh-theme-miravel/wallpaper').handler({ method: 'GET', headers: {}, url: '/dsh-theme-miravel/wallpaper?slot=light' }, res, {})
  assert.equal(res.status, 403)
  assert.equal(res.body, 'forbidden')
  rejection = undefined
})
