import React from 'react'
import logoImg from '../Public/Logo.png'
import './Navbar.css'

export default function Navbar({ onRefresh, isRefreshing }) {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <img
            src={logoImg}
            alt="NH Wallpaper Logo"
            className="brand-logo-img"
          />
          <div className="brand-info">
            <h1 className="brand-title">NH Wallpaper</h1>
            <span className="brand-subtitle">Live Stock & Roll Status Portal</span>
          </div>
        </div>

        <div className="navbar-actions">
          <div className="live-indicator" title="Live inventory connected">
            <span className="live-dot" aria-hidden="true"></span>
            <span className="live-text">Live Sync</span>
          </div>

          <button
            type="button"
            className={`refresh-btn ${isRefreshing ? 'spinning' : ''}`}
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh stock"
            title="Refresh stock"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
