/**
 * DashboardLayout.jsx — Persistent Shell
 *
 * Renders Sidebar + Header once. <Outlet> swaps child pages.
 * useMetrics is called HERE (top of tree) so all child pages
 * share one data source via React Router's outlet context.
 *
 * VIVA: "Why call useMetrics here instead of in each page?"
 * A: Lifting state up. If each page had its own useMetrics, each would
 *    have independent intervals, independent data, and no shared timing.
 *    By calling it once in the layout, all pages see the same snapshot.
 *    Pages receive it via useOutletContext() — no prop drilling needed.
 *
 * VIVA: "What is prop drilling and how do you avoid it?"
 * A: Prop drilling = passing props many levels deep through components
 *    that don't need them. We avoid it here with React Router's outlet
 *    context. An alternative would be React Context API.
 */
import React, { useEffect, useCallback } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar    from './Sidebar.jsx'
import Header     from './Header.jsx'
import useMetrics from '../../hooks/useMetrics.js'
import '../../styles/layout.css'
import '../../styles/components.css'

export default function DashboardLayout() {
  const metricsCtx = useMetrics()
  const { refresh, lastUpdated } = metricsCtx

  /* Keyboard shortcut: press R to refresh */
  const onKey = useCallback((e) => {
    const tag = document.activeElement?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return
    if (e.key === 'r' || e.key === 'R') refresh()
  }, [refresh])

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onKey])

  return (
    <div className="shell">
      <Sidebar />

      <div className="main-area">
        <Header lastUpdated={lastUpdated} onRefresh={refresh} />

        <main className="page-content" id="main-content" tabIndex={-1}>
          {/*
            Outlet renders the matched child route.
            We pass metricsCtx as context so child pages can call
            useOutletContext() to access metrics without prop drilling.
          */}
          <Outlet context={metricsCtx} />
        </main>
      </div>
    </div>
  )
}
