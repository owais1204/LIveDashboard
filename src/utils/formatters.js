/**
 * formatters.js — Pure display-formatting helpers
 *
 * Pure functions: no side effects, deterministic output.
 * Easy to unit-test and reuse anywhere.
 */

/** Current time → "10:45:32 AM" */
export function formatTimestamp(d = new Date()) {
  return d.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', second:'2-digit' })
}

/** Map latency ms to a human label + color class */
export function latencyLabel(ms) {
  if (ms < 100) return { label: 'Fast',   cls: 's-pill--ok'   }
  if (ms < 250) return { label: 'Normal', cls: 's-pill--warn'  }
  return               { label: 'Slow',   cls: 's-pill--error' }
}

/** Error level → status pill class */
export function levelClass(level) {
  const map = { critical:'s-pill--error', warning:'s-pill--warn', info:'s-pill--info' }
  return map[level] || 's-pill--info'
}

/** Progress bar fill class based on percentage */
export function progressClass(pct) {
  if (pct < 50)  return 'prog__fill--green'
  if (pct < 75)  return 'prog__fill--amber'
  return               'prog__fill--red'
}
