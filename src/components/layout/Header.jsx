/**
 * Header.jsx — Sticky top bar
 *
 * Shows: page title, last-updated timestamp, system status, refresh button.
 *
 * Props:
 *   lastUpdated  — string, e.g. "10:45:32 AM"
 *   onRefresh    — callback from useMetrics
 *
 * VIVA: "Why is spinning local state instead of lifting it up?"
 * A: It's pure UI state — only the button cares about the spin animation.
 *    Lifting it to parent would add unnecessary complexity. Local state
 *    is fine when only one component needs it.
 */
import React, { useState, useCallback } from 'react'
import { useLocation }                   from 'react-router-dom'

const PAGE_META = {
  '/overview':    { title: 'Overview',    crumb: 'dashboard / overview'    },
  '/performance': { title: 'Performance', crumb: 'dashboard / performance' },
  '/errors':      { title: 'Error Logs',  crumb: 'dashboard / errors'      },
}

function Header({ lastUpdated, onRefresh }) {
  const { pathname }           = useLocation()
  const { title, crumb }       = PAGE_META[pathname] ?? PAGE_META['/overview']
  const [spinning, setSpinning] = useState(false)

  const handleRefresh = useCallback(() => {
    if (spinning) return
    setSpinning(true)
    onRefresh()
    setTimeout(() => setSpinning(false), 520)
  }, [spinning, onRefresh])

  return (
    <header className="header" role="banner">
      <div className="header__title-block">
        <h1 className="header__page-title">{title}</h1>
        <span className="header__breadcrumb">{crumb}</span>
      </div>

      <div className="header__controls">
        {/* Timestamp */}
        {lastUpdated && (
          <span
            className="header__ts"
            aria-live="polite"
            aria-label={`Data last refreshed at ${lastUpdated}`}
          >
            {lastUpdated}
          </span>
        )}

        {/* System status */}
        <div className="status-pill" role="status" aria-label="System online">
          <span className="status-pill__dot" aria-hidden="true" />
          ONLINE
        </div>

        {/* Refresh */}
        <button
          className={`refresh-btn${spinning ? ' is-spinning' : ''}`}
          onClick={handleRefresh}
          aria-label="Refresh dashboard data (keyboard shortcut: R)"
          title="Refresh  [R]"
          disabled={spinning}
        >
          <span className="refresh-btn__icon" aria-hidden="true">↻</span>
          REFRESH
        </button>
      </div>
    </header>
  )
}

export default React.memo(Header)
