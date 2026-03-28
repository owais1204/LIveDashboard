/**
 * Performance.jsx — Endpoint latency, CPU/Memory, hourly volume
 *
 * Generates its own local performance data using generatePerformanceData().
 * Refreshes whenever the global refresh fires (via metricsCtx dependency).
 *
 * VIVA: "Why does this page have its own data generation?"
 * A: Performance data (endpoints, CPU) is separate from KPI metrics.
 *    We still tie its refresh cycle to the global one by watching
 *    metricsCtx.lastUpdated as a dependency in useMemo.
 */
import React, { useMemo }      from 'react'
import { useOutletContext }     from 'react-router-dom'
import Sparkline               from '../components/common/Sparkline.jsx'
import { generatePerformanceData } from '../utils/dataGenerator.js'
import { latencyLabel, progressClass } from '../utils/formatters.js'

export default function Performance() {
  const { lastUpdated } = useOutletContext()

  /* Regenerate perf data every time the global clock ticks */
  const data = useMemo(() => generatePerformanceData(), [lastUpdated])

  return (
    <div className="page-animate">
      <div className="pg-header">
        <h2 className="pg-header__title">
          System <span className="pg-header__accent">Performance</span>
        </h2>
        <p className="pg-header__sub">endpoint latency · throughput · resource usage</p>
      </div>

      {/* System health row */}
      <div className="two-col" style={{ marginBottom: 'var(--s5)' }}>

        {/* CPU */}
        <div className="panel">
          <div className="panel__head">
            <span className="panel__title"><span className="panel__title-dot"/>CPU Usage</span>
            <span className="panel__tag">{data.cpu}%</span>
          </div>
          <div className="panel__body">
            <div className="stat-row">
              <span className="stat-row__label">Utilisation</span>
              <span className={`stat-row__val ${data.cpu > 75 ? 'stat-row__val--red' : 'stat-row__val--green'}`}>
                {data.cpu}%
              </span>
            </div>
            <div className="prog">
              <div
                className={`prog__fill ${progressClass(data.cpu)}`}
                style={{ width: `${data.cpu}%` }}
                role="progressbar"
                aria-valuenow={data.cpu}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`CPU ${data.cpu}%`}
              />
            </div>

            <div className="stat-row" style={{ marginTop: 'var(--s4)' }}>
              <span className="stat-row__label">Memory</span>
              <span className={`stat-row__val ${data.memory > 80 ? 'stat-row__val--red' : 'stat-row__val--cyan'}`}>
                {data.memory}%
              </span>
            </div>
            <div className="prog">
              <div
                className={`prog__fill ${progressClass(data.memory)}`}
                style={{ width: `${data.memory}%` }}
                role="progressbar"
                aria-valuenow={data.memory}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Memory ${data.memory}%`}
              />
            </div>
          </div>
        </div>

        {/* Quick perf stats */}
        <div className="panel">
          <div className="panel__head">
            <span className="panel__title"><span className="panel__title-dot"/>Throughput</span>
          </div>
          <div className="panel__body">
            <div className="stat-row">
              <span className="stat-row__label">Requests / sec</span>
              <span className="stat-row__val stat-row__val--cyan">{data.rps}</span>
            </div>
            <div className="stat-row">
              <span className="stat-row__label">P99 Latency</span>
              <span className={`stat-row__val ${data.p99 > 300 ? 'stat-row__val--red' : ''}`}>{data.p99}ms</span>
            </div>
            <div className="stat-row">
              <span className="stat-row__label">Uptime</span>
              <span className="stat-row__val stat-row__val--green">{data.uptime}</span>
            </div>
            <div className="stat-row">
              <span className="stat-row__label">CPU Cores</span>
              <span className="stat-row__val">8 vCPU</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hourly volume sparkline */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title"><span className="panel__title-dot"/>Hourly Request Volume</span>
          <span className="panel__tag">12h window</span>
        </div>
        <div className="panel__body">
          <Sparkline data={data.hourlyVolume.map(h => h.requests)} />
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:'var(--s2)' }}>
            {data.hourlyVolume.map((h, i) => (
              i % 3 === 0 &&
              <span key={i} style={{ fontFamily:'var(--font-data)', fontSize:'9px', color:'var(--t2)' }}>
                {h.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Endpoint table */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title"><span className="panel__title-dot"/>Endpoint Latency</span>
          <span className="panel__tag">live</span>
        </div>
        <table className="data-table" aria-label="Endpoint performance table">
          <thead>
            <tr>
              <th>Endpoint</th>
              <th>Method</th>
              <th>Latency</th>
              <th>Req/min</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.endpoints.map((ep, i) => {
              const lat = latencyLabel(ep.latency)
              return (
                <tr key={i}>
                  <td className="mono">{ep.name}</td>
                  <td>
                    <span className={`chip ${ep.method === 'GET' ? 'chip--cyan' : 'chip--amber'}`}>
                      {ep.method}
                    </span>
                  </td>
                  <td className="mono">{ep.latency}ms</td>
                  <td className="mono">{ep.requests}</td>
                  <td>
                    <span className={`s-pill ${lat.cls}`}>{lat.label}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
