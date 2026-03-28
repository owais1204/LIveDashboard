/**
 * Overview.jsx — Main Dashboard Page
 *
 * Consumes metricsCtx from DashboardLayout via useOutletContext.
 * Renders the 4 metric cards + a summary panel.
 *
 * VIVA: "What is useOutletContext?"
 * A: A React Router hook that lets nested route components consume
 *    data passed as `context` prop on <Outlet>. It's like useContext
 *    but scoped to the router outlet — avoids prop drilling.
 */
import React, { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import MetricCard           from '../components/metrics/MetricCard.jsx'
import { SkeletonGrid }     from '../components/metrics/MetricCardSkeleton.jsx'
import Sparkline            from '../components/common/Sparkline.jsx'
import { randInt }          from '../utils/dataGenerator.js'

/* Static config for each card — label, icon, colors, stagger delay */
const CARD_CONFIG = [
  {
    key:       'orders',
    label:     'Orders',
    icon:      '📦',
    iconBg:    'rgba(0,212,255,0.12)',
    lineColor: 'var(--cyan)',
    delay:     '0s',
  },
  {
    key:       'revenue',
    label:     'Revenue',
    icon:      '₹',
    iconBg:    'rgba(61,220,132,0.12)',
    lineColor: 'var(--green)',
    delay:     '0.06s',
  },
  {
    key:       'deliveryTime',
    label:     'Delivery Time',
    icon:      '🕐',
    iconBg:    'rgba(255,179,64,0.12)',
    lineColor: 'var(--amber)',
    delay:     '0.12s',
  },
  {
    key:       'rating',
    label:     'Rating',
    icon:      '★',
    iconBg:    'rgba(88,166,255,0.12)',
    lineColor: 'var(--blue)',
    delay:     '0.18s',
  },
]

/* Fake sparkline data — refreshes with page, good enough for demo */
const mkSparkData = () => Array.from({ length: 14 }, () => randInt(100, 900))

export default function Overview() {
  const { isLoading, displayValues, trends, alerts, metrics } = useOutletContext()

  /* useMemo: sparkline data only regenerates when metrics changes */
  const sparkData = useMemo(() => mkSparkData(), [metrics])

  return (
    <div className="page-animate">
      {/* Page header */}
      <div className="pg-header">
        <h2 className="pg-header__title">
          System <span className="pg-header__accent">Overview</span>
        </h2>
        <p className="pg-header__sub">
          live · auto-refreshes every 3s · press R to force refresh
        </p>
      </div>

      {/* Metric cards — skeleton shown while loading */}
      {isLoading ? (
        <SkeletonGrid />
      ) : (
        <div className="metrics-grid">
          {CARD_CONFIG.map(({ key, label, icon, iconBg, lineColor, delay }) => (
            <MetricCard
              key={key}
              label={label}
              icon={icon}
              iconBg={iconBg}
              lineColor={lineColor}
              delay={delay}
              value={displayValues[key] ?? '—'}
              trend={trends[key]   ?? { direction: 'neutral', pct: '0.0' }}
              hasAlert={alerts[key] ?? false}
            />
          ))}
        </div>
      )}

      {/* Bottom panels */}
      {!isLoading && (
        <div className="two-col">
          {/* Request volume sparkline */}
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">
                <span className="panel__title-dot" />
                Request Volume (14-point)
              </span>
              <span className="panel__tag">LIVE</span>
            </div>
            <div className="panel__body">
              <Sparkline data={sparkData} />
            </div>
          </div>

          {/* Quick stats */}
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">
                <span className="panel__title-dot" />
                Quick Stats
              </span>
            </div>
            <div className="panel__body">
              <div className="stat-row">
                <span className="stat-row__label">Active Orders</span>
                <span className="stat-row__val stat-row__val--cyan">{metrics.orders}</span>
              </div>
              <div className="stat-row">
                <span className="stat-row__label">Gross Revenue</span>
                <span className="stat-row__val stat-row__val--green">{displayValues.revenue}</span>
              </div>
              <div className="stat-row">
                <span className="stat-row__label">Avg Delivery</span>
                <span className="stat-row__val">{displayValues.deliveryTime}</span>
              </div>
              <div className="stat-row">
                <span className="stat-row__label">User Rating</span>
                <span
                  className={`stat-row__val ${metrics.rating < 3.7 ? 'stat-row__val--red' : 'stat-row__val--green'}`}
                >
                  {displayValues.rating}
                </span>
              </div>
              <div className="stat-row">
                <span className="stat-row__label">Alerts Active</span>
                <span className={`stat-row__val ${Object.values(alerts).some(Boolean) ? 'stat-row__val--red' : 'stat-row__val--green'}`}>
                  {Object.values(alerts).filter(Boolean).length} / 4
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
