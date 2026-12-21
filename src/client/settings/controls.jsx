import { useId } from 'react'

/** Shared, semantic controls. Styling lives in the section-owned stylesheet. */
export function Button({ variant = 'secondary', className = '', ...props }) {
  return <button type="button" className={`mvt-button mvt-button--${variant} ${className}`.trim()} {...props} />
}

/**
 * A labelled native range input. Geometry/typography/focus are inherited from
 * DSH; the accent colour comes from the current theme's brand tokens.
 */
export function RangeControl({
  id,
  label,
  description,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  disabled = false,
  note,
  noteTone = 'hint',
}) {
  const fallbackId = useId()
  const inputId = id ?? `mvt-range-${fallbackId}`
  const descriptionId = description ? `${inputId}-description` : undefined
  const noteId = note ? `${inputId}-note` : undefined
  const describedBy = [descriptionId, noteId].filter(Boolean).join(' ') || undefined
  return (
    <div className="mvt-field">
      <div className="mvt-field__head">
        <label htmlFor={inputId}>{label}</label>
        <output htmlFor={inputId} className="mvt-field__value">{value}{unit}</output>
      </div>
      {description && <p id={descriptionId} className="mvt-hint">{description}</p>}
      <input
        id={inputId}
        className="mvt-range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={`${value}${unit}`}
        aria-describedby={describedBy}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
      {note && (
        <p id={noteId} className={`mvt-note mvt-note--${noteTone}`} role={noteTone === 'warning' ? 'status' : undefined}>
          {note}
        </p>
      )}
    </div>
  )
}

/** Optimistic-save and upload failures are shown once, dismissibly. */
export function NoticeList({ notices, onDismiss, t }) {
  if (!notices || notices.length === 0) return null
  return (
    <div className="mvt-notices" role="status" aria-live="polite">
      {notices.map((notice) => (
        <div key={notice.id} className="mvt-notice">
          <span className="mvt-notice__text">{t(`notice.${notice.code}`)}</span>
          <button
            type="button"
            className="mvt-notice__dismiss"
            aria-label={t('notice.dismiss')}
            onClick={() => onDismiss(notice.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

/** A segmented control built from real radio inputs, keyboard-operable by default. */
export function SegmentedChoice({ legend, value, options, onChange, disabled = false }) {
  return (
    <fieldset className="mvt-choice" disabled={disabled}>
      <legend className="mvt-choice__legend">{legend}</legend>
      <div className="mvt-choice__options">
        {options.map((option) => (
          <label key={option.value} className={`mvt-choice__option${value === option.value ? ' mvt-choice__option--selected' : ''}`}>
            <input
              className="mvt-choice__input"
              type="radio"
              name={legend}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="mvt-choice__label">{option.label}</span>
            {option.summary && <span className="mvt-choice__summary">{option.summary}</span>}
            {option.detail && <span className="mvt-choice__detail">{option.detail}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function SectionHeader({ id, title, description, aside }) {
  return (
    <header className="mvt-settings__header">
      <div>
        <h2 id={id} className="mvt-settings__title">{title}</h2>
        {description && <p className="mvt-settings__subtitle">{description}</p>}
      </div>
      {aside}
    </header>
  )
}
