/**
 * MetricCard.jsx — Individual KPI card
 *
 * Displays one metric with value, trend, and optional alert badge.
 * Triggers a CSS flip animation when value changes.
 *
 * Props:
 *   label     — "Orders", "Revenue", etc.
 *   value     — formatted display string
 *   icon      — emoji/symbol for the badge
 *   trend     — { direction:'up'|'down'|'neutral', pct:'2.4' }
 *   hasAlert  — boolean
 *   iconBg    — CSS color for icon background
 *   lineCl    — CSS color for the top accent line
 *   delay     — stagger animation delay (e.g. '0.1s')
 *
 * VIVA: "Why React.memo on MetricCard?"
 * A: The metrics grid re-renders whenever useMetrics fires. Without memo,
 *    ALL four cards re-render even if only one value changed.
 *    With memo, React does a shallow prop comparison — only the card
 *    whose props actually changed will re-render. This is the granular
 *    re-render control that makes the app performant.
 */
import React, { useRef, useEffect } from 'react'

const ARROW = { up: '↑', down: '↓', neutral: '→' }

function MetricCard({ label, value, icon, trend, hasAlert, iconBg, lineColor, delay = '0s' }) {
  const valRef = useRef(null)

  /* Replay flip animation whenever value changes */
  useEffect(() => {
    const el = valRef.current
    if (!el) return
    el.classList.remove('flip')
    void el.offsetWidth           // force reflow to restart animation
    el.classList.add('flip')
  }, [value])

  return (
    <article
      className={`metric-card${hasAlert ? ' is-alert' : ''}`}
      style={{
        '--card-icon-bg': iconBg,
        '--card-line':    lineColor,
        '--delay':        delay,
      }}
      aria-label={`${label}: ${value}${hasAlert ? '. Alert active.' : ''}`}
    >
      {/* Header row: label + icon badge */}
      <div className="mc__header">
        <span className="mc__label">{label}</span>
        <div className="mc__badge" aria-hidden="true">{icon}</div>
      </div>

      {/* Main value — animated on change */}
      <div
        ref={valRef}
        className="mc__value"
        aria-live="polite"
        aria-atomic="true"
      >
        {value}
      </div>

      {/* Footer: trend + optional alert */}
      <div className="mc__footer">
        <TrendBadge direction={trend?.direction ?? 'neutral'} pct={trend?.pct ?? '0.0'} />
        {hasAlert && <AlertBadge />}
      </div>
    </article>
  )
}

/* ── Sub-components ── */

const TrendBadge = React.memo(function TrendBadge({ direction, pct }) {
  const label = direction === 'neutral'
    ? 'Stable'
    : `${ARROW[direction]} ${pct}%`

  return (
    <span className={`trend trend--${direction}`} aria-label={`Trend: ${label}`}>
      <span aria-hidden="true">{ARROW[direction]}</span>
      {direction !== 'neutral' ? `${pct}%` : 'Stable'}
    </span>
  )
})

const AlertBadge = React.memo(function AlertBadge() {
  return (
    <span className="alert-badge" role="alert" aria-live="assertive">
      ⚠ ALERT
    </span>
  )
})

export default React.memo(MetricCard)
