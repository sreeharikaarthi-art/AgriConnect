import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { BidModal } from '../components/SharedComponents'
import toast from 'react-hot-toast'

const emojis = { vegetables: '🥬', fruits: '🍎', grains: '🌾', pulses: '🫘', spices: '🌶️', dairy: '🥛', other: '📦' }

export default function ProductDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [bids, setBids] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBid, setShowBid] = useState(false)

  useEffect(() => {
    api.get(`/products/${id}`).then(res => setProduct(res.data.product)).catch(() => toast.error('Not found')).finally(() => setLoading(false))
    if (user) api.get(`/orders/bids/product/${id}`).then(res => setBids(res.data.bids)).catch(() => {})
  }, [id, user])

  const handleBid = async (data) => {
    try {
      await api.post('/orders/bids', data)
      toast.success('Bid placed!')
      setShowBid(false)
      const b = await api.get(`/orders/bids/product/${id}`)
      setBids(b.data.bids)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const handleBidRespond = async (bidId, status) => {
    try {
      await api.put(`/orders/bids/${bidId}/respond`, { status })
      toast.success(`Bid ${status}!`)
      const b = await api.get(`/orders/bids/product/${id}`)
      setBids(b.data.bids)
    } catch { toast.error('Failed') }
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>
  if (!product) return <div className="page"><div className="empty-state"><p>Product not found</p></div></div>

  const isFarmer = user && user._id === product.farmerId?._id

  return (
    <div className="page" style={{ maxWidth: '700px' }}>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '16px' }}>← Back</button>
      <div className="card">
        <div style={{ textAlign: 'center', fontSize: '4rem', padding: '20px', background: '#e8f5e9', borderRadius: '8px', marginBottom: '16px' }}>
          {emojis[product.category] || '📦'}
        </div>
        <span className={`badge badge-${product.status}`}>{product.status}</span>
        <h1 style={{ fontSize: '1.4rem', margin: '8px 0' }}>{product.name}</h1>
        <p style={{ color: '#888', fontSize: '0.9rem' }}>📍 {product.location?.district}, {product.location?.state}</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '16px 0', padding: '16px', background: '#f9f9f9', borderRadius: '8px' }}>
          <div><span style={{ color: '#888', fontSize: '0.8rem' }}>Price</span><div style={{ fontWeight: 700, color: '#2e7d32', fontSize: '1.2rem' }}>₹{product.askingPrice}/{product.unit}</div></div>
          <div><span style={{ color: '#888', fontSize: '0.8rem' }}>Quantity</span><div style={{ fontWeight: 600 }}>{product.quantity} {product.unit}</div></div>
          <div><span style={{ color: '#888', fontSize: '0.8rem' }}>Category</span><div style={{ textTransform: 'capitalize' }}>{product.category}</div></div>
          {product.mspPrice > 0 && <div><span style={{ color: '#888', fontSize: '0.8rem' }}>MSP</span><div>₹{product.mspPrice}/{product.unit}</div></div>}
        </div>

        {product.description && <p style={{ color: '#666', marginBottom: '12px' }}>{product.description}</p>}
        {product.farmerId && <p style={{ fontSize: '0.85rem', color: '#888' }}>Seller: <strong>{product.farmerId.name}</strong> • {product.farmerId.phone}</p>}

        {user && user.role === 'buyer' && product.status === 'available' && (
          <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setShowBid(true)}>Place Bid</button>
        )}
        {!user && <p style={{ marginTop: '12px', fontSize: '0.85rem', color: '#888' }}><a href="/auth">Login</a> to place a bid</p>}
      </div>

      {bids.length > 0 && (
        <div className="card" style={{ marginTop: '16px' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Bids ({bids.length})</h2>
          <table className="data-table">
            <thead><tr><th>Bidder</th><th>Amount</th><th>Qty</th><th>Status</th>{isFarmer && <th>Action</th>}</tr></thead>
            <tbody>
              {bids.map(b => (
                <tr key={b._id}>
                  <td>{b.bidderId?.name}</td>
                  <td style={{ fontWeight: 600, color: '#2e7d32' }}>₹{b.amount}</td>
                  <td>{b.quantity}</td>
                  <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                  {isFarmer && <td>
                    {b.status === 'pending' && <>
                      <button className="btn btn-primary btn-sm" onClick={() => handleBidRespond(b._id, 'accepted')} style={{ marginRight: '6px' }}>Accept</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleBidRespond(b._id, 'rejected')}>Reject</button>
                    </>}
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showBid && <BidModal product={product} onClose={() => setShowBid(false)} onSubmit={handleBid} />}
    </div>
  )
}
