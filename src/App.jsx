import React, { useState, useEffect, useCallback, useRef } from 'react'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import StockCard from './components/StockCard'
import StockCardSkeleton from './components/StockCardSkeleton'
import LottieLoader from './components/LottieLoader'
import OrderModal from './components/OrderModal'
import './App.css'

// Base URL for NH backend API (supports live Render server or environment override)
const API_BASE = import.meta.env.VITE_API_URL || 'https://nhims-2.onrender.com'
const PAGE_SIZE = 48
const INITIAL_SKELETON_COUNT = 8
const LOAD_MORE_SKELETON_COUNT = 4

export default function App() {
  const [items, setItems] = useState([])
  const [catalogues, setCatalogues] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)

  // Pagination state
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCatalogue, setSelectedCatalogue] = useState('')
  const [stockFilter, setStockFilter] = useState('all') // 'all' | 'in_stock' | 'out_of_stock'

  // Modal State
  const [orderModalItem, setOrderModalItem] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const abortControllerRef = useRef(null)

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

  // Fetch Stock (supports initial load, filter/search reload, refresh, and Load More pagination)
  const fetchStock = useCallback(
    async ({ targetPage = 1, append = false, showRefreshIndicator = false } = {}) => {
      if (!append && abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      const controller = new AbortController()
      if (!append) {
        abortControllerRef.current = controller
      }

      if (showRefreshIndicator) setIsRefreshing(true)
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }

      let aborted = false

      try {
        setError(null)
        const params = new URLSearchParams()
        if (searchQuery.trim()) params.append('q', searchQuery.trim())
        if (selectedCatalogue) params.append('catalogueId', selectedCatalogue)
        if (stockFilter !== 'all') params.append('stockStatus', stockFilter)
        params.append('page', String(targetPage))
        params.append('limit', String(PAGE_SIZE))

        const res = await fetch(`${API_BASE}/api/public/stock/search?${params.toString()}`, {
          signal: controller.signal,
        })
        if (!res.ok) throw new Error('Unable to connect to live stock database.')

        const data = await res.json()
        if (data.success) {
          const incoming = data.data || []
          const pagination = data.pagination || {}

          setPage(pagination.page || targetPage)
          setTotalCount(pagination.total ?? incoming.length)
          setTotalPages(pagination.totalPages || 1)

          if (append) {
            setItems((prev) => {
              const seen = new Set(prev.map((p) => p.id))
              const uniqueNew = incoming.filter((p) => !seen.has(p.id))
              return [...prev, ...uniqueNew]
            })
          } else {
            setItems(incoming)
          }
        } else {
          throw new Error(data.message || 'Error fetching stock')
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          aborted = true
          return
        }
        console.error('Error fetching stock:', err)
        setError(err.message || 'Could not fetch live stock.')
      } finally {
        if (!aborted) {
          if (append) {
            setLoadingMore(false)
          } else {
            setLoading(false)
          }
          if (showRefreshIndicator) {
            setTimeout(() => setIsRefreshing(false), 500)
          }
        }
      }
    },
    [searchQuery, selectedCatalogue, stockFilter]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStock({ targetPage: 1, append: false })
    }, 250)
    return () => {
      clearTimeout(timer)
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [fetchStock])

  // Client-side guard in case backend hasn't finished redeploying stockStatus filter
  const visibleItems = items.filter((item) => {
    if (stockFilter === 'in_stock') return item.quantity > 0
    if (stockFilter === 'out_of_stock') return item.quantity === 0
    return true
  })

  const hasMore = page < totalPages
  const remainingCount = Math.max(0, totalCount - items.length)

  return (
    <div className="app-layout">
      <Navbar
        onRefresh={() => fetchStock({ targetPage: 1, append: false, showRefreshIndicator: true })}
        isRefreshing={isRefreshing}
      />

      <main className="main-container">
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          catalogues={catalogues}
          selectedCatalogue={selectedCatalogue}
          onCatalogueChange={setSelectedCatalogue}
          stockFilter={stockFilter}
          onStockFilterChange={setStockFilter}
        />

        <div className="results-summary">
          <div className="results-count">
            {loading ? (
              <span>Syncing live wallpaper rolls...</span>
            ) : totalCount > visibleItems.length ? (
              <>
                Showing <strong>{visibleItems.length}</strong> of <strong>{totalCount}</strong> patterns in stock catalog
              </>
            ) : (
              <>
                Found <strong>{visibleItems.length}</strong> patterns in stock catalog
              </>
            )}
          </div>
          <div className="quick-tip">
            Select any pattern to copy order inquiry
          </div>
        </div>

        {loading && (
          <>
            <div className="lottie-screen-overlay" role="status" aria-live="polite">
              <LottieLoader size={120} decorative />
              <span className="sr-only">
                Syncing latest roll counts from live inventory...
              </span>
            </div>

            <div className="stock-grid" aria-busy="true">
              {Array.from({ length: INITIAL_SKELETON_COUNT }).map((_, index) => (
                <StockCardSkeleton key={`skeleton-${index}`} index={index} />
              ))}
            </div>
          </>
        )}

        {error && !loading && (
          <div className="error-state">
            <h3>Connection Notice</h3>
            <p>{error}</p>
            <button
              type="button"
              className="retry-btn"
              onClick={() => fetchStock({ targetPage: 1, append: false, showRefreshIndicator: true })}
            >
              Retry Connection
            </button>
          </div>
        )}

        {!loading && !error && visibleItems.length === 0 && (
          <div className="empty-state">
            <h3>No Wallpapers Found</h3>
            <p>
              We couldn't find any match for "<strong>{searchQuery}</strong>". Try searching with another design code or clear filters.
            </p>
            <button
              type="button"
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

        {!loading && !error && visibleItems.length > 0 && (
          <>
            <div className="stock-grid" aria-busy={loadingMore || undefined}>
              {visibleItems.map((item) => (
                <StockCard
                  key={item.id}
                  item={item}
                  onOpenOrderModal={(target) => setOrderModalItem(target)}
                />
              ))}

              {loadingMore &&
                Array.from({ length: LOAD_MORE_SKELETON_COUNT }).map((_, index) => (
                  <StockCardSkeleton key={`more-skeleton-${index}`} index={index} />
                ))}
            </div>

            {hasMore && (
              <div className="pagination-bar">
                <button
                  type="button"
                  className="load-more-btn"
                  disabled={loadingMore}
                  aria-busy={loadingMore || undefined}
                  onClick={() => fetchStock({ targetPage: page + 1, append: true })}
                >
                  {loadingMore ? (
                    <span className="load-more-loading">
                      <LottieLoader size={22} inline decorative />
                      <span>Loading more patterns...</span>
                    </span>
                  ) : (
                    `Load More Patterns (${remainingCount} remaining)`
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {orderModalItem && (
        <OrderModal
          item={orderModalItem}
          onClose={() => setOrderModalItem(null)}
        />
      )}
    </div>
  )
}
