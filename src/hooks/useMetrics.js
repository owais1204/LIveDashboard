/**
 * useMetrics.js — Core Data Hook
 *
 * Encapsulates ALL metric-related state and logic.
 * Components that consume this hook are "dumb views" — they only render.
 *
 * ── STATE ARCHITECTURE ──────────────────────────────────────
 *
 *  BASE STATE (useState):
 *    metrics     → raw KPI values { orders, revenue, deliveryTime, rating }
 *    prevMetrics → previous snapshot (for trend calculation)
 *    isLoading   → true on first load
 *    lastUpdated → formatted timestamp string
 *
 *  DERIVED STATE (useMemo):
 *    trends        → computed from metrics + prevMetrics
 *    alerts        → computed from metrics thresholds
 *    displayValues → formatted strings computed from metrics
 *
 *  Why separate? Base state is stored; derived state is computed on demand.
 *  Storing derived state = duplication = risk of inconsistency.
 *
 * VIVA: "Why useMemo for trends and alerts?"
 * A: Prevents re-computing on every render. trends/alerts only recalculate
 *    when metrics or prevMetrics actually changes — not on parent re-renders.
 *
 * VIVA: "Why useCallback for refresh?"
 * A: Gives the function a stable identity across renders. Without it,
 *    every render creates a NEW function reference, which would cause
 *    useInterval (and any effect depending on it) to re-run unnecessarily.
 */
import { useState, useMemo, useCallback } from 'react'
import useInterval from './useInterval.js'
import {
  generateMetrics,
  computeTrend,
  checkAlerts,
  formatMetricValue,
} from '../utils/dataGenerator.js'
import { formatTimestamp } from '../utils/formatters.js'

const REFRESH_MS = 3000   // auto-refresh every 3 seconds
const BOOT_MS    = 900    // simulate initial "API call" delay

export default function useMetrics() {
  /* ── BASE STATE ── */
  const [metrics,     setMetrics]     = useState(null)
  const [prevMetrics, setPrevMetrics] = useState(null)
  const [isLoading,   setIsLoading]   = useState(true)
  const [lastUpdated, setLastUpdated] = useState('')

  /* ── REFRESH FUNCTION ── */
  // useCallback: stable reference — won't re-trigger intervals on re-render
  const refresh = useCallback(() => {
    const next = generateMetrics()

    // functional updater: access current state without adding it to deps
    setMetrics(current => {
      setPrevMetrics(current)   // old current becomes "previous" for trends
      return next
    })

    setLastUpdated(formatTimestamp())
    if (isLoading) setIsLoading(false)
  }, [isLoading])

  /* ── INITIAL BOOT (one-shot, simulates API latency) ── */
  useInterval(refresh, isLoading ? BOOT_MS : null)

  /* ── AUTO REFRESH (runs every 3s after boot) ── */
  useInterval(refresh, isLoading ? null : REFRESH_MS)

  /* ── DERIVED STATE (computed, not stored) ── */

  // Trend directions + percentages — recomputed only when metrics change
  const trends = useMemo(() => {
    if (!metrics) return {}
    return {
      orders:       computeTrend(metrics.orders,       prevMetrics?.orders),
      revenue:      computeTrend(metrics.revenue,      prevMetrics?.revenue),
      deliveryTime: computeTrend(metrics.deliveryTime, prevMetrics?.deliveryTime),
      rating:       computeTrend(metrics.rating,       prevMetrics?.rating),
    }
  }, [metrics, prevMetrics])

  // Alert booleans — recomputed only when metrics change
  const alerts = useMemo(() => {
    if (!metrics) return {}
    return checkAlerts(metrics)
  }, [metrics])

  // Formatted display strings — recomputed only when metrics change
  const displayValues = useMemo(() => {
    if (!metrics) return {}
    return {
      orders:       formatMetricValue('orders',       metrics.orders),
      revenue:      formatMetricValue('revenue',      metrics.revenue),
      deliveryTime: formatMetricValue('deliveryTime', metrics.deliveryTime),
      rating:       formatMetricValue('rating',       metrics.rating),
    }
  }, [metrics])

  return {
    metrics,
    trends,
    alerts,
    displayValues,
    isLoading,
    lastUpdated,
    refresh,    // expose so Header can call it manually
  }
}
