import { useState, useEffect } from 'react'
import api from '../api/axios'

export default function PriceDiscovery() {
  const [prices, setPrices] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    api.get('/prices', { params: { limit: 50 } })
      .then(res => setPrices(res.data.prices))
      .finally(() => setLoading(false))
  }, [])

  const filtered = prices.filter(p =>
    !filter || p.commodity.toLowerCase().includes(filter.toLowerCase())
  )

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  return (
    <div className="page">
      <div className="section-header"><h1>📈 Market Prices</h1></div>
      <div className="filters-bar">
        <input className="form-input" placeholder="Search commodity..." value={filter} onChange={e => setFilter(e.target.value)} />
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr><th>Commodity</th><th>Market</th><th>State</th><th>Min (₹)</th><th>Max (₹)</th><th>Modal (₹)</th><th>Date</th></tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p._id}>
                <td style={{ fontWeight: 600 }}>{p.commodity}</td>
                <td>{p.market}</td>
                <td>{p.state}</td>
                <td>₹{p.minPrice}</td>
                <td>₹{p.maxPrice}</td>
                <td style={{ fontWeight: 600, color: '#2e7d32' }}>₹{p.modalPrice}</td>
                <td style={{ color: '#888', fontSize: '0.8rem' }}>{new Date(p.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="empty-state"><p>No prices found</p></div>}
      </div>
    </div>
  )
}
