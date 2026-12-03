import React from 'react'
import './StockCardSkeleton.css'

export default function StockCardSkeleton({ index = 0 }) {
  return (
    <div
      className="skeleton-stock-card"
      aria-hidden="true"
      style={{ '--skeleton-delay': `${(index % 4) * 90}ms` }}
    >
      <div className="skeleton-image-wrapper">
        <div className="skeleton-shimmer skeleton-image"></div>
        <div className="skeleton-shimmer skeleton-badge"></div>
      </div>

      <div className="skeleton-card-content">
        <div className="skeleton-card-header">
          <div className="skeleton-shimmer skeleton-line skeleton-catalogue"></div>
          <div className="skeleton-shimmer skeleton-line skeleton-pattern"></div>
        </div>

        <div className="skeleton-rolls-box">
          <div className="skeleton-shimmer skeleton-line skeleton-rolls-label"></div>
          <div className="skeleton-shimmer skeleton-line skeleton-rolls-count"></div>
        </div>

        <div className="skeleton-shimmer skeleton-btn"></div>
      </div>
    </div>
  )
}
