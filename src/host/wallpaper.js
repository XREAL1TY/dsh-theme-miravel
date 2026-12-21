/**
 * Local wallpaper persistence and the fixed, same-origin HTTP surface.
 *
 * Pure Node: all functions accept a data directory, so tests can exercise the
 * real streaming/rename/GET/HEAD/DELETE behaviour without booting DSH. The
 * public URL is never derived from a request-supplied pathname: one of two
 * slot names selects one of a small closed set of fixed filenames.
 */
import { createHash, randomUUID } from 'node:crypto'
import { createReadStream, lstatSync, readSync, openSync, closeSync } from 'node:fs'
import { lstat, mkdir, open, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { WALLPAPER_MAX_BYTES, WALLPAPER_ROUTE, WALLPAPER_UPLOAD_ROUTE } from '../shared/wallpaper.js'

export const DATA_DIR_NAME = 'dsh-theme-miravel'
export const SLOTS = Object.freeze(['light', 'dark'])
export const MAX_UPLOAD_BYTES = WALLPAPER_MAX_BYTES
export const IMAGE_TYPES = Object.freeze({
  png: Object.freeze({ ext: 'png', mime: 'image/png' }),
  jpeg: Object.freeze({ ext: 'jpg', mime: 'image/jpeg' }),
  webp: Object.freeze({ ext: 'webp', mime: 'image/webp' }),
  avif: Object.freeze({ ext: 'avif', mime: 'image/avif' }),
})
const EXTENSIONS = ['png', 'jpg', 'webp', 'avif']

/** $DSH_HOME/dsh-theme-miravel, with the documented ~/.dsh fallback. */
export function resolveDataDir(env = process.env, home = homedir()) {
  const configured = typeof env?.DSH_HOME === 'string' && env.DSH_HOME.trim() !== ''
    ? resolve(env.DSH_HOME)
    : join(home, '.dsh')
  return join(configured, DATA_DIR_NAME)
}

export function isValidSlot(slot) {
  return slot === 'light' || slot === 'dark'
}

export function slotFileNames(slot) {
  if (!isValidSlot(slot)) throw new TypeError('slot must be light or dark')
  return EXTENSIONS.map(ext => `wallpaper-${slot}.${ext}`)
}

function asBuffer(input) {
  if (Buffer.isBuffer(input)) return input
  if (input instanceof Uint8Array) return Buffer.from(input.buffer, input.byteOffset, input.byteLength)
  throw new TypeError('expected bytes')
}

/**
 * Magic-byte identification only: PNG, JPEG, WebP or AVIF. SVG/GIF/HTML and
 * content type headers are never trusted.
 */
export function sniffImageType(input) {
  let b
  try { b = asBuffer(input) } catch { return null }
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
    && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return 'png'
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg'
  if (b.length >= 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  if (b.length >= 16 && b.toString('ascii', 4, 8) === 'ftyp') {
    const boxSize = b.readUInt32BE(0)
    const major = b.toString('ascii', 8, 12)
    if (major === 'avif' || major === 'avis') return 'avif'
    const end = Math.min(b.length, Math.max(16, boxSize))
    for (let at = 16; at + 4 <= end; at += 4) {
      const brand = b.toString('ascii', at, at + 4)
      if (brand === 'avif' || brand === 'avis') return 'avif'
    }
  }
  return null
}

function metaPath(dataDir) { return join(dataDir, 'meta.json') }

async function readMeta(dataDir) {
  try {
    const raw = JSON.parse(await readFile(metaPath(dataDir), 'utf8'))
    return raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  } catch {
    return {}
  }
}

async function writeMeta(dataDir, meta) {
  const tmp = join(dataDir, `.meta-${randomUUID()}.tmp`)
  try {
    await writeFile(tmp, `${JSON.stringify(meta, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
    await rename(tmp, metaPath(dataDir))
  } finally {
    await rm(tmp, { force: true }).catch(() => {})
  }
}

async function updateMeta(dataDir, slot, record) {
  const meta = await readMeta(dataDir)
  if (record === null) delete meta[slot]
  else meta[slot] = record
  await writeMeta(dataDir, meta).catch(() => {})
}

function validImageHeader(file) {
  let fd
  try {
    fd = openSync(file, 'r')
    const head = Buffer.alloc(64)
    const bytes = readSync(fd, head, 0, head.length, 0)
    return sniffImageType(head.subarray(0, bytes))
  } catch {
    return null
  } finally {
    if (fd !== undefined) { try { closeSync(fd) } catch {} }
  }
}

function etagFor(info) {
  return `"${info.bytes.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`
}

/**
 * Locate and validate one fixed slot. Checks the magic bytes so a corrupt or
 * truncated file is treated as missing and the caller can fall back to Aurora.
 */
export async function inspectWallpaper(dataDir, slot) {
  if (!isValidSlot(slot)) throw new TypeError('slot must be light or dark')
  for (const ext of EXTENSIONS) {
    const file = join(dataDir, `wallpaper-${slot}.${ext}`)
    try {
      const st = await lstat(file)
      if (!st.isFile() || st.isSymbolicLink()) continue
      const type = validImageHeader(file)
      if (type === null) return { found: false, corrupt: true, path: file }
      const info = {
        found: true, path: file, ext, type, mime: IMAGE_TYPES[type].mime,
        bytes: st.size, mtimeMs: st.mtimeMs,
      }
      info.etag = etagFor(info)
      return info
    } catch (error) {
      if (error?.code === 'ENOENT') continue
      return { found: false, error: error?.code ?? String(error) }
    }
  }
  return { found: false }
}

/** Synchronous availability for the synchronous index-inject listener. */
export function availabilitySync(dataDir, slot) {
  if (!isValidSlot(slot)) throw new TypeError('slot must be light or dark')
  for (const ext of EXTENSIONS) {
    const file = join(dataDir, `wallpaper-${slot}.${ext}`)
    try {
      const st = lstatSync(file)
      if (!st.isFile() || st.isSymbolicLink()) continue
      const type = validImageHeader(file)
      if (type === null) continue
      return { available: true, version: String(Math.trunc(st.mtimeMs)) }
    } catch {
      // Try the next fixed extension; never follow a path from a request.
    }
  }
  return { available: false, version: '' }
}

/** Availability for both slots, checking only slots the config says to load. */
export function wallpaperAvailability(config, dataDir) {
  const availability = {}
  for (const slot of SLOTS) {
    const field = slot === 'light' ? 'wallpaperLight' : 'wallpaperDark'
    availability[slot] = config[field] === 'upload'
      ? availabilitySync(dataDir, slot)
      : { available: false, version: '' }
  }
  return availability
}

function json(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  })
  res.end(payload)
}

function text(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  })
  res.end(body)
}

