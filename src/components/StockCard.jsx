import React, { useState, useEffect, useRef } from 'react'
import './StockCard.css'

export default function StockCard({ item, onOpenOrderModal }) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const imgRef = useRef(null)

  useEffect(() => {
    setImgError(false)
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true)
    } else {
      setImgLoaded(false)
    }
  }, [item.imagePath])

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
        {!imgLoaded && !imgError && item.imagePath && (
          <div className="image-skeleton" aria-hidden="true"></div>
        )}
        {imgError || !item.imagePath ? (
          <div className="image-fallback">
            <span>#{item.patternNumber}</span>
          </div>
        ) : (
          <img
            ref={imgRef}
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
          type="button"
          className={`order-btn ${!isAvailable ? 'disabled' : ''}`}
          onClick={() => isAvailable && onOpenOrderModal(item)}
          disabled={!isAvailable}
        >
          {isAvailable ? 'Inquire / Order' : 'Out of Stock'}
        </button>
      </div>
    </div>
  )
}
