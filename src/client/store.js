/**
 * Client bridge to DSH configForms.
 *
 * One optimistic state feeds both theme CSS and the Settings page. Writes are
 * coalesced for ~150 ms, serialized through the form's revision fence, and
 * rolled back to the Host snapshot when a write is refused or fails. Other
 * windows update the same form mirror, so their accepted values arrive here
 * without any private channel.
 */
import {
  CONFIG_FIELDS,
  DEFAULT_CONFIG,
  ENTRY_ID,
  SLOTS,
  TIERS,
  WALLPAPER_SOURCES,
  normalizeConfig,
} from '../shared/config.js'
import {
  WALLPAPER_MAX_BYTES,
  WALLPAPER_ROUTE,
  WALLPAPER_UPLOAD_ROUTE,
  localWallpaperUrl,
  slotState,
} from '../shared/wallpaper.js'

export const ALLOWED_IMAGE_TYPES = Object.freeze([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/avif',
])

const SLOT_FIELD = Object.freeze({ light: 'wallpaperLight', dark: 'wallpaperDark' })

function emptyAvailability() {
  return {
    light: { available: false, version: '' },
    dark: { available: false, version: '' },
  }
}

function availabilityFromBoot(boot) {
  const output = emptyAvailability()
  for (const slot of SLOTS) {
    const value = boot?.availability?.[slot]
    if (value === true) output[slot] = { available: true, version: '' }
    else if (value !== null && typeof value === 'object' && value.available === true) {
      output[slot] = { available: true, version: String(value.version ?? '') }
    }
  }
  return output
}

function cloneAvailability(availability) {
  return {
    light: { ...availability.light },
    dark: { ...availability.dark },
  }
}

/**
 * HEAD + magic bytes on the Host is not a decode guarantee. When a browser is
 * present, actually load the fixed-slot URL before we paint it; an Image error
 * (truncated/corrupt file) selects the same Aurora fallback as a missing file.
 */
function createImageProbe() {
  if (typeof globalThis.Image !== 'function') return null
  return (url) => new Promise((resolve) => {
    const image = new globalThis.Image()
    image.onload = () => resolve(true)
    image.onerror = () => resolve(false)
    image.src = url
  })
}

/** Prefer the Host ETag as a cache-busting token when the response has one. */
function responseVersion(response, fallback) {
  let etag
  try { etag = response.headers?.get?.('etag') } catch {}
  const clean = typeof etag === 'string' ? etag.replace(/[^A-Za-z0-9._-]/g, '') : ''
  return clean || fallback
}

export class ThemeController {
  /**
   * @param {object} options
   * @param {object} options.form DSH configForm for the theme entry.
   * @param {object} [options.boot] window.__MIRAVEL_BOOT__ hint from bootBodyScript.
   * @param {typeof fetch} [options.fetchImpl] injectable for tests.
   * @param {(url: string) => Promise<boolean>|boolean} [options.preloadImage] decode probe; null in Node.
   * @param {number} [options.debounceMs]
   * @param {() => number} [options.now]
   */
  constructor(options) {
    this.form = options.form
    this.boot = options.boot ?? globalThis.__MIRAVEL_BOOT__
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch?.bind(globalThis)
    this.preloadImage = options.preloadImage !== undefined ? options.preloadImage : createImageProbe()
    this.debounceMs = options.debounceMs ?? 150
    this.now = options.now ?? (() => Date.now())
    this.setTimer = options.setTimer ?? setTimeout
    this.clearTimer = options.clearTimer ?? clearTimeout

    this.listeners = new Set()
    this.pending = new Map()
    this.inflight = new Map()
    this.gen = 0
    this.noticeSeq = 0
    this.notices = []
    this.busy = { light: false, dark: false, reset: false }
    this.availability = availabilityFromBoot(this.boot)
    this.timer = null
    this.flushing = null
    this.disposed = false
    this.refreshSeq = 0
    this.lastStatus = this.form.getSnapshot().status
    this.lastHostSlots = this.hostConfig()
    this.unsubscribe = this.form.subscribe(() => { this.onFormChange() })
    this.snapshot = this.composeSnapshot()
  }

