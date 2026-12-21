import { SegmentedChoice } from './controls.jsx'

/**
 * Regular/Clear changes the tint/filter used by every Prism glass surface.
 * The radio group is native HTML, so arrow-key behaviour and its accessible
 * name come for free; the explanatory copy sits beside the options.
 */
export function GlassControls({ t, value, onChange, disabled }) {
  const options = [
    {
      value: 'regular',
      label: t('glass.regular'),
      summary: t('glass.regularSummary'),
      detail: t('glass.regularDetail'),
    },
    {
      value: 'clear',
      label: t('glass.clear'),
      summary: t('glass.clearSummary'),
      detail: t('glass.clearDetail'),
    },
  ]
  return (
    <section className="mvt-card" aria-labelledby="mvt-glass-title">
      <div className="mvt-card__intro">
        <h3 id="mvt-glass-title" className="mvt-card__title">{t('glass.title')}</h3>
        <p className="mvt-hint">{t('glass.description')}</p>
      </div>
      <SegmentedChoice
        legend={t('glass.tierLabel')}
        value={value}
        options={options}
        onChange={onChange}
        disabled={disabled}
      />
      <p className="mvt-note mvt-note--quiet">{t('glass.menuNote')}</p>
    </section>
  )
}
