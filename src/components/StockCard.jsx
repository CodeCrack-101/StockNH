import React, { useState } from 'react'
import './StockCard.css'

export default function StockCard({ item, onOpenOrderModal }) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)

  const qty = item.quantity || 0
  const isAvailable = qty > 0

  let badgeClass = 'badge-danger'
  let badgeLabel = 'Out of Stock'

  if (qty > 5) {
    badgeClass = 'badge-success'
    badgeLabel = 'In Stock'
  } else if (qty > 0) {
    badgeClass = 'badge-warning'
    badgeLabel = 'Few Left'
  }

  return (
    <div className={`stock-card ${!isAvailable ? 'card-out-of-stock' : ''}`}>
      <div className="card-image-wrapper">
        {!imgLoaded && !imgError && <div className="image-skeleton"></div>}
        {imgError || !item.imagePath ? (
          <div className="image-fallback">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>{item.patternNumber}</span>
          </div>
        ) : (
          <img
            src={item.imagePath}
            alt={`Design ${item.patternNumber}`}
            className={`card-image ${imgLoaded ? 'loaded' : ''}`}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            loading="lazy"
          />
        )}

        <div className={`stock-badge ${badgeClass}`}>
          {badgeLabel}
        </div>
      </div>

      <div className="card-content">
        <div className="card-header">
          <span className="catalogue-name">
            {item.catalogue?.name || 'Standard Collection'}
          </span>
          <h3 className="pattern-number">#{item.patternNumber}</h3>
        </div>

        <div className="rolls-box">
          <div className="rolls-label">Available Rolls</div>
          <div className="rolls-count">
            <span className={`count-number ${qty > 0 ? 'text-success' : 'text-danger'}`}>
              {qty}
            </span>
            <span className="count-unit">Rolls</span>
          </div>
        </div>

        <button
          className={`order-btn ${!isAvailable ? 'disabled' : ''}`}
          onClick={() => isAvailable && onOpenOrderModal(item)}
          disabled={!isAvailable}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <span>{isAvailable ? 'Inquire / Order' : 'Out of Stock'}</span>
        </button>
      </div>
    </div>
  )
}
