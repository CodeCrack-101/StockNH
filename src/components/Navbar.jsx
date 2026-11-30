import React from 'react'
import './Navbar.css'

export default function Navbar({ onRefresh, isRefreshing }) {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="brand-logo">NH</div>
          <div className="brand-info">
            <h1 className="brand-title">NH Wallpaper</h1>
            <span className="brand-subtitle">Live Stock & Roll Status Portal</span>
          </div>
        </div>

        <div className="navbar-actions">
          <div className="live-indicator">
            <span className="live-pulse"></span>
            <span className="live-text">Live Sync</span>
          </div>

          <button
            className={`refresh-btn ${isRefreshing ? 'spinning' : ''}`}
            onClick={onRefresh}
            title="Refresh Stock"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </div>
    </header>
  )
}
