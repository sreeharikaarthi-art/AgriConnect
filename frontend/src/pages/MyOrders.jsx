import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { SupplyChainTracker } from '../components/SharedComponents'
import toast from 'react-hot-toast'

export default function MyOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    api.get('/orders').then(res => setOrders(res.data.orders)).catch(() => toast.error('Failed')).finally(() => setLoading(false))
  }, [])

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status, description: `${status} by ${user.role}` })
      toast.success(`Order ${status}`)
      const res = await api.get('/orders')
      setOrders(res.data.orders)
    } catch { toast.error('Failed') }
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  return (
    <div className="page">
      <div className="section-header"><h1>📦 My Orders</h1></div>
      {orders.length === 0 ? (
        <div className="empty-state"><div className="icon">📦</div><p>No orders yet</p></div>
      ) : (
        orders.map(order => (
          <div key={order._id} className="card" style={{ cursor: 'pointer' }} onClick={() => setExpandedId(expandedId === order._id ? null : order._id)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ fontSize: '1rem' }}>{order.productId?.name || 'Product'}</h3>
                <p style={{ fontSize: '0.8rem', color: '#888' }}>
                  {user.role === 'buyer' ? `Seller: ${order.farmerId?.name}` : `Buyer: ${order.buyerId?.name}`}
                  {' • '}{new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: '#2e7d32' }}>₹{order.totalAmount?.toLocaleString()}</div>
                <span className={`badge badge-${order.status}`}>{order.status}</span>
              </div>
            </div>
            {expandedId === order._id && (
              <div style={{ marginTop: '16px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
                <SupplyChainTracker events={order.supplyChainEvents} currentStatus={order.status} />
                {user.role === 'farmer' && order.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button className="btn btn-primary btn-sm" onClick={e => { e.stopPropagation(); updateStatus(order._id, 'confirmed') }}>Confirm</button>
                    <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); updateStatus(order._id, 'cancelled') }}>Cancel</button>
                  </div>
                )}
                {user.role === 'farmer' && order.status === 'confirmed' && (
                  <button className="btn btn-primary btn-sm" style={{ marginTop: '12px' }} onClick={e => { e.stopPropagation(); updateStatus(order._id, 'shipped') }}>Mark Shipped</button>
                )}
                {user.role === 'buyer' && order.status === 'shipped' && (
                  <button className="btn btn-primary btn-sm" style={{ marginTop: '12px' }} onClick={e => { e.stopPropagation(); updateStatus(order._id, 'delivered') }}>Confirm Delivery</button>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}
