/**
 * Sidebar.jsx
 *
 * Fixed left navigation with brand logo + NavLink items.
 * NavLink from react-router-dom automatically adds "active" class
 * to the currently-matched route — no manual logic needed.
 *
 * Wrapped in React.memo: Sidebar never depends on changing props,
 * so it never needs to re-render after mount.
 *
 * VIVA: "What does React.memo do?"
 * A: It's a Higher-Order Component that memoizes the rendered output.
 *    React skips re-rendering this component if its props haven't changed.
 *    Since Sidebar has no props, it renders exactly once.
 */
import React from 'react'
import { NavLink } from 'react-router-dom'

const NAV = [
  { to: '/overview',    icon: '◈', label: 'Overview'    },
  { to: '/performance', icon: '⚡', label: 'Performance' },
  { to: '/errors',      icon: '⚠', label: 'Errors'      },
]

function Sidebar() {
  return (
    <aside className="sidebar" role="navigation" aria-label="Primary navigation">

      {/* Brand */}
      <div className="sidebar__brand">
        <div className="sidebar__icon" aria-hidden="true">P</div>
        <div>
          <div className="sidebar__title">PULSE</div>
          <div className="sidebar__sub">Analytics</div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="sidebar__nav">
        <div className="nav-section-label">Dashboard</div>

        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            aria-current={({ isActive }) => isActive ? 'page' : undefined}
          >
            <span className="nav-link__icon" aria-hidden="true">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__version">v1.0.0 · Academic Build</div>
      </div>
    </aside>
  )
}

export default React.memo(Sidebar)
