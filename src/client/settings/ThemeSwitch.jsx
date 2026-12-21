/**
 * Default-on master switch. Turning it off removes Miravel's stylesheet and
 * token override but keeps this settings page and every saved preference, so
 * the same control can bring the theme back without a reload.
 */
export function ThemeSwitch({ t, checked, onChange, disabled = false }) {
  return (
    <section
      className={`mvt-card mvt-power${checked ? '' : ' mvt-power--off'}`}
      aria-labelledby="mvt-power-title"
    >
      <div className="mvt-power__copy">
        <h3 id="mvt-power-title" className="mvt-card__title">dsh-theme-miravel</h3>
        <p id="mvt-power-description" className="mvt-hint">{t('power.description')}</p>
      </div>
      <label className="mvt-switch" htmlFor="mvt-power-toggle">
        <span className="mvt-switch__state" aria-hidden="true">
          {t(checked ? 'power.on' : 'power.off')}
        </span>
        <input
          id="mvt-power-toggle"
          className="mvt-switch__input"
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          aria-labelledby="mvt-power-title"
          aria-describedby="mvt-power-description"
          onChange={(event) => onChange(event.currentTarget.checked)}
        />
      </label>
    </section>
  )
}
