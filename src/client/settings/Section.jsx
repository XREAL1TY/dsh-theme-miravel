import { useSyncExternalStore } from 'react'
import { LIMITS, washIsLow } from '../../shared/config.js'
import { slotState } from '../../shared/wallpaper.js'
import { GlassControls } from './GlassControls.jsx'
import { ThemeSwitch } from './ThemeSwitch.jsx'
import { WallpaperControls } from './WallpaperControls.jsx'
import { Button, NoticeList, RangeControl, SectionHeader } from './controls.jsx'
import sectionCss from './Section.module.css'

function effectiveScheme(useTheme) {
  if (typeof useTheme !== 'function') return 'light'
  const value = useTheme((state) => state?.active?.colorScheme)
  return value === 'dark' ? 'dark' : 'light'
}

/**
 * The independent `settings.section` page. It owns no global stylesheet:
 * prefixed rules are mounted with the component and removed with it. All
 * typography, radii, shadows and focus outlines come from DSH tokens.
 */
export function Section({ t, controller, useTheme }) {
  const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const colorScheme = effectiveScheme(useTheme)
  const config = snapshot.config
  const hasCustom = ['light', 'dark'].some(slot =>
    slotState(slot, config, snapshot.availability).mode === 'custom')
  const anyBusy = snapshot.busy.light || snapshot.busy.dark || snapshot.busy.reset
  const controlsDisabled = !snapshot.writable || anyBusy
  const washLow = washIsLow(config)

  return (
    <div className="mvt-settings" data-mvt-scheme={colorScheme} aria-busy={anyBusy || undefined}>
      <style>{sectionCss}</style>

      <SectionHeader
        id="mvt-settings-title"
        title={t('title')}
        description={t('subtitle')}
      />
      {snapshot.status === 'loading' && (
        <p className="mvt-banner" role="status">{t('status.loading')}</p>
      )}
      {snapshot.status === 'ready' && !snapshot.writable && (
        <p className="mvt-banner mvt-banner--readonly" role="status">{t('status.readOnly')}</p>
      )}
      {snapshot.status === 'unavailable' && (
        <p className="mvt-banner mvt-banner--readonly" role="status">{t('status.unavailable')}</p>
      )}

      <NoticeList notices={snapshot.notices} onDismiss={(id) => controller.dismissNotice(id)} t={t} />

      <ThemeSwitch
        t={t}
        checked={config.enabled}
        onChange={(value) => controller.setField('enabled', value)}
        disabled={controlsDisabled}
      />

      <GlassControls
        t={t}
        value={config.glassTier}
        onChange={(value) => controller.setField('glassTier', value)}
        disabled={controlsDisabled}
      />

      <WallpaperControls
        t={t}
        snapshot={snapshot}
        controller={controller}
        colorScheme={colorScheme}
      />

      <section className="mvt-card" aria-labelledby="mvt-tuning-title">
        <div className="mvt-card__intro">
          <h3 id="mvt-tuning-title" className="mvt-card__title">{t('blur.title')}</h3>
          <p className="mvt-hint">{t('blur.description')}</p>
        </div>
        <div className="mvt-tuning-grid">
          <RangeControl
            id="mvt-blur"
            label={t('blur.title')}
            description={t('blur.description')}
            value={config.wallpaperBlur}
            min={LIMITS.wallpaperBlur.min}
            max={LIMITS.wallpaperBlur.max}
            unit="px"
            onChange={(value) => controller.setField('wallpaperBlur', value)}
            disabled={controlsDisabled || !hasCustom}
            note={!hasCustom ? t('background.auroraHint') : undefined}
            noteTone="quiet"
          />
          <RangeControl
            id="mvt-wash"
            label={t('wash.title')}
            description={`${t('wash.advanced')} · ${t('wash.description')}`}
            value={config.wallpaperWash}
            min={LIMITS.wallpaperWash.min}
            max={LIMITS.wallpaperWash.max}
            unit="%"
            onChange={(value) => controller.setField('wallpaperWash', value)}
            disabled={controlsDisabled || !hasCustom}
            note={!hasCustom ? t('background.auroraHint') : washLow ? t('wash.warning') : t('wash.recommended')}
            noteTone={hasCustom && washLow ? 'warning' : 'quiet'}
          />
        </div>
      </section>

      <section className="mvt-card mvt-card--reset" aria-labelledby="mvt-reset-title">
        <div className="mvt-card__intro">
          <h3 id="mvt-reset-title" className="mvt-card__title">{t('reset.title')}</h3>
          <p className="mvt-hint">{t('reset.description')}</p>
        </div>
        <div className="mvt-reset-actions">
          <Button
            variant="quiet"
            disabled={controlsDisabled}
            aria-busy={snapshot.busy.reset || undefined}
            onClick={() => void controller.reset()}
          >
            {snapshot.busy.reset ? t('reset.busy') : t('reset.button')}
          </Button>
          <span className="mvt-hint mvt-reset-actions__current">
            {config.glassTier} · {config.wallpaperBlur}px · {config.wallpaperWash}%
          </span>
        </div>
      </section>

    </div>
  )
}
