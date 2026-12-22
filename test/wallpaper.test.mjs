import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DEFAULT_CONFIG } from '../src/shared/config.js'
import {
  CONVERSATION_BACKDROP_SELECTOR,
  STAGE_SELECTORS,
  WALLPAPER_PAINT_SELECTORS,
  WALLPAPER_FILL_FILTER,
  WALLPAPER_MAIN_SATURATION,
  auroraImage,
  localWallpaperUrl,
  slotState,
  wallpaperCss,
  wallpaperVariables,
  wallpaperVariablesCss,
} from '../src/shared/wallpaper.js'
import {
  MAX_UPLOAD_BYTES,
  availabilitySync,
  handleUpload,
  handleWallpaperRoute,
  inspectWallpaper,
  isSameOriginRequest,
  parseSlotRequest,
  resolveDataDir,
  slotFileNames,
  sniffImageType,
} from '../src/host/wallpaper.js'

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('miravel-png')])
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('miravel-jpeg')])
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0x18, 0, 0, 0]), Buffer.from('WEBP'), Buffer.from('miravel-webp')])
const AVIF = Buffer.concat([Buffer.from([0, 0, 0, 20]), Buffer.from('ftypavis'), Buffer.from([0, 0, 0, 0]), Buffer.from('mif1')])

