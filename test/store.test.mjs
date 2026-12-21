import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CONFIG, normalizeConfig } from '../src/shared/config.js'
import { ThemeController } from '../src/client/store.js'

function makeForm(initial = DEFAULT_CONFIG, { writable = true } = {}) {
  let snapshot = {
    status: 'ready', value: { ...initial }, writable, revision: 0, base: undefined, user: undefined,
  }
  const listeners = new Set()
  const mutateCalls = []
  const form = {
    mutateCalls,
    listeners,
    failNext: false,
    getSnapshot: () => snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    async mutate(ops) {
      mutateCalls.push(ops.map(op => ({ ...op, path: [...op.path] })))
      if (form.failNext) { form.failNext = false; return false }
      const value = { ...snapshot.value }
      for (const op of ops) if (op.op === 'set') value[op.path[0]] = op.value
      snapshot = { ...snapshot, value, revision: snapshot.revision + 1 }
      for (const fn of [...listeners]) fn()
      return true
    },
    push(next) {
      snapshot = { ...snapshot, value: { ...snapshot.value, ...next }, revision: snapshot.revision + 1 }
      for (const fn of [...listeners]) fn()
    },
    status(next) {
      snapshot = { ...snapshot, status: next }
      for (const fn of [...listeners]) fn()
    },
  }
  return form
}

function manualTimers() {
  let next = 0
  const pending = new Map()
  return {
    pending,
    setTimer(fn) { const id = ++next; pending.set(id, fn); return id },
    clearTimer(id) { pending.delete(id) },
    async tick() {
      const callbacks = [...pending.values()]
      pending.clear()
      for (const fn of callbacks) fn()
      await Promise.resolve()
      await Promise.resolve()
    },
  }
}

function controllerFor(form, extra = {}) {
  const timers = extra.timers ?? manualTimers()
  const fetches = []
  const fetchImpl = extra.fetchImpl ?? (async (...args) => {
    fetches.push(args)
    return { ok: true, status: 200, async json() { return { ok: true } } }
  })
  const controller = new ThemeController({
    form, fetchImpl, now: () => 123456, debounceMs: 150,
    setTimer: timers.setTimer, clearTimer: timers.clearTimer, ...extra.options,
  })
  return { controller, timers, fetches }
}

test('setField is optimistic, debounced and sends one coalesced revision-safe batch', async () => {
  const form = makeForm()
  const { controller, timers } = controllerFor(form)
  assert.equal(controller.setField('glassTier', 'clear'), true)
  assert.equal(controller.getSnapshot().config.glassTier, 'clear', 'optimistic state is immediate')
  assert.equal(form.mutateCalls.length, 0, 'no write before debounce')
  assert.equal(timers.pending.size, 1)
  assert.equal(controller.setField('wallpaperBlur', 44), true)
  assert.equal(controller.setField('wallpaperWash', 70), true)
  assert.equal(timers.pending.size, 1, 'changes are coalesced into one timer')
  await timers.tick()
  await controller.flush()
  assert.equal(form.mutateCalls.length, 1)
  assert.deepEqual(form.mutateCalls[0], [
    { op: 'set', path: ['glassTier'], value: 'clear' },
    { op: 'set', path: ['wallpaperBlur'], value: 44 },
    { op: 'set', path: ['wallpaperWash'], value: 70 },
  ])
  assert.equal(controller.getSnapshot().config.glassTier, 'clear')
  assert.equal(controller.getSnapshot().config.wallpaperWash, 70)
  assert.equal(controller.getSnapshot().notices.length, 0)
  controller.dispose()
})

test('master switch defaults on, writes the boolean optimistically, and keeps other settings', async () => {
  const form = makeForm({ glassTier: 'clear', wallpaperLight: 'upload', wallpaperDark: '', wallpaperBlur: 44, wallpaperWash: 70 })
  const { controller, timers } = controllerFor(form)
  assert.equal(controller.getSnapshot().config.enabled, true, 'an old saved form without the field boots enabled')
  assert.equal(controller.setField('enabled', false), true)
  assert.equal(controller.getSnapshot().config.enabled, false, 'off is visible immediately before persistence')
  assert.equal(controller.getSnapshot().config.glassTier, 'clear')
  assert.equal(controller.getSnapshot().config.wallpaperBlur, 44)
  assert.equal(form.mutateCalls.length, 0)
  await timers.tick()
  await controller.flush()
  assert.deepEqual(form.mutateCalls[0], [{ op: 'set', path: ['enabled'], value: false }])
  assert.equal(form.getSnapshot().value.enabled, false)
  assert.equal(controller.getSnapshot().config.wallpaperWash, 70)
  assert.equal(controller.setField('enabled', 'false'), false, 'only a real boolean may control the theme')
  assert.equal(controller.getSnapshot().config.enabled, false)
  assert.ok(controller.getSnapshot().notices.some(notice => notice.code === 'invalidValue'))
  assert.equal(normalizeConfig({ enabled: 'false' }).enabled, true)
  assert.equal(normalizeConfig({ enabled: false }).enabled, false)
  controller.dispose()
})

