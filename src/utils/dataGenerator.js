/**
 * dataGenerator.js — Simulated Data Engine
 *
 * Acts as a fake backend. Generates realistic fluctuating values
 * using bounded randomness so numbers feel live but stay plausible.
 *
 * VIVA: "Why not call a real API?"
 * A: This is a frontend-only demo. The generator simulates what an API would
 *    return, letting us focus on React architecture, state management, and UI.
 */

/** Random float between min and max */
export const rand      = (min, max) => Math.random() * (max - min) + min

/** Random integer between min and max (inclusive) */
export const randInt   = (min, max) => Math.floor(rand(min, max + 1))

/** Clamp value between min and max */
export const clamp     = (v, min, max) => Math.min(Math.max(v, min), max)

/** Pick a random element from an array */
export const pick      = (arr) => arr[randInt(0, arr.length - 1)]

/* ── CORE METRICS ─────────────────────────────────────────── */

/**
 * generateMetrics()
 * Returns one snapshot of all KPI values.
 * Called by useMetrics every REFRESH_INTERVAL ms.
 */
export function generateMetrics() {
  return {
    orders:       randInt(90, 360),
    revenue:      parseFloat(rand(14000, 58000).toFixed(0)),
    deliveryTime: parseFloat(rand(18, 62).toFixed(1)),   // minutes
    rating:       parseFloat(rand(3.2, 4.95).toFixed(1)),
  }
}

/**
 * computeTrend(current, previous)
 * Returns direction ('up' | 'down' | 'neutral') and % change string.
 *
 * VIVA: "What is derived state?"
 * A: State computed FROM other state rather than stored independently.
 *    trends are derived from current + previous metrics — we never store them;
 *    we always recompute them with useMemo when inputs change.
 */
export function computeTrend(current, previous) {
  if (previous == null) return { direction: 'neutral', pct: '0.0' }
  const diff = current - previous
  const pct  = previous !== 0
    ? Math.abs((diff / previous) * 100).toFixed(1)
    : '0.0'
  if (diff > 0) return { direction: 'up',      pct }
  if (diff < 0) return { direction: 'down',     pct }
  return               { direction: 'neutral',  pct: '0.0' }
}

/**
 * checkAlerts(metrics)
 * Returns boolean flags for each metric.
 * A card enters alert mode when its value crosses a defined threshold.
 *
 * Thresholds:
 *   orders       > 300  → high demand warning
 *   revenue      < 18000 → low revenue warning
 *   deliveryTime > 45  → slow delivery warning
 *   rating       < 3.7  → poor rating warning
 */
export function checkAlerts({ orders, revenue, deliveryTime, rating }) {
  return {
    orders:       orders       > 300,
    revenue:      revenue      < 18000,
    deliveryTime: deliveryTime > 45,
    rating:       rating       < 3.7,
  }
}

/**
 * formatMetricValue(key, value)
 * Formats raw numbers into display strings.
 */
export function formatMetricValue(key, value) {
  switch (key) {
    case 'revenue':
      return `₹${(value / 1000).toFixed(1)}k`
    case 'deliveryTime':
      return `${value}m`
    case 'rating':
      return `${value}★`
    default:
      return String(value)
  }
}

/* ── PERFORMANCE PAGE DATA ────────────────────────────────── */

/**
 * generatePerformanceData()
 * Simulates endpoint latency, CPU/Memory, and hourly request volume.
 */
export function generatePerformanceData() {
  const ENDPOINTS = [
    { name: '/api/orders',   method: 'GET'  },
    { name: '/api/menu',     method: 'GET'  },
    { name: '/api/checkout', method: 'POST' },
    { name: '/api/track',    method: 'GET'  },
    { name: '/api/payments', method: 'POST' },
    { name: '/api/ratings',  method: 'POST' },
  ]

  return {
    endpoints: ENDPOINTS.map(ep => ({
      ...ep,
      latency:  randInt(8, 380),
      requests: randInt(30, 1200),
      // 80% ok, 12% warn, 8% error
      status: rand(0,1) > 0.2 ? 'ok' : rand(0,1) > 0.4 ? 'warn' : 'error',
    })),
    // 12 bars = last 12 hours
    hourlyVolume: Array.from({ length: 12 }, (_, i) => ({
      label:    `${(8 + i) % 24}:00`,
      requests: randInt(100, 2000),
    })),
    cpu:    parseFloat(rand(18, 88).toFixed(1)),
    memory: parseFloat(rand(35, 92).toFixed(1)),
    rps:    randInt(60, 480),
    uptime: '99.7%',
    p99:    randInt(180, 420),
  }
}

/* ── ERRORS PAGE DATA ─────────────────────────────────────── */

/**
 * generateErrorData()
 * Simulates an error log feed.
 */
export function generateErrorData() {
  const TYPES  = ['TypeError','NetworkError','TimeoutError','AuthError','ValidationError','RangeError']
  const PATHS  = ['/checkout','/orders','/auth/login','/payments','/menu','/api/track']
  const LEVELS = ['critical','warning','info']

  const count = randInt(4, 10)
  return {
    logs: Array.from({ length: count }, (_, i) => ({
      id:    `ERR-${1000 + i}`,
      type:  pick(TYPES),
      path:  pick(PATHS),
      level: pick(LEVELS),
      count: randInt(1, 55),
      ago:   `${randInt(1, 58)}m`,
    })),
    totalErrors:   randInt(10, 90),
    criticalCount: randInt(0, 10),
    resolvedToday: randInt(4, 35),
    errorRate:     parseFloat(rand(0.1, 5.5).toFixed(2)),
  }
}
