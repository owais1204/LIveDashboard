/**
 * Errors.jsx — Live error log monitoring page
 *
 * Simulates a real error tracking feed (like Sentry / Datadog).
 * Data refreshes in sync with the global 3-second interval.
 */
import React, { useMemo }   from 'react'
import { useOutletContext }  from 'react-router-dom'
import { generateErrorData } from '../utils/dataGenerator.js'
import { levelClass }        from '../utils/formatters.js'

export default function Errors() {
  const { lastUpdated } = useOutletContext()

  /* Regenerate every global tick */
  const data = useMemo(() => generateErrorData(), [lastUpdated])

  const hasErrors = data.criticalCount > 0

  return (
    <div className="page-animate">
      <div className="pg-header">
        <h2 className="pg-header__title">
          Error <span className="pg-header__accent">Monitor</span>
        </h2>
        <p className="pg-header__sub">live error feed · auto-refreshes every 3s</p>
      </div>

      {/* Summary row */}
      <div className="two-col" style={{ marginBottom: 'var(--s5)' }}>
        <div className="panel">
          <div className="panel__head">
            <span className="panel__title"><span className="panel__title-dot" />Error Summary</span>
            {hasErrors && <span className="alert-badge">⚠ CRITICAL</span>}
          </div>
          <div className="panel__body">
            <div className="stat-row">
              <span className="stat-row__label">Total Errors (session)</span>
              <span className={`stat-row__val ${data.totalErrors > 50 ? 'stat-row__val--red' : ''}`}>
                {data.totalErrors}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-row__label">Critical</span>
              <span className={`stat-row__val ${data.criticalCount > 0 ? 'stat-row__val--red' : 'stat-row__val--green'}`}>
                {data.criticalCount}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-row__label">Resolved Today</span>
              <span className="stat-row__val stat-row__val--green">{data.resolvedToday}</span>
            </div>
            <div className="stat-row">
              <span className="stat-row__label">Error Rate</span>
              <span className={`stat-row__val ${data.errorRate > 3 ? 'stat-row__val--red' : 'stat-row__val--amber'}`}>
                {data.errorRate}%
              </span>
            </div>
          </div>
        </div>

        {/* Error rate visual */}
        <div className="panel">
          <div className="panel__head">
            <span className="panel__title"><span className="panel__title-dot" />Error Rate</span>
            <span className="panel__tag">{data.errorRate}%</span>
          </div>
          <div className="panel__body">
            <p style={{ fontSize:'12px', color:'var(--t1)', marginBottom:'var(--s3)', fontFamily:'var(--font-data)' }}>
              Threshold: 3.0% · Current: {data.errorRate}%
            </p>

            {/* Error rate bar (out of 10% max) */}
            <div className="prog" style={{ height:'8px' }}>
              <div
                className={`prog__fill ${data.errorRate > 3 ? 'prog__fill--red' : 'prog__fill--green'}`}
                style={{ width: `${Math.min(data.errorRate / 10 * 100, 100)}%` }}
                role="progressbar"
                aria-valuenow={data.errorRate}
                aria-valuemin={0}
                aria-valuemax={10}
                aria-label={`Error rate ${data.errorRate}%`}
              />
            </div>

            <div style={{ display:'flex', justifyContent:'space-between', marginTop:'var(--s6)' }}>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontFamily:'var(--font-data)', fontSize:'22px', fontWeight:700, color: hasErrors ? 'var(--red)' : 'var(--green)' }}>
                  {data.criticalCount}
                </div>
                <div style={{ fontSize:'10px', color:'var(--t2)', fontFamily:'var(--font-data)', textTransform:'uppercase', letterSpacing:'.08em' }}>Critical</div>
              </div>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontFamily:'var(--font-data)', fontSize:'22px', fontWeight:700, color:'var(--amber)' }}>
                  {data.logs.filter(l => l.level === 'warning').length}
                </div>
                <div style={{ fontSize:'10px', color:'var(--t2)', fontFamily:'var(--font-data)', textTransform:'uppercase', letterSpacing:'.08em' }}>Warnings</div>
              </div>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontFamily:'var(--font-data)', fontSize:'22px', fontWeight:700, color:'var(--green)' }}>
                  {data.resolvedToday}
                </div>
                <div style={{ fontSize:'10px', color:'var(--t2)', fontFamily:'var(--font-data)', textTransform:'uppercase', letterSpacing:'.08em' }}>Resolved</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error log table */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title"><span className="panel__title-dot" />Recent Error Log</span>
          <span className="panel__tag">{data.logs.length} entries</span>
        </div>
        <table className="data-table" aria-label="Recent error log">
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Path</th>
              <th>Level</th>
              <th>Count</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {data.logs.map(log => (
              <tr key={log.id}>
                <td className="mono" style={{ color:'var(--t2)' }}>{log.id}</td>
                <td className="mono">{log.type}</td>
                <td className="mono" style={{ color:'var(--t1)' }}>{log.path}</td>
                <td>
                  <span className={`s-pill ${levelClass(log.level)}`}>{log.level}</span>
                </td>
                <td className="mono">{log.count}</td>
                <td className="mono" style={{ color:'var(--t2)' }}>{log.ago}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
