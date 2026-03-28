/**
 * MetricCardSkeleton.jsx — Loading placeholder
 *
 * Shown for ~900ms while useMetrics boots up.
 * Mimics the shape of a real MetricCard so layout doesn't jump.
 *
 * VIVA: "Why skeleton loaders instead of a spinner?"
 * A: Skeleton UIs communicate *what* is loading, not just *that* something is.
 *    They reduce perceived wait time and prevent layout shift when data arrives.
 *    Facebook, GitHub, LinkedIn all use this pattern for perceived performance.
 */
import React from 'react'

function MetricCardSkeleton() {
  return (
    <div className="mc-skeleton" aria-busy="true" aria-label="Loading metric…">
      <div className="mc-skeleton__row sk-row">
        <div className="skeleton sk-sm" />
        <div className="skeleton sk-sm-r" />
      </div>
      <div className="skeleton sk-lg" />
      <div className="skeleton sk-xs" />
    </div>
  )
}

/** Renders 4 skeletons in the same grid layout */
export function SkeletonGrid() {
  return (
    <div className="metrics-grid" aria-label="Loading metrics" aria-live="polite">
      {Array.from({ length: 4 }, (_, i) => (
        <MetricCardSkeleton key={i} />
      ))}
    </div>
  )
}

export default React.memo(MetricCardSkeleton)