  /** Host view of the six fields, with the boot hint only before first sync. */
  hostConfig() {
    const synced = this.form.getSnapshot()
    if (synced.status === 'ready' && synced.value !== null && typeof synced.value === 'object') {
      return normalizeConfig(synced.value)
    }
    return normalizeConfig(this.boot?.config ?? DEFAULT_CONFIG)
  }

  /** Effective view = last Host value + optimistic pending/in-flight values. */
  effectiveConfig() {
    const config = { ...this.hostConfig() }
    for (const layer of [this.pending, this.inflight]) {
      for (const [field, entry] of layer) config[field] = entry.value
    }
    return normalizeConfig(config)
  }

  composeSnapshot() {
    const synced = this.form.getSnapshot()
    return {
      config: this.effectiveConfig(),
      hostConfig: this.hostConfig(),
      status: synced.status,
      writable: synced.status === 'ready' && synced.writable === true,
      revision: synced.revision,
      availability: cloneAvailability(this.availability),
      busy: { ...this.busy },
      notices: this.notices.map(notice => ({ ...notice })),
    }
  }

  getSnapshot = () => this.snapshot

  subscribe = (listener) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  emit() {
    if (this.disposed) return
    this.snapshot = this.composeSnapshot()
    for (const listener of [...this.listeners]) {
      try { listener() } catch (error) { console.warn('[miravel] store listener failed', error) }
    }
  }

  onFormChange() {
    const synced = this.form.getSnapshot()
    const host = this.hostConfig()
    const slotsChanged = SLOTS.some(slot => host[SLOT_FIELD[slot]] !== this.lastHostSlots[SLOT_FIELD[slot]])
    const becameReady = this.lastStatus !== 'ready' && synced.status === 'ready'
    this.lastStatus = synced.status
    this.lastHostSlots = host
    this.emit()
    if (synced.status === 'ready' && (becameReady || slotsChanged)) void this.refreshAvailability()
  }

  async loadsImage(url) {
    if (typeof this.preloadImage !== 'function') return true
    try { return (await this.preloadImage(url)) === true } catch { return false }
  }

  /**
   * Check the two fixed local routes with HEAD. A missing or failed slot is
   * never treated as custom; wallpaperVariables paints Aurora for it.
   */
  async refreshAvailability() {
    if (typeof this.fetchImpl !== 'function') return
    const seq = ++this.refreshSeq
    const host = this.hostConfig()
    const next = emptyAvailability()
    await Promise.all(SLOTS.map(async (slot) => {
      if (host[SLOT_FIELD[slot]] !== 'upload') return
      try {
        const response = await this.fetchImpl(`${WALLPAPER_ROUTE}?slot=${slot}`, {
          method: 'HEAD', credentials: 'same-origin', cache: 'no-store',
        })
        if (response.ok) {
          const version = responseVersion(response, String(this.now()))
          if (await this.loadsImage(localWallpaperUrl(slot, version))) {
            next[slot] = { available: true, version }
          }
        }
      } catch {
        // Network failure is a missing-slot fallback, not a crash.
      }
    }))
    if (this.disposed || seq !== this.refreshSeq) return
    this.availability = next
    this.emit()
  }

  addNotice(code, extra = {}) {
    if (this.notices.some(notice => notice.code === code && notice.slot === extra.slot)) return
    this.notices = [...this.notices.slice(-5), { id: ++this.noticeSeq, code, ...extra }]
    this.emit()
  }

  dismissNotice(id) {
    this.notices = this.notices.filter(notice => notice.id !== id)
    this.emit()
  }

  scheduleFlush() {
    if (this.timer !== null || this.flushing !== null || this.disposed) return
    this.timer = this.setTimer(() => {
      this.timer = null
      void this.flush()
    }, this.debounceMs)
  }

