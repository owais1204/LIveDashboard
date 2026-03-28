/**
 * App.jsx — Root component & route configuration
 *
 * Architecture note: All pages share DashboardLayout (sidebar + header).
 * React Router's nested routes make this clean — one Layout renders once,
 * <Outlet> swaps only the page content.
 */
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout.jsx'
import Overview    from './pages/Overview.jsx'
import Performance from './pages/Performance.jsx'
import Errors      from './pages/Errors.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview"    element={<Overview />} />
        <Route path="performance" element={<Performance />} />
        <Route path="errors"      element={<Errors />} />
        <Route path="*"           element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  )
}
