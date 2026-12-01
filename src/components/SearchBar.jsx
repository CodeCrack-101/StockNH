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
        <input
          type="text"
          className="search-input"
          placeholder="Search Design / Pattern No (e.g. 101, NH-204)..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search design or pattern number"
          autoFocus
        />
        {searchQuery && (
          <button
            type="button"
            className="clear-btn"
            onClick={() => onSearchChange('')}
          >
            Clear
          </button>
        )}
      </div>

      <div className="filters-row">
        <div className="filter-group">
          <label className="filter-label" htmlFor="catalogue-filter">
            Catalogue:
          </label>
          <select
            id="catalogue-filter"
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
          <span className="filter-label">Stock Status:</span>
          <div className="segmented-filter" role="group" aria-label="Filter by stock status">
            <button
              type="button"
              className={`segment-btn ${stockFilter === 'all' ? 'active' : ''}`}
              onClick={() => onStockFilterChange('all')}
            >
              All
            </button>
            <button
              type="button"
              className={`segment-btn ${stockFilter === 'in_stock' ? 'active' : ''}`}
              onClick={() => onStockFilterChange('in_stock')}
            >
              In Stock
            </button>
            <button
              type="button"
              className={`segment-btn ${stockFilter === 'out_of_stock' ? 'active' : ''}`}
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