  /**
   * Stage one field optimistically. Invalid enum values are refused with a
   * notice; numeric values are clamped to their documented range.
   */
  setField(field, value) {
    if (this.disposed) return false
    if (!CONFIG_FIELDS.includes(field)) return false
    if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== 'ready') {
      this.addNotice('readOnly')
      return false
    }
    if (field === 'glassTier' && !TIERS.includes(value)) {
      this.addNotice('invalidValue', { field })
      return false
    }
    if (field === 'enabled' && typeof value !== 'boolean') {
      this.addNotice('invalidValue', { field })
      return false
    }
    if ((field === 'wallpaperLight' || field === 'wallpaperDark') && !WALLPAPER_SOURCES.includes(value)) {
      this.addNotice('invalidValue', { field })
      return false
    }
    const raw = typeof value === 'string' && value.trim() !== '' && field !== 'glassTier' && field !== 'enabled' && !field.startsWith('wallpaperLight') && !field.startsWith('wallpaperDark')
      ? Number(value) : value
    const normalized = normalizeConfig({ ...this.effectiveConfig(), [field]: raw })
    if ((field === 'wallpaperBlur' || field === 'wallpaperWash') && normalized[field] !== raw) {
      this.addNotice('valueClamped', { field })
    }
    this.pending.set(field, { value: normalized[field], gen: ++this.gen })
    this.emit()
    this.scheduleFlush()
    return true
  }

  /** Send currently staged fields; resolves true only when every batch was accepted. */
  flush() {
    if (this.disposed) return Promise.resolve(false)
    if (this.flushing !== null) {
      if (this.timer !== null) {
        this.clearTimer(this.timer)
        this.timer = null
      }
      return this.flushing.then(() => this.pending.size > 0 ? this.flush() : true)
    }
    if (this.timer !== null) {
      this.clearTimer(this.timer)
      this.timer = null
    }
    if (this.pending.size === 0) return Promise.resolve(true)
    this.flushing = this.runFlush().finally(() => {
      this.flushing = null
      if (this.pending.size > 0 && this.timer === null && !this.disposed) this.scheduleFlush()
    })
    return this.flushing
  }

  async runFlush() {
    let allAccepted = true
    while (this.pending.size > 0 && !this.disposed) {
      const batch = [...this.pending.entries()]
      this.pending.clear()
      for (const [field, entry] of batch) this.inflight.set(field, entry)
      this.emit()
      const ops = batch.map(([field, entry]) => ({ op: 'set', path: [field], value: entry.value }))
      let accepted = false
      try {
        accepted = await this.form.mutate(ops)
      } catch {
        accepted = false
      }
      for (const [field, entry] of batch) {
        if (this.inflight.get(field)?.gen === entry.gen) this.inflight.delete(field)
      }
      if (!accepted) {
        allAccepted = false
        this.addNotice('saveFailed')
      } else {
        this.lastHostSlots = this.hostConfig()
      }
      this.emit()
    }
    return allAccepted
  }

  /** Upload raw local bytes to one fixed slot, then activate that slot. */
  async upload(slot, file) {
    if (!SLOTS.includes(slot) || this.busy[slot] || this.busy.reset) return false
    if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== 'ready') {
      this.addNotice('readOnly')
      return false
    }
    const bytes = Number(file?.size)
    if (!Number.isFinite(bytes) || bytes <= 0) {
      this.addNotice('uploadFailed', { slot })
      return false
    }
    if (bytes > WALLPAPER_MAX_BYTES) {
      this.addNotice('tooLarge', { slot })
      return false
    }
    const type = typeof file?.type === 'string' ? file.type.toLowerCase() : ''
    if (type !== '' && !ALLOWED_IMAGE_TYPES.includes(type)) {
      this.addNotice('unsupported', { slot })
      return false
    }
    if (typeof this.fetchImpl !== 'function') {
      this.addNotice('uploadFailed', { slot })
      return false
    }
    this.busy[slot] = true
    this.emit()
    try {
      const response = await this.fetchImpl(`${WALLPAPER_UPLOAD_ROUTE}?slot=${slot}`, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': type || 'application/octet-stream' },
        body: file,
      })
      if (!response.ok) {
        const code = response.status === 413 ? 'tooLarge'
          : response.status === 415 ? 'unsupported'
            : (response.status === 401 || response.status === 403) ? 'forbidden'
              : 'uploadFailed'
        this.addNotice(code, { slot })
        return false
      }
      const body = await response.json().catch(() => null)
      if (body?.ok !== true) {
        this.addNotice('uploadFailed', { slot })
        return false
      }
      const version = String(body?.version ?? this.now())
      const decoded = await this.loadsImage(localWallpaperUrl(slot, version))
      this.availability = {
        ...this.availability,
        [slot]: decoded ? { available: true, version } : { available: false, version: '' },
      }
      this.emit()
      if (!decoded) this.addNotice('decodeFailed', { slot })
      this.setField(SLOT_FIELD[slot], 'upload')
      const accepted = await this.flush()
      return decoded && accepted
    } catch {
      this.addNotice('uploadFailed', { slot })
      return false
    } finally {
      this.busy[slot] = false
      this.emit()
    }
  }

  /** Best-effort DELETE, then clear the slot to Aurora. */
  async remove(slot) {
    if (!SLOTS.includes(slot) || this.busy[slot] || this.busy.reset) return false
    if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== 'ready') {
      this.addNotice('readOnly')
      return false
    }
    this.busy[slot] = true
    this.emit()
    let residual = false
    try {
      if (typeof this.fetchImpl === 'function') {
        const response = await this.fetchImpl(`${WALLPAPER_ROUTE}?slot=${slot}`, {
          method: 'DELETE', credentials: 'same-origin', cache: 'no-store',
        })
        residual = response.status !== 204 && !response.ok
      } else {
        residual = true
      }
    } catch {
      residual = true
    }
    this.availability = {
      ...this.availability,
      [slot]: { available: false, version: '' },
    }
    this.setField(SLOT_FIELD[slot], '')
    const accepted = await this.flush()
    if (accepted && residual) this.addNotice('removeResidual', { slot })
    this.busy[slot] = false
    this.emit()
    return accepted
  }

  /** Remove both local files best-effort and write all five defaults atomically. */
  async reset() {
    if (this.busy.reset || this.busy.light || this.busy.dark) return false
    if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== 'ready') {
      this.addNotice('readOnly')
      return false
    }
    this.busy.reset = true
    this.emit()
    let residual = false
    try {
      for (const slot of SLOTS) {
        if (typeof this.fetchImpl !== 'function') { residual = true; continue }
        try {
          const response = await this.fetchImpl(`${WALLPAPER_ROUTE}?slot=${slot}`, {
            method: 'DELETE', credentials: 'same-origin', cache: 'no-store',
          })
          if (response.status !== 204 && !response.ok) residual = true
        } catch {
          residual = true
        }
      }
      this.availability = emptyAvailability()
      this.pending.clear()
      for (const field of CONFIG_FIELDS) {
        this.pending.set(field, { value: DEFAULT_CONFIG[field], gen: ++this.gen })
      }
      this.emit()
      const accepted = await this.flush()
      if (accepted && residual) this.addNotice('resetResidual')
      return accepted
    } finally {
      this.busy.reset = false
      this.emit()
    }
  }

  /** Tell the caller whether one slot is showing a local image right now. */
  slotState(slot) {
    return slotState(slot, this.snapshot.config, this.snapshot.availability)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    if (this.timer !== null) this.clearTimer(this.timer)
    this.timer = null
    this.unsubscribe?.()
    this.listeners.clear()
  }
}

export { ENTRY_ID }
