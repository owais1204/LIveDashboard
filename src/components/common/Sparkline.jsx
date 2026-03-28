/**
 * Sparkline.jsx — Mini bar chart
 *
 * Visualises an array of numeric values as relative-height bars.
 * Bars animate height changes via CSS transition.
 *
 * Props:
 *   data — number[]
 *
 * VIVA: "How does the bar height calculation work?"
 * A: We find the max value, then each bar's height = (value/max) * 100%.
 *    This normalises all bars relative to the tallest one.
 */
import React, { useMemo } from 'react'

function Sparkline({ data = [] }) {
  const max = useMemo(() => Math.max(...data, 1), [data])

  return (
    <div className="sparkline" role="img" aria-label="Sparkline chart">
      {data.map((v, i) => (
        <div
          key={i}
          className="sparkline__bar"
          style={{ height: `${(v / max) * 100}%` }}
          title={String(v)}
          aria-label={`Bar ${i + 1}: ${v}`}
        />
      ))}
    </div>
  )
}

export default React.memo(Sparkline)