export function parseSlotRequest(request) {
  const url = new URL(request.url ?? '/', 'http://dsh.internal')
  const raw = url.searchParams.get('slot')
  return { slot: raw, valid: raw === 'light' || raw === 'dark', url }
}

/**
 * Request-derived origin guard. DSH authentication is still checked first by
 * the registered route; this blocks a cross-origin browser request that
 * happens to carry a valid session cookie.
 */
export function isSameOriginRequest(request) {
  const origin = request.headers?.origin
  if (typeof origin === 'string' && origin !== '') {
    try {
      const parsed = new URL(origin)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
      return parsed.host === request.headers.host
    } catch { return false }
  }
  const site = request.headers?.['sec-fetch-site']
  if (typeof site === 'string' && site !== '' && site !== 'same-origin' && site !== 'none') return false
  return true
}

async function deleteSlotFiles(dataDir, slot) {
  let failed = false
  for (const name of slotFileNames(slot)) {
    try { await rm(join(dataDir, name), { force: true }) } catch { failed = true }
  }
  await updateMeta(dataDir, slot, null)
  return !failed
}

/** POST raw bytes. Streams with a hard cap to a temp file, sniffs, then renames. */
export async function handleUpload(req, res, { dataDir, slot, maxBytes = MAX_UPLOAD_BYTES }) {
  if (!isValidSlot(slot)) return json(res, 400, { ok: false, error: 'invalid-slot' })
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method-not-allowed' }, { Allow: 'POST' })
  if (!isSameOriginRequest(req)) return json(res, 403, { ok: false, error: 'cross-origin' })
  const declared = Number(req.headers?.['content-length'])
  if (Number.isFinite(declared) && declared > maxBytes) {
    return json(res, 413, { ok: false, error: 'too-large', maxBytes }, { Connection: 'close' })
  }
  if (Number.isFinite(declared) && declared === 0) return json(res, 400, { ok: false, error: 'empty' })

  await mkdir(dataDir, { recursive: true, mode: 0o700 })
  const tmp = join(dataDir, `.upload-${slot}-${randomUUID()}.tmp`)
  let handle
  let bytes = 0
  let exceeded = false
  let responded = false
  const hash = createHash('sha256')
  try {
    handle = await open(tmp, 'wx', 0o600)
    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      if (exceeded) continue // drain the rest without writing or counting it
      bytes += buffer.length
      if (bytes > maxBytes) {
        exceeded = true
        await handle.close()
        handle = undefined
        await rm(tmp, { force: true })
        json(res, 413, { ok: false, error: 'too-large', maxBytes }, { Connection: 'close' })
        responded = true
        continue
      }
      hash.update(buffer)
      await handle.write(buffer)
    }
    if (exceeded) return
    if (handle !== undefined) { await handle.close(); handle = undefined }
    if (bytes === 0) return json(res, 400, { ok: false, error: 'empty' })
    // Only read magic bytes from the already-capped local temp file.
    const fd = await open(tmp, 'r')
    const head = Buffer.alloc(64)
    await fd.read(head, 0, head.length, 0)
    await fd.close()
    const type = sniffImageType(head)
    if (type === null) {
      await rm(tmp, { force: true })
      return json(res, 415, { ok: false, error: 'unsupported-type', accept: ['image/png', 'image/jpeg', 'image/webp', 'image/avif'] })
    }
    const { ext, mime } = IMAGE_TYPES[type]
    const target = join(dataDir, `wallpaper-${slot}.${ext}`)
    // Same-directory rename is atomic; replace the previous file first if it
    // has another extension, then remove those stale siblings.
    await rename(tmp, target)
    for (const name of slotFileNames(slot)) {
      const file = join(dataDir, name)
      if (file !== target) await rm(file, { force: true })
    }
    const st = await stat(target)
    const sha256 = hash.digest('hex')
    await updateMeta(dataDir, slot, {
      file: `wallpaper-${slot}.${ext}`, type: mime, bytes, sha256, uploadedAt: new Date().toISOString(),
    })
    json(res, 200, {
      ok: true, slot, bytes, type: mime, ext,
      version: String(Math.trunc(st.mtimeMs)),
    })
  } catch (error) {
    if (handle !== undefined) { try { await handle.close() } catch {} }
    await rm(tmp, { force: true }).catch(() => {})
    if (!responded && !res.headersSent) json(res, 500, { ok: false, error: 'upload-failed' })
    else if (!res.writableEnded) { try { res.end() } catch {} }
  }
}