test('invalid enum values are refused and numerics are clamped with notices', async () => {
  const form = makeForm()
  const { controller, timers } = controllerFor(form)
  assert.equal(controller.setField('glassTier', 'mirror'), false)
  assert.equal(controller.getSnapshot().config.glassTier, 'regular')
  assert.deepEqual(controller.getSnapshot().notices.map(notice => notice.code), ['invalidValue'])
  assert.equal(controller.setField('wallpaperBlur', 999), true)
  assert.equal(controller.getSnapshot().config.wallpaperBlur, 80)
  assert.ok(controller.getSnapshot().notices.some(notice => notice.code === 'valueClamped'))
  assert.equal(controller.setField('wallpaperWash', -3), true)
  assert.equal(controller.getSnapshot().config.wallpaperWash, 0)
  await timers.tick()
  await controller.flush()
  assert.deepEqual(form.mutateCalls[0].map(op => [op.path[0], op.value]), [['wallpaperBlur', 80], ['wallpaperWash', 0]])
  assert.equal(controller.setField('notAField', 1), false)
  assert.equal(controller.setField('wallpaperLight', 'https://example.test/x.jpg'), false)
  controller.dispose()
})

test('a read-only form never writes and explains why', () => {
  const form = makeForm(DEFAULT_CONFIG, { writable: false })
  const { controller } = controllerFor(form)
  assert.equal(controller.getSnapshot().writable, false)
  assert.equal(controller.setField('glassTier', 'clear'), false)
  assert.equal(form.mutateCalls.length, 0)
  assert.equal(controller.getSnapshot().notices.at(-1).code, 'readOnly')
  controller.dispose()
})

test('a rejected write rolls the optimistic value back to the Host snapshot', async () => {
  const form = makeForm()
  const { controller, timers } = controllerFor(form)
  form.failNext = true
  controller.setField('glassTier', 'clear')
  assert.equal(controller.getSnapshot().config.glassTier, 'clear')
  await timers.tick()
  await controller.flush()
  assert.equal(controller.getSnapshot().config.glassTier, 'regular')
  assert.ok(controller.getSnapshot().notices.some(notice => notice.code === 'saveFailed'))
  controller.dispose()
})

test('boot hint paints before configForms is ready; an external Host change becomes visible', () => {
  const form = makeForm(DEFAULT_CONFIG)
  form.status('loading')
  const boot = {
    config: { ...DEFAULT_CONFIG, glassTier: 'clear', wallpaperBlur: 12 },
    availability: { light: { available: true, version: 'boot-light' }, dark: { available: false, version: '' } },
  }
  const { controller } = controllerFor(form, { options: { boot } })
  assert.equal(controller.getSnapshot().status, 'loading')
  assert.equal(controller.getSnapshot().writable, false)
  assert.equal(controller.getSnapshot().config.glassTier, 'clear')
  assert.equal(controller.getSnapshot().availability.light.version, 'boot-light')
  form.status('ready')
  assert.equal(controller.getSnapshot().status, 'ready')
  assert.equal(controller.getSnapshot().writable, true)
  assert.equal(controller.getSnapshot().config.glassTier, 'regular', 'ready Host snapshot replaces the boot hint')
  form.push({ glassTier: 'clear', wallpaperWash: 50 })
  assert.equal(controller.getSnapshot().config.glassTier, 'clear')
  assert.equal(controller.getSnapshot().config.wallpaperWash, 50)
  controller.dispose()
})

