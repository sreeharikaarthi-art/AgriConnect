import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { ProductCard } from '../components/SharedComponents'

export default function Marketplace() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', category: '', state: '' })
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    const params = { page, limit: 12 }
    if (filters.search) params.search = filters.search
    if (filters.category) params.category = filters.category
    if (filters.state) params.state = filters.state

    api.get('/products', { params })
      .then(res => { setProducts(res.data.products); setTotalPages(res.data.pages) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [page, filters])

  return (
    <div className="page">
      <div className="section-header">
        <h1>🛒 Marketplace</h1>
        <span style={{ color: 'var(--text-muted)' }}>Fresh produce directly from farmers</span>
      </div>

      <div className="filters-bar">
        <input className="form-input" placeholder="🔍 Search produce..." value={filters.search}
          onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1) }} />
        <select className="form-select" value={filters.category}
          onChange={e => { setFilters(f => ({ ...f, category: e.target.value })); setPage(1) }}>
          <option value="">All Categories</option>
          <option value="vegetables">🥬 Vegetables</option>
          <option value="fruits">🍎 Fruits</option>
          <option value="grains">🌾 Grains</option>
          <option value="pulses">🫘 Pulses</option>
          <option value="spices">🌶️ Spices</option>
          <option value="dairy">🥛 Dairy</option>
          <option value="other">📦 Other</option>
        </select>
        <select className="form-select" value={filters.state}
          onChange={e => { setFilters(f => ({ ...f, state: e.target.value })); setPage(1) }}>
          <option value="">All States</option>
          {['Maharashtra', 'Punjab', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Gujarat', 'Delhi'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="page-loading"><div className="spinner" /></div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🌾</div>
          <p>No produce found. Try adjusting your filters.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-3">
            {products.map(p => (
              <ProductCard key={p._id} product={p} onClick={() => navigate(`/marketplace/${p._id}`)} />
            ))}
          </div>
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '32px' }}>
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} className={`btn ${page === i + 1 ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => setPage(i + 1)}>{i + 1}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
