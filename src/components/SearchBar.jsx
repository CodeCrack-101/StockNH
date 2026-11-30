import React from 'react'
import './SearchBar.css'

export default function SearchBar({
  searchQuery,
  onSearchChange,
  catalogues,
  selectedCatalogue,
  onCatalogueChange,
  stockFilter,
  onStockFilterChange,
}) {
  return (
    <div className="search-section">
      <div className="search-box">
        <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          className="search-input"
          placeholder="Search Design / Pattern No (e.g. 101, NH-204)..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          autoFocus
        />
        {searchQuery && (
          <button className="clear-btn" onClick={() => onSearchChange('')} title="Clear search">
            ✕
          </button>
        )}
      </div>

      <div className="filters-row">
        <div className="filter-group">
          <label className="filter-label">Catalogue:</label>
          <select
            className="filter-select"
            value={selectedCatalogue}
            onChange={(e) => onCatalogueChange(e.target.value)}
          >
            <option value="">All Catalogues</option>
            {catalogues.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Stock Status:</label>
          <div className="segmented-filter">
            <button
              className={`segment-btn ${stockFilter === 'all' ? 'active' : ''}`}
              onClick={() => onStockFilterChange('all')}
            >
              All
            </button>
            <button
              className={`segment-btn in-stock ${stockFilter === 'in_stock' ? 'active' : ''}`}
              onClick={() => onStockFilterChange('in_stock')}
            >
              In Stock
            </button>
            <button
              className={`segment-btn out-of-stock ${stockFilter === 'out_of_stock' ? 'active' : ''}`}
              onClick={() => onStockFilterChange('out_of_stock')}
            >
              Out of Stock
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