test('upload validates size/type locally, posts raw bytes once and activates the slot', async () => {
  const form = makeForm()
  const { controller, fetches } = controllerFor(form)
  // too large: never reaches fetch
  assert.equal(await controller.upload('light', { size: 20 * 1024 * 1024 + 1, type: 'image/png' }), false)
  assert.equal(fetches.length, 0)
  assert.ok(controller.getSnapshot().notices.some(n => n.code === 'tooLarge' && n.slot === 'light'))
  // unsupported MIME: never reaches fetch
  assert.equal(await controller.upload('dark', { size: 10, type: 'image/svg+xml' }), false)
  assert.equal(fetches.length, 0)
  assert.ok(controller.getSnapshot().notices.some(n => n.code === 'unsupported' && n.slot === 'dark'))

  const file = { size: 123, type: 'image/png' }
  const request = controller.upload('light', file)
  assert.equal(controller.getSnapshot().busy.light, true)
  assert.equal(await request, true)
  const posts = fetches.filter(([, init]) => init.method === 'POST')
  assert.equal(posts.length, 1, 'the upload POST is not duplicated by the availability refresh')
  const [url, init] = posts[0]
  assert.equal(url, '/dsh-theme-miravel/wallpaper/upload?slot=light')
  assert.equal(init.method, 'POST')
  assert.equal(init.credentials, 'same-origin')
  assert.equal(init.body, file)
  assert.equal(controller.getSnapshot().busy.light, false)
  assert.equal(controller.getSnapshot().config.wallpaperLight, 'upload')
  assert.equal(controller.getSnapshot().availability.light.available, true)
  assert.ok(form.mutateCalls.some(call => call.some(op => op.path[0] === 'wallpaperLight' && op.value === 'upload')))
  controller.dispose()
})

test('upload HTTP failures map to notices and keep the previous slot', async () => {
  const form = makeForm()
  let status = 415
  const { controller } = controllerFor(form, {
    fetchImpl: async () => ({ ok: false, status, async json() { return { ok: false } } }),
  })
  const file = { size: 10, type: 'image/png' }
  assert.equal(await controller.upload('light', file), false)
  assert.equal(controller.getSnapshot().config.wallpaperLight, '')
  assert.ok(controller.getSnapshot().notices.some(n => n.code === 'unsupported'))
  status = 413
  assert.equal(await controller.upload('dark', file), false)
  assert.ok(controller.getSnapshot().notices.some(n => n.code === 'tooLarge' && n.slot === 'dark'))
  status = 403
  assert.equal(await controller.upload('dark', file), false)
  assert.ok(controller.getSnapshot().notices.some(n => n.code === 'forbidden' && n.slot === 'dark'))
  controller.dispose()
})

test('remove always clears the slot to Aurora; a DELETE failure leaves an honest residual notice', async () => {
  const form = makeForm({ ...DEFAULT_CONFIG, wallpaperLight: 'upload' })
  let failDelete = false
  const { controller, fetches } = controllerFor(form, {
    fetchImpl: async (...args) => {
      fetches.push(args)
      return failDelete
        ? { ok: false, status: 500 }
        : { ok: true, status: 204, async json() { return { ok: true } } }
    },
  })
  assert.equal(await controller.remove('light'), true)
  assert.equal(fetches[0][0], '/dsh-theme-miravel/wallpaper?slot=light')
  assert.equal(fetches[0][1].method, 'DELETE')
  assert.equal(controller.getSnapshot().config.wallpaperLight, '')
  assert.equal(controller.getSnapshot().availability.light.available, false)
  assert.equal(controller.getSnapshot().notices.some(n => n.code === 'removeResidual'), false)

  controller.setField('wallpaperLight', 'upload')
  await controller.flush()
  failDelete = true
  assert.equal(await controller.remove('light'), true)
  assert.equal(controller.getSnapshot().config.wallpaperLight, '', 'configuration still returns to Aurora')
  assert.ok(controller.getSnapshot().notices.some(n => n.code === 'removeResidual'))
  controller.dispose()
})

test('reset writes all six defaults atomically, re-enables the theme, and deletes both stored slots', async () => {
  const initial = { enabled: false, glassTier: 'clear', wallpaperLight: 'upload', wallpaperDark: 'upload', wallpaperBlur: 4, wallpaperWash: 12 }
  const form = makeForm(initial)
  const deletes = []
  const { controller } = controllerFor(form, {
    fetchImpl: async (url, init) => {
      deletes.push([url, init.method])
      return { ok: true, status: 204, async json() { return { ok: true } } }
    },
  })
  assert.equal(await controller.reset(), true)
  assert.deepEqual(deletes.map(([url]) => url), [
    '/dsh-theme-miravel/wallpaper?slot=light',
    '/dsh-theme-miravel/wallpaper?slot=dark',
  ])
  assert.ok(deletes.every(([, method]) => method === 'DELETE'))
  const last = form.mutateCalls.at(-1)
  assert.equal(last.length, 6)
  assert.deepEqual(Object.fromEntries(last.map(op => [op.path[0], op.value])), DEFAULT_CONFIG)
  assert.deepEqual(controller.getSnapshot().config, normalizeConfig(DEFAULT_CONFIG))
  assert.equal(controller.getSnapshot().config.enabled, true)
  assert.equal(controller.getSnapshot().busy.reset, false)
  controller.dispose()
})

