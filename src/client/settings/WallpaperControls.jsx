import { useId, useRef } from 'react'
import { slotState } from '../../shared/wallpaper.js'
import { Button } from './controls.jsx'

const SLOT_DEFINITION = [
  { slot: 'light', field: 'wallpaperLight', labelKey: 'background.slotLight' },
  { slot: 'dark', field: 'wallpaperDark', labelKey: 'background.slotDark' },
]
const ACCEPT = 'image/png,image/jpeg,image/webp,image/avif'

/**
 * Two independent slots. The preview reuses the live --mvt-wp-fill-* variable
 * for the actual scheme, so it never reads a private copy of the upload and
 * an unavailable file previews the same Aurora fallback as the stage.
 */
export function WallpaperControls({ t, snapshot, controller, colorScheme }) {
  const rid = useId().replace(/:/g, '')
  const inputRefs = { light: useRef(null), dark: useRef(null) }
  const mode = colorScheme === 'dark' ? 'dark' : 'light'

  return (
    <section className="mvt-card" aria-labelledby="mvt-background-title">
      <div className="mvt-card__intro">
        <h3 id="mvt-background-title" className="mvt-card__title">{t('background.title')}</h3>
        <p className="mvt-hint">{t('background.description')}</p>
      </div>

      <div className="mvt-wallpaper-grid">
        {SLOT_DEFINITION.map(({ slot, field, labelKey }) => {
          const slotLabel = t(labelKey)
          const state = slotState(slot, snapshot.config, snapshot.availability)
          const requested = snapshot.config[field] === 'upload'
          const busy = snapshot.busy[slot] || snapshot.busy.reset
          const editable = snapshot.writable && !busy
          const titleId = `mvt-wp-${rid}-${slot}-title`
          const inputId = `mvt-wp-${rid}-${slot}-file`
          const previewAlt = t('background.previewAlt', { slot: slotLabel })
          const statusLabel = state.mode === 'custom'
            ? t('background.uploaded')
            : state.mode === 'missing'
              ? t('background.missing')
              : t('background.aurora')
          const upgrade = state.mode === 'custom' ? t('background.replace') : t('background.upload')
          const uploadLabel = t('background.uploadAria', { slot: slotLabel })
          const removeLabel = t('background.removeAria', { slot: slotLabel })
          return (
            <article
              key={slot}
              className="mvt-wallpaper-card"
              aria-labelledby={titleId}
              aria-busy={busy || undefined}
            >
              <div className="mvt-wallpaper-card__head">
                <h4 id={titleId} className="mvt-wallpaper-card__title">{slotLabel}</h4>
                <span className={`mvt-status mvt-status--${state.mode}`}>
                  <span className="mvt-status__pin" aria-hidden="true" />
                  {statusLabel}
                </span>
              </div>

              <div
                className="mvt-preview"
                role="img"
                aria-label={previewAlt}
                data-mode={mode}
                data-source={state.mode === 'custom' ? 'custom' : 'aurora'}
              />

              {state.mode === 'missing' && (
                <p className="mvt-note mvt-note--warning" role="status">{t('background.missingHint')}</p>
              )}
              {state.mode === 'aurora' && <p className="mvt-note mvt-note--quiet">{t('background.auroraHint')}</p>}

              <div className="mvt-wallpaper-card__actions">
                <input
                  ref={inputRefs[slot]}
                  id={inputId}
                  className="mvt-file-input"
                  type="file"
                  accept={ACCEPT}
                  tabIndex={-1}
                  aria-hidden="true"
                  disabled={!editable}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0]
                    event.currentTarget.value = ''
                    if (file) void controller.upload(slot, file)
                  }}
                />
                <label htmlFor={inputId} className="mvt-visually-hidden">{uploadLabel}</label>
                <Button
                  variant="secondary"
                  disabled={!editable}
                  aria-label={uploadLabel}
                  aria-busy={busy || undefined}
                  onClick={() => inputRefs[slot].current?.click()}
                >
                  {busy ? t('status.busyUpload') : upgrade}
                </Button>
                {requested && (
                  <Button
                    variant="quiet"
                    disabled={!editable}
                    aria-label={removeLabel}
                    onClick={() => void controller.remove(slot)}
                  >
                    {t('background.remove')}
                  </Button>
                )}
                <span className="mvt-visually-hidden" role="status" aria-live="polite">
                  {busy ? t('status.busyUpload') : ''}
                </span>
              </div>
            </article>
          )
        })}
      </div>

      <p className="mvt-note mvt-note--quiet">{t('background.noUrl')}</p>
    </section>
  )
}
