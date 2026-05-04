import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(res => setStats(res.data.stats))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  const farmerCards = [
    { icon: '🌾', label: 'Total Listings', value: stats?.totalListings || 0 },
    { icon: '✅', label: 'Active Listings', value: stats?.activeListings || 0 },
    { icon: '💰', label: 'Revenue', value: `₹${(stats?.totalRevenue || 0).toLocaleString()}` },
    { icon: '📦', label: 'Total Orders', value: stats?.totalOrders || 0 },
  ]
  const buyerCards = [
    { icon: '📦', label: 'Total Orders', value: stats?.totalOrders || 0 },
    { icon: '💸', label: 'Total Spent', value: `₹${(stats?.totalSpent || 0).toLocaleString()}` },
    { icon: '🔔', label: 'Active Bids', value: stats?.activeBids || 0 },
    { icon: '⏳', label: 'Pending', value: stats?.pendingOrders || 0 },
  ]

  return (
    <div className="page">
      <div className="section-header">
        <h1>Welcome, {user.name}</h1>
        {user.role === 'farmer' && <Link to="/create-listing" className="btn btn-primary">+ New Listing</Link>}
      </div>
      <div className="grid grid-4" style={{ marginBottom: '24px' }}>
        {(user.role === 'farmer' ? farmerCards : buyerCards).map((c, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <Link to="/marketplace" className="btn btn-secondary">Browse Marketplace</Link>
        <Link to="/orders" className="btn btn-secondary">View Orders</Link>
        <Link to="/prices" className="btn btn-secondary">Market Prices</Link>
      </div>
    </div>
  )
}
