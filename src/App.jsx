import React, { useState, useEffect, useCallback } from 'react'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import StockCard from './components/StockCard'
import OrderModal from './components/OrderModal'
import './App.css'

// Base URL for NH backend API (supports live Render server or environment override)
const API_BASE = import.meta.env.VITE_API_URL || 'https://nhims-2.onrender.com'

export default function App() {
  const [items, setItems] = useState([])
  const [catalogues, setCatalogues] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCatalogue, setSelectedCatalogue] = useState('')
  const [stockFilter, setStockFilter] = useState('all') // 'all' | 'in_stock' | 'out_of_stock'

  // Modal State
  const [orderModalItem, setOrderModalItem] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Fetch Catalogues list once
  useEffect(() => {
    async function fetchCatalogues() {
      try {
        const res = await fetch(`${API_BASE}/api/public/stock/catalogues`)
        const data = await res.json()
        if (data.success) {
          setCatalogues(data.data || [])
        }
      } catch (err) {
        console.error('Failed to load catalogues:', err)
      }
    }
    fetchCatalogues()
  }, [])

  // Fetch Stock with debounce
  const fetchStock = useCallback(
    async (showRefreshIndicator = false) => {
      if (showRefreshIndicator) setIsRefreshing(true)
      try {
        setError(null)
        const params = new URLSearchParams()
        if (searchQuery.trim()) params.append('q', searchQuery.trim())
        if (selectedCatalogue) params.append('catalogueId', selectedCatalogue)
        params.append('limit', '80')

        const res = await fetch(`${API_BASE}/api/public/stock/search?${params.toString()}`)
        if (!res.ok) throw new Error('Unable to connect to live stock database.')

        const data = await res.json()
        if (data.success) {
          setItems(data.data || [])
        } else {
          throw new Error(data.message || 'Error fetching stock')
        }
      } catch (err) {
        console.error('Error fetching stock:', err)
        setError(err.message || 'Could not fetch live stock.')
      } finally {
        setLoading(false)
        if (showRefreshIndicator) {
          setTimeout(() => setIsRefreshing(false), 500)
        }
      }
    },
    [searchQuery, selectedCatalogue]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStock()
    }, 250) // 250ms debounce for instant search feeling
    return () => clearTimeout(timer)
  }, [fetchStock])

  // Filter items in memory by stock status (In stock vs Out of stock)
  const filteredItems = items.filter((item) => {
    if (stockFilter === 'in_stock') return item.quantity > 0
    if (stockFilter === 'out_of_stock') return item.quantity === 0
    return true
  })

  return (
    <div className="app-layout">
      <Navbar onRefresh={() => fetchStock(true)} isRefreshing={isRefreshing} />

      <main className="main-container">
        {/* Search & Filter Header */}
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          catalogues={catalogues}
          selectedCatalogue={selectedCatalogue}
          onCatalogueChange={setSelectedCatalogue}
          stockFilter={stockFilter}
          onStockFilterChange={setStockFilter}
        />

        {/* Results Info Bar */}
        <div className="results-summary">
          <div className="results-count">
            Found <strong>{filteredItems.length}</strong> patterns in stock catalog
          </div>
          <div className="quick-tip">
            💡 Click any card to view details or copy order inquiry
          </div>
        </div>

        {/* Loading / Error / Empty States */}
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Syncing latest roll counts from live inventory...</p>
          </div>
        )}

        {error && !loading && (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h3>Connection Notice</h3>
            <p>{error}</p>
            <button className="retry-btn" onClick={() => fetchStock(true)}>
              Retry Connection
            </button>
          </div>
        )}

        {!loading && !error && filteredItems.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No Wallpapers Found</h3>
            <p>
              We couldn't find any match for "<strong>{searchQuery}</strong>". Try searching with another design code or clear filters.
            </p>
            <button
              className="reset-btn"
              onClick={() => {
                setSearchQuery('')
                setSelectedCatalogue('')
                setStockFilter('all')
              }}
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Stock Grid */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="stock-grid">
            {filteredItems.map((item) => (
              <StockCard
                key={item.id}
                item={item}
                onOpenOrderModal={(target) => setOrderModalItem(target)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Inquiry / Order Modal (No WhatsApp number required) */}
      {orderModalItem && (
        <OrderModal
          item={orderModalItem}
          onClose={() => setOrderModalItem(null)}
        />
      )}
    </div>
  )
}