/** GET/HEAD read an existing fixed slot; DELETE removes it idempotently. */
export async function handleSlot(req, res, { dataDir, slot }) {
  if (!isValidSlot(slot)) return json(res, 400, { ok: false, error: 'invalid-slot' })
  const method = req.method ?? 'GET'
  if (method === 'DELETE') {
    if (!isSameOriginRequest(req)) return json(res, 403, { ok: false, error: 'cross-origin' })
    try {
      await mkdir(dataDir, { recursive: true, mode: 0o700 })
      const ok = await deleteSlotFiles(dataDir, slot)
      if (!ok) return json(res, 500, { ok: false, error: 'delete-failed' })
      res.writeHead(204, { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      res.end()
      return
    } catch {
      return json(res, 500, { ok: false, error: 'delete-failed' })
    }
  }
  if (method !== 'GET' && method !== 'HEAD') {
    return json(res, 405, { ok: false, error: 'method-not-allowed' }, { Allow: 'GET, HEAD, DELETE' })
  }
  let info
  try {
    info = await inspectWallpaper(dataDir, slot)
  } catch {
    return text(res, 500, 'wallpaper read failed')
  }
  if (info.found !== true) return text(res, 404, 'wallpaper not found')
  const etag = info.etag
  if (req.headers?.['if-none-match'] === etag) {
    res.writeHead(304, { ETag: etag, 'Cache-Control': 'private, max-age=0, must-revalidate' })
    res.end()
    return
  }
  const headers = {
    'Content-Type': info.mime,
    'Content-Length': info.bytes,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, max-age=0, must-revalidate',
    ETag: etag,
    'Accept-Ranges': 'none',
  }
  if (method === 'HEAD') {
    res.writeHead(200, headers)
    res.end()
    return
  }
  res.writeHead(200, headers)
  await new Promise((resolveDone) => {
    const stream = createReadStream(info.path)
    stream.on('error', () => { try { res.destroy() } catch {} resolveDone() })
    res.on('close', resolveDone)
    res.on('finish', resolveDone)
    stream.pipe(res)
  })
}

/** Exact route dispatcher for `/dsh-theme-miravel/wallpaper`. */
export async function handleWallpaperRoute(req, res, { dataDir }) {
  const parsed = parseSlotRequest(req)
  if (!parsed.valid) return json(res, 400, { ok: false, error: 'invalid-slot' })
  return handleSlot(req, res, { dataDir, slot: parsed.slot })
}

/** Exact route dispatcher for `/dsh-theme-miravel/wallpaper/upload`. */
export async function handleUploadRoute(req, res, { dataDir }) {
  const parsed = parseSlotRequest(req)
  if (!parsed.valid) return json(res, 400, { ok: false, error: 'invalid-slot' })
  return handleUpload(req, res, { dataDir, slot: parsed.slot })
}

export { isSameOriginRequest as sameOrigin, WALLPAPER_ROUTE, WALLPAPER_UPLOAD_ROUTE }
