import React, { useState } from 'react'
import './OrderModal.css'

export default function OrderModal({ item, onClose }) {
  const [rollsRequested, setRollsRequested] = useState(1)
  const [shopName, setShopName] = useState('')
  const [remarks, setRemarks] = useState('')
  const [copied, setCopied] = useState(false)

  if (!item) return null

  const maxQty = item.quantity || 1

  const getOrderSummaryText = () => {
    return (
      `NH WALLPAPER STOCK INQUIRY\n\n` +
      `Design / Pattern: #${item.patternNumber}\n` +
      `Catalogue: ${item.catalogue?.name || 'Standard'}\n` +
      `Required Rolls: ${rollsRequested} Rolls\n` +
      (shopName.trim() ? `Shop Name: ${shopName.trim()}\n` : '') +
      (remarks.trim() ? `Note: ${remarks.trim()}\n` : '')
    )
  }

  const handleCopyDetails = async () => {
    try {
      const summary = getOrderSummaryText()
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch (err) {
      console.error('Failed to copy', err)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3 id="order-modal-title" className="modal-title">
              Order / Inquire Roll
            </h3>
            <span className="modal-subtitle">Pattern #{item.patternNumber}</span>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="modal-body">
          <div className="stock-info-pill">
            <span>Live Stock Available:</span>
            <strong>{item.quantity} Rolls</strong>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="rolls-input">
              How many rolls do you need?
            </label>
            <div className="stepper-box">
              <button
                type="button"
                className="step-btn"
                aria-label="Decrease rolls"
                onClick={() => setRollsRequested((prev) => Math.max(1, prev - 1))}
              >
                -
              </button>
              <input
                id="rolls-input"
                type="number"
                min="1"
                max={maxQty}
                value={rollsRequested}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10)
                  if (!isNaN(val)) {
                    setRollsRequested(Math.max(1, Math.min(maxQty, val)))
                  }
                }}
                className="stepper-input"
              />
              <button
                type="button"
                className="step-btn"
                aria-label="Increase rolls"
                onClick={() => setRollsRequested((prev) => Math.min(maxQty, prev + 1))}
              >
                +
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="shop-name-input">
              Your Shop / Party Name (Optional):
            </label>
            <input
              id="shop-name-input"
              type="text"
              placeholder="e.g. Royal Decor, Mumbai"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="remarks-input">
              Any specific note or urgency? (Optional):
            </label>
            <input
              id="remarks-input"
              type="text"
              placeholder="e.g. Need dispatch today"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className={`copy-order-btn ${copied ? 'copied' : ''}`}
              onClick={handleCopyDetails}
            >
              {copied ? 'Details Copied' : 'Copy Order Details'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