test('availability refresh HEADs only upload slots and keeps a failed slot on Aurora', async () => {
  const initial = { ...DEFAULT_CONFIG, wallpaperLight: 'upload', wallpaperDark: 'upload' }
  const form = makeForm(initial)
  const calls = []
  const { controller } = controllerFor(form, {
    options: { now: () => 777 },
    fetchImpl: async (url, init) => {
      calls.push([url, init.method])
      return { ok: url.includes('slot=light'), status: url.includes('slot=light') ? 200 : 404 }
    },
  })
  await controller.refreshAvailability()
  assert.deepEqual(calls.map(([url, method]) => [url, method]), [
    ['/dsh-theme-miravel/wallpaper?slot=light', 'HEAD'],
    ['/dsh-theme-miravel/wallpaper?slot=dark', 'HEAD'],
  ])
  assert.deepEqual(controller.getSnapshot().availability.light, { available: true, version: '777' })
  assert.deepEqual(controller.getSnapshot().availability.dark, { available: false, version: '' })
  controller.dispose()
})

test('an image that fails to decode falls back to Aurora even when HEAD succeeds', async () => {
  const initial = { ...DEFAULT_CONFIG, wallpaperLight: 'upload' }
  const form = makeForm(initial)
  const preloads = []
  const { controller } = controllerFor(form, {
    fetchImpl: async () => ({ ok: true, status: 200 }),
    options: { preloadImage: async (url) => { preloads.push(url); return false } },
  })
  await controller.refreshAvailability()
  assert.equal(preloads.length, 1)
  assert.match(preloads[0], /^\/dsh-theme-miravel\/wallpaper\?slot=light&v=/)
  assert.deepEqual(controller.getSnapshot().availability.light, { available: false, version: '' })
  assert.equal(controller.slotState('light').mode, 'missing', 'the configured slot surfaces missing/fallback state')
  controller.dispose()
})

test('upload response is decoded before it becomes visible; failure keeps Aurora and explains', async () => {
  const form = makeForm()
  const preloads = []
  const { controller } = controllerFor(form, {
    fetchImpl: async (url) => url.includes('/upload')
      ? { ok: true, status: 200, async json() { return { ok: true, version: 'host-version-7' } } }
      : { ok: true, status: 200 },
    options: { preloadImage: async (url) => { preloads.push(url); return false } },
  })
  assert.equal(await controller.upload('light', { size: 10, type: 'image/png' }), false)
  assert.match(preloads[0], /slot=light&v=host-version-7$/)
  assert.deepEqual(controller.getSnapshot().availability.light, { available: false, version: '' })
  assert.equal(controller.getSnapshot().config.wallpaperLight, 'upload')
  assert.ok(controller.getSnapshot().notices.some(n => n.code === 'decodeFailed' && n.slot === 'light'))
  controller.dispose()
})

test('two controllers on the same form observe each other and ETag changes cache-busting', async () => {
  const form = makeForm({ ...DEFAULT_CONFIG, wallpaperLight: 'upload' })
  const a = controllerFor(form).controller
  const b = controllerFor(form).controller
  a.setField('glassTier', 'clear')
  await a.flush()
  assert.equal(b.getSnapshot().config.glassTier, 'clear', 'an accepted write in one window reaches the other')
  assert.equal(b.getSnapshot().hostConfig.glassTier, 'clear')
  a.dispose()
  b.dispose()

  const etagForm = makeForm({ ...DEFAULT_CONFIG, wallpaperLight: 'upload' })
  const preloads = []
  const etagController = controllerFor(etagForm, {
    fetchImpl: async () => ({
      ok: true, status: 200,
      headers: { get(name) { return name === 'etag' ? '"live-42"' : null } },
    }),
    options: { preloadImage: async (url) => { preloads.push(url); return true } },
  }).controller
  await etagController.refreshAvailability()
  assert.deepEqual(etagController.getSnapshot().availability.light, { available: true, version: 'live-42' })
  assert.match(preloads[0], /slot=light&v=live-42$/)
  etagController.dispose()
})

test('dispose clears timers, unsubscribes both observers and ignores late writes', async () => {
  const form = makeForm()
  const { controller, timers } = controllerFor(form)
  controller.setField('glassTier', 'clear')
  assert.equal(timers.pending.size, 1)
  controller.dispose()
  assert.equal(timers.pending.size, 0)
  assert.equal(form.listeners.size, 0)
  assert.equal(controller.setField('glassTier', 'regular'), false)
  form.push({ wallpaperBlur: 50 })
  assert.equal(controller.getSnapshot().config.glassTier, 'clear', 'disposed controller is frozen')
})