function stripComments(text) { return text.replace(/\/\*[\s\S]*?\*\//g, '') }

test('wallpaper CSS paints the main conversation frame, inner stages, and the expanded right sidebar', () => {
  const css = stripComments(wallpaperCss(DEFAULT_CONFIG))
  assert.deepEqual(Array.from(STAGE_SELECTORS), ['[data-conversation-content]', '[data-sidebar-right-panel][data-sidebar-right-open]'])
  assert.equal(CONVERSATION_BACKDROP_SELECTOR, '[data-dsh-center-col] div[data-phase]:has([data-conversation-content])')
  assert.deepEqual(Array.from(WALLPAPER_PAINT_SELECTORS), [CONVERSATION_BACKDROP_SELECTOR, ...STAGE_SELECTORS])
  assert.ok(css.includes(`${CONVERSATION_BACKDROP_SELECTOR} { position: relative; isolation: isolate; background-color: transparent; }`))
  assert.ok(css.includes(`${CONVERSATION_BACKDROP_SELECTOR} [data-conversation-content]::before,\n${CONVERSATION_BACKDROP_SELECTOR} [data-conversation-content]::after { display: none; }`), 'main conversation paints only the outer backdrop, never both layers')
  for (const selector of WALLPAPER_PAINT_SELECTORS) {
    assert.ok(css.includes(`${selector}::before`), `${selector} needs its fill layer`)
    assert.ok(css.includes(`${selector}::after`), `${selector} needs its main layer`)
  }
  assert.doesNotMatch(css, /\[data-sidebar-right-panel\]::(?:before|after)/, 'collapsed panel is off-screen and must not paint a stage')
  assert.doesNotMatch(css, /\[data-sidebar-right-panel\]\s*\{[^}]*isolation/, 'do not create a stacking context while collapsed')
  for (const forbidden of ['body::before', 'body::after', '#root', '.sidebarCol', '.rightbarCol', '[data-sidebar-scrollport]', '[data-global-panel]', '[data-dsh-bottom-panel]', '.topStrip']) {
    assert.ok(!css.includes(forbidden), `${forbidden} must not be a wallpaper stage`)
  }
  // No arbitrary pseudo-element rule: each paint layer names an approved backdrop or stage.
  const pseudoBlocks = css.split('@media')[0]
  for (const match of pseudoBlocks.matchAll(/([^{}]+)::(?:before|after)\s*(?=\{)/g)) {
    assert.ok(WALLPAPER_PAINT_SELECTORS.some(selector => match[1].includes(selector)), match[1].trim())
  }
  assert.equal((css.match(/\[data-conversation-content\]::before/g) ?? []).length, 5, 'four paint layers for embedded use plus the main-frame suppression rule')
  assert.equal((css.match(/\[data-dsh-center-col\] div\[data-phase\]:has\(\[data-conversation-content\]\)::before/g) ?? []).length, 4, 'the outer backdrop follows the same light, dark and fallback paths')
})

test('the right Sidebar carries one continuous frosted tint across its entire stage', () => {
  const css = stripComments(wallpaperCss(DEFAULT_CONFIG))
  const tint = 'linear-gradient(var(--mvt-glass-tint), var(--mvt-glass-tint))'
  assert.ok(css.includes(`[data-sidebar-right-panel][data-sidebar-right-open]::after {\n  background-image: ${tint}, var(--mvt-wp-main-light);\n  background-size: 100% 100%, 100% 100%, contain;`))
  assert.ok(css.includes(`body[data-ds-dark-theme] [data-sidebar-right-panel][data-sidebar-right-open]::after {\n  background-image: ${tint}, var(--mvt-wp-main-dark);`))
  // The extra leading layer must not make a custom wallpaper's contained image
  // stretch: tint, veil and the image together take the three declared sizes.
  const custom = stripComments(wallpaperCss(
    { ...DEFAULT_CONFIG, wallpaperLight: 'upload' },
    { light: { available: true, version: '7' } },
  ))
  assert.ok(custom.includes('background-size: 100% 100%, 100% 100%, contain;'))
  const customVars = wallpaperVariables({ ...DEFAULT_CONFIG, wallpaperLight: 'upload' }, { light: { available: true, version: '7' } })
  assert.equal(customVars['--mvt-wp-main-light'], 'linear-gradient(rgba(247,245,253,.86),rgba(247,245,253,.86)),url("/dsh-theme-miravel/wallpaper?slot=light&v=7")', 'the custom veil and image remain two separate layers below the tint')
  // Hidden stages keep no artwork, including the tint layer.
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-transparency'), css.indexOf('@media (forced-colors: active)'))
  assert.ok(reduced.includes('[data-sidebar-right-panel][data-sidebar-right-open]::after'))
  assert.match(reduced, /display: none/)
  // The tint is on the opaque wallpaper stage, never a new root/body layer.
  assert.match(css, /\[data-dsh-center-col\] div\[data-phase\]:has\(\[data-conversation-content\]\)::after/)
  assert.ok(!css.includes('body::before') && !css.includes('body::after'))
})

test('custom composition uses contain main, cover blurred extension, 144px overscan and clip', () => {
  const config = { ...DEFAULT_CONFIG, wallpaperLight: 'upload', wallpaperDark: 'upload' }
  const availability = {
    light: { available: true, version: '111' },
    dark: { available: true, version: '222' },
  }
  const css = wallpaperCss(config, availability)
  assert.match(css, /background-size: 100% 100%, contain;/)
  assert.match(css, /background-position: center, center;/)
  assert.match(css, /background-size: cover;/)
  assert.match(css, /inset: calc\(-1 \* var\(--mvt-wp-fill-overscan, 144px\)\)/)
  assert.match(css, /clip-path: inset\(var\(--mvt-wp-fill-overscan, 144px\)\);/)
  assert.match(wallpaperVariablesCss(config, availability), /--mvt-wp-fill-overscan: 144px/)
  assert.equal(WALLPAPER_FILL_FILTER, 'blur(56px) saturate(112%)')
  assert.equal(WALLPAPER_MAIN_SATURATION, 'saturate(106%)')
  const variables = wallpaperVariables(config, availability)
  assert.equal(variables['--mvt-wp-fill-filter-light'], 'blur(56px) saturate(112%)')
  assert.equal(variables['--mvt-wp-main-filter-light'], 'blur(var(--mvt-wp-blur)) saturate(106%)')
  assert.equal(variables['--mvt-wp-fill-filter-dark'], 'blur(56px) saturate(112%)')
  assert.match(variables['--mvt-wp-fill-light'], /^linear-gradient\(rgba\(247,245,253,\.86\),rgba\(247,245,253,\.86\)\),url\("\/dsh-theme-miravel\/wallpaper\?slot=light&v=111"\)$/)
  assert.match(variables['--mvt-wp-main-dark'], /url\("\/dsh-theme-miravel\/wallpaper\?slot=dark&v=222"\)/)
  assert.ok(!variables['--mvt-wp-fill-light'].includes('https://'))
  assert.ok(!variables['--mvt-wp-fill-light'].includes('base64'))
  const bare = stripComments(css)
  assert.ok(!bare.includes('background-size: cover,') && !bare.includes('object-fit'))
})

test('the veil is 86% by default, follows wash, and blur only changes the main variable', () => {
  const base = wallpaperVariables(DEFAULT_CONFIG)
  assert.equal(base['--mvt-wp-veil-light'], 'rgba(247,245,253,.86)')
  assert.equal(base['--mvt-wp-veil-dark'], 'rgba(7,12,24,.86)')
  assert.equal(base['--mvt-wp-blur'], '32px')
  const zero = wallpaperVariables({ ...DEFAULT_CONFIG, wallpaperBlur: 0, wallpaperWash: 90 })
  assert.equal(zero['--mvt-wp-blur'], '0px')
  assert.equal(zero['--mvt-wp-fill-filter-light'], 'none', 'Aurora ignores blur')
  assert.equal(zero['--mvt-wp-main-filter-light'], 'none')
  assert.equal(zero['--mvt-wp-veil-light'], 'rgba(247,245,253,.9)')
  const eighty = wallpaperVariables({ ...DEFAULT_CONFIG, wallpaperLight: 'upload', wallpaperBlur: 80 }, { light: { available: true, version: 3 } })
  assert.equal(eighty['--mvt-wp-blur'], '80px')
  assert.equal(eighty['--mvt-wp-fill-filter-light'], 'blur(56px) saturate(112%)', 'edge extension blur stays fixed')
  assert.equal(eighty['--mvt-wp-main-filter-light'], 'blur(var(--mvt-wp-blur)) saturate(106%)')
})

test('Aurora is the empty fallback and independently replaces only a missing slot', () => {
  const defaultVars = wallpaperVariables(DEFAULT_CONFIG)
  for (const mode of ['light', 'dark']) {
    assert.match(defaultVars[`--mvt-wp-fill-${mode}`], /radial-gradient/)
    assert.equal(defaultVars[`--mvt-wp-main-${mode}`], 'none')
    assert.equal(defaultVars[`--mvt-wp-fill-filter-${mode}`], 'none')
    assert.equal(defaultVars[`--mvt-wp-main-filter-${mode}`], 'none')
  }
  const aurora = auroraImage('light')
  assert.match(aurora, /^linear-gradient\(rgba\(247,245,253,\.16\),rgba\(247,245,253,\.16\)\),radial-gradient/)
  assert.match(aurora, /radial-gradient\(ellipse at 16% 18%/) // astralPurple
  assert.match(aurora, /radial-gradient\(ellipse at 86% 86%/) // moonlightCyan
  assert.match(aurora, /radial-gradient\(ellipse at 78% 28%/) // amethyst
  assert.match(aurora, /linear-gradient\(135deg,#F9F7FE 0%,#EFEEFF 28%,#E2F0FE 56%,#DCF4F9 80%,#E1F8F5 100%\)$/)
  assert.match(auroraImage('dark'), /linear-gradient\(135deg,#070C18 0%,#1C1135 30%,#0C203D 58%,#002C38 82%,#023232 100%\)$/)
  const mixed = { ...DEFAULT_CONFIG, wallpaperLight: 'upload', wallpaperDark: '' }
  const withLight = wallpaperVariables(mixed, { light: { available: true, version: 9 }, dark: { available: true, version: 1 } })
  assert.match(withLight['--mvt-wp-main-light'], /slot=light/)
  assert.equal(withLight['--mvt-wp-main-dark'], 'none')
  assert.match(withLight['--mvt-wp-fill-dark'], /radial-gradient/)
  assert.equal(slotState('light', mixed, { light: { available: true, version: 9 } }).mode, 'custom')
  assert.equal(slotState('dark', mixed, { dark: true }).mode, 'aurora')
})

test('config upload without an available file is missing → Aurora, not a broken URL', () => {
  const config = { ...DEFAULT_CONFIG, wallpaperLight: 'upload', wallpaperDark: 'upload' }
  const variables = wallpaperVariables(config, { light: false, dark: { available: true, version: 8 } })
  assert.equal(variables['--mvt-wp-main-light'], 'none')
  assert.match(variables['--mvt-wp-fill-light'], /radial-gradient/)
  assert.ok(!variables['--mvt-wp-fill-light'].includes('url('))
  assert.match(variables['--mvt-wp-main-dark'], /slot=dark/)
  assert.equal(slotState('light', config, {}).mode, 'missing')
})

test('stage CSS hides wallpaper for reduced transparency, more contrast and forced colors', () => {
  const css = wallpaperCss(DEFAULT_CONFIG)
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)'), css.indexOf('@media (forced-colors: active)'))
  const forced = css.slice(css.indexOf('@media (forced-colors: active)'))
  for (const mode of [reduced, forced]) {
    for (const selector of WALLPAPER_PAINT_SELECTORS) {
      assert.ok(mode.includes(`${selector}::before`), `${selector} fill must be hidden by the accessibility fallback`)
      assert.ok(mode.includes(`${selector}::after`), `${selector} main layer must be hidden by the accessibility fallback`)
    }
    assert.match(mode, /display: none/)
  }
  assert.match(forced, /display: none; background-image: none;/)
})

test('local URL generator is fixed-slot and sanitises its cache-busting token', () => {
  assert.equal(localWallpaperUrl('light', '12:34"><script>'), '/dsh-theme-miravel/wallpaper?slot=light&v=1234script')
  assert.throws(() => localWallpaperUrl('../etc/passwd', '1'), /unknown wallpaper slot/)
  const vars = wallpaperVariables({ ...DEFAULT_CONFIG, wallpaperDark: 'upload' }, { dark: { available: true, version: 'a b"c' } })
  assert.ok(!vars['--mvt-wp-main-dark'].includes(' '))
  assert.ok(vars['--mvt-wp-main-dark'].includes('v=abc'))
  assert.ok(wallpaperVariablesCss(DEFAULT_CONFIG).includes('--mvt-wp-blur: 32px;'))
})

test('magic sniff accepts PNG/JPEG/WebP/AVIF and rejects SVG/GIF/HTML', () => {
  assert.equal(sniffImageType(PNG), 'png')
  assert.equal(sniffImageType(JPEG), 'jpeg')
  assert.equal(sniffImageType(WEBP), 'webp')
  assert.equal(sniffImageType(AVIF), 'avif')
  for (const bytes of [
    Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
    Buffer.from('GIF89a\x00\x00'),
    Buffer.from('<html><body>not an image</body></html>'),
    Buffer.from('not an image at all'),
    Buffer.from([0, 0, 0, 20, ...Buffer.from('ftypheic'), 0, 0, 0, 0]),
  ]) assert.equal(sniffImageType(bytes), null)
})

test('resolveDataDir uses $DSH_HOME and falls back to ~/.dsh without pre-creating it', () => {
  assert.equal(resolveDataDir({ DSH_HOME: '/tmp/mvt-home' }, '/ignored'), '/tmp/mvt-home/dsh-theme-miravel')
  assert.equal(resolveDataDir({}, '/Users/example'), '/Users/example/.dsh/dsh-theme-miravel')
  assert.deepEqual(slotFileNames('light'), ['wallpaper-light.png', 'wallpaper-light.jpg', 'wallpaper-light.webp', 'wallpaper-light.avif'])
  assert.throws(() => slotFileNames('../light'))
  assert.equal(MAX_UPLOAD_BYTES, 20 * 1024 * 1024)
})

test('same-origin guard rejects a foreign Origin or cross-site fetch metadata', () => {
  assert.equal(isSameOriginRequest({ headers: { host: '127.0.0.1:1', origin: 'http://127.0.0.1:1' } }), true)
  assert.equal(isSameOriginRequest({ headers: { host: '127.0.0.1:1', origin: 'https://evil.example' } }), false)
  assert.equal(isSameOriginRequest({ headers: { host: '127.0.0.1:1', origin: 'null' } }), false)
  assert.equal(isSameOriginRequest({ headers: { host: '127.0.0.1:1', 'sec-fetch-site': 'cross-site' } }), false)
  assert.equal(isSameOriginRequest({ headers: { host: '127.0.0.1:1', 'sec-fetch-site': 'same-origin' } }), true)
  assert.equal(parseSlotRequest({ url: '/dsh-theme-miravel/wallpaper?slot=light&v=1' }).slot, 'light')
  assert.equal(parseSlotRequest({ url: '/dsh-theme-miravel/wallpaper?slot=../../etc/passwd' }).valid, false)
})

async function startWallpaperServer(t, dataDir, { maxBytes } = {}) {
  const server = http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://dsh.internal')
    try {
      if (pathname === '/dsh-theme-miravel/wallpaper') return await handleWallpaperRoute(req, res, { dataDir })
      if (pathname === '/dsh-theme-miravel/wallpaper/upload') {
        const { slot, valid } = parseSlotRequest(req)
        if (!valid) { res.writeHead(400, { 'Content-Type': 'application/json' }); res.end('{"ok":false,"error":"invalid-slot"}'); return }
        return await handleUpload(req, res, { dataDir, slot, ...(maxBytes === undefined ? {} : { maxBytes }) })
      }
      res.writeHead(404); res.end()
    } catch (error) {
      res.writeHead(500); res.end(String(error?.stack ?? error))
    }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  t.after(() => new Promise(resolve => server.closeAllConnections?.() ?? resolve()))
  return `http://127.0.0.1:${server.address().port}`
}

function rawRequest(url, { method = 'POST', headers = {}, chunks = [] } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (res) => {
      const chunksOut = []
      res.on('data', chunk => chunksOut.push(chunk))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunksOut).toString('utf8') }))
    })
    req.on('error', reject)
    for (const chunk of chunks) req.write(chunk)
    req.end()
  })
}

test('upload → GET/HEAD → ETag/304 → overwrite → DELETE through real HTTP handlers', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'mvt-wallpaper-'))
  t.after(() => rm(dataDir, { recursive: true, force: true }))
  const base = await startWallpaperServer(t, dataDir)
  const uploadUrl = `${base}/dsh-theme-miravel/wallpaper/upload?slot=light`
  const slotUrl = `${base}/dsh-theme-miravel/wallpaper?slot=light&v=cache-bust`

  const up = await fetch(uploadUrl, { method: 'POST', body: PNG, headers: { 'Content-Type': 'text/plain' } })
  assert.equal(up.status, 200)
  const upBody = await up.json()
  assert.equal(upBody.ok, true)
  assert.equal(upBody.type, 'image/png')
  assert.equal(upBody.bytes, PNG.length)
  assert.equal(await readFile(join(dataDir, 'wallpaper-light.png'), 'utf8'), PNG.toString('utf8'))
  const meta = JSON.parse(await readFile(join(dataDir, 'meta.json'), 'utf8'))
  assert.equal(meta.light.file, 'wallpaper-light.png')
  assert.match(meta.light.sha256, /^[0-9a-f]{64}$/)

  const get = await fetch(slotUrl)
  assert.equal(get.status, 200)
  assert.equal(get.headers.get('content-type'), 'image/png')
  assert.equal(get.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(get.headers.get('cache-control'), 'private, max-age=0, must-revalidate')
  const etag = get.headers.get('etag')
  assert.match(etag, /^"[0-9a-f]+-[0-9a-f]+"$/)
  assert.deepEqual(Buffer.from(await get.arrayBuffer()), PNG)

  const head = await fetch(slotUrl, { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(head.headers.get('content-length'), String(PNG.length))
  assert.equal((await head.arrayBuffer()).byteLength, 0)

  const cached = await fetch(slotUrl, { headers: { 'If-None-Match': etag } })
  assert.equal(cached.status, 304)
  assert.equal((await cached.arrayBuffer()).byteLength, 0)

  // Overwrite with JPEG: same slot, new extension, old PNG must be gone.
  const replace = await fetch(uploadUrl, { method: 'POST', body: JPEG })
  assert.equal(replace.status, 200)
  assert.equal((await replace.json()).type, 'image/jpeg')
  assert.equal((await inspectWallpaper(dataDir, 'light')).ext, 'jpg')
  await assert.rejects(readFile(join(dataDir, 'wallpaper-light.png')), { code: 'ENOENT' })
  assert.equal((await fetch(slotUrl)).headers.get('content-type'), 'image/jpeg')

  // Invalid format never damages the current slot.
  const bad = await fetch(uploadUrl, { method: 'POST', body: Buffer.from('<svg></svg>') })
  assert.equal(bad.status, 415)
  assert.equal((await inspectWallpaper(dataDir, 'light')).type, 'jpeg')

  const del = await fetch(`${base}/dsh-theme-miravel/wallpaper?slot=light`, { method: 'DELETE' })
  assert.equal(del.status, 204)
  assert.equal((await fetch(slotUrl)).status, 404)
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper?slot=light`, { method: 'DELETE' })).status, 204)
  assert.deepEqual(availabilitySync(dataDir, 'light'), { available: false, version: '' })
})

test('both slots are independent, invalid slot/path and wrong methods are rejected', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'mvt-wallpaper-'))
  t.after(() => rm(dataDir, { recursive: true, force: true }))
  const base = await startWallpaperServer(t, dataDir)
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper/upload?slot=dark`, { method: 'POST', body: AVIF })).status, 200)
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper?slot=dark`)).headers.get('content-type'), 'image/avif')
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper?slot=light`)).status, 404)
  for (const slot of ['', 'foo', '../light', '/etc/passwd', 'light/../dark']) {
    const suffix = slot === '' ? '' : `?slot=${encodeURIComponent(slot)}`
    assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper${suffix}`)).status, 400, slot)
    assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper/upload${suffix}`, { method: 'POST', body: PNG })).status, 400, slot)
  }
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper?slot=dark`, { method: 'POST', body: PNG })).status, 405)
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper/upload?slot=dark`, { method: 'GET' })).status, 405)
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper?slot=dark`, { method: 'DELETE', headers: { Origin: 'https://evil.example' } })).status, 403)
  assert.equal((await fetch(`${base}/dsh-theme-miravel/wallpaper/upload?slot=dark`, { method: 'POST', body: PNG, headers: { Origin: 'https://evil.example' } })).status, 403)
  // Only the two fixed files can be written: no user-controlled filename.
  assert.equal((await inspectWallpaper(dataDir, 'dark')).found, true)
})

test('upload limit is a real 20 MiB cap and chunked streaming returns 413', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'mvt-wallpaper-'))
  t.after(() => rm(dataDir, { recursive: true, force: true }))
  const base = await startWallpaperServer(t, dataDir)
  const overDeclared = await rawRequest(`${base}/dsh-theme-miravel/wallpaper/upload?slot=light`, {
    headers: { 'Content-Length': String(MAX_UPLOAD_BYTES + 1), 'Sec-Fetch-Site': 'same-origin' },
  })
  assert.equal(overDeclared.status, 413)
  assert.equal(JSON.parse(overDeclared.body).error, 'too-large')
  assert.equal(await inspectWallpaper(dataDir, 'light').then(info => info.found), false)

  // A much smaller cap lets the test exercise the streaming path with chunked encoding.
  const tiny = await startWallpaperServer(t, dataDir, { maxBytes: 64 })
  const chunked = await rawRequest(`${tiny}/dsh-theme-miravel/wallpaper/upload?slot=dark`, {
    headers: { 'Sec-Fetch-Site': 'same-origin' },
    chunks: [PNG, Buffer.alloc(80, 1)],
  })
  assert.equal(chunked.status, 413)
  assert.equal(await inspectWallpaper(dataDir, 'dark').then(info => info.found), false)
  const files = await import('node:fs/promises').then(fs => fs.readdir(dataDir))
  assert.ok(!files.some(name => name.startsWith('.upload-')), 'temp file cleaned after over-limit stream')
})

test('corrupt or non-image slot files are reported unavailable for Aurora fallback', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'mvt-corrupt-'))
  t.after(() => rm(dataDir, { recursive: true, force: true }))
  await mkdir(dataDir, { recursive: true })
  await writeFile(join(dataDir, 'wallpaper-light.png'), Buffer.from('<html>not png</html>'))
  assert.equal((await inspectWallpaper(dataDir, 'light')).found, false)
  assert.equal(availabilitySync(dataDir, 'light').available, false)
  const vars = wallpaperVariables({ ...DEFAULT_CONFIG, wallpaperLight: 'upload' }, { light: availabilitySync(dataDir, 'light') })
  assert.equal(vars['--mvt-wp-main-light'], 'none')
})
