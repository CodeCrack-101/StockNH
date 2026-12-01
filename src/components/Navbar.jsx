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
            className="refresh-btn"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>
    </header>
  )
}
