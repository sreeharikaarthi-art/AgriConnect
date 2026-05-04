const categoryEmojis = { vegetables: '🥬', fruits: '🍎', grains: '🌾', pulses: '🫘', spices: '🌶️', dairy: '🥛', other: '📦' }

export function ProductCard({ product, onClick }) {
  const emoji = categoryEmojis[product.category] || '📦'
  return (
    <div className="product-card" onClick={onClick}>
      <div className="product-card-image">{emoji}</div>
      <div className="product-card-body">
        <h3>{product.name}</h3>
        <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '6px' }}>
          📍 {product.location?.district}, {product.location?.state}
        </div>
        <div className="product-card-meta">
          <div>
            <div className="price">₹{product.askingPrice}</div>
            <div className="unit">per {product.unit}</div>
          </div>
          <span className={`badge badge-${product.status}`}>{product.status}</span>
        </div>
      </div>
    </div>
  )
}

export function BidModal({ product, onClose, onSubmit }) {
  const handleSubmit = (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    onSubmit({
      productId: product._id,
      amount: Number(fd.get('amount')),
      quantity: Number(fd.get('quantity')),
      message: fd.get('message'),
    })
  }
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Place Bid — {product.name}</h2>
        <p style={{ color: '#888', marginBottom: '16px', fontSize: '0.9rem' }}>
          Asking: ₹{product.askingPrice}/{product.unit} • Available: {product.quantity} {product.unit}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Your Price (₹ per {product.unit})</label>
            <input name="amount" type="number" className="form-input" required min="1" defaultValue={product.askingPrice} />
          </div>
          <div className="form-group">
            <label>Quantity ({product.unit})</label>
            <input name="quantity" type="number" className="form-input" required min="0.1" max={product.quantity} step="0.1" defaultValue={Math.min(10, product.quantity)} />
          </div>
          <div className="form-group">
            <label>Message (optional)</label>
            <textarea name="message" className="form-textarea" placeholder="Any notes..." />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Submit Bid</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function SupplyChainTracker({ events = [], currentStatus }) {
  const steps = ['pending', 'confirmed', 'shipped', 'delivered']
  const currentIdx = steps.indexOf(currentStatus)
  return (
    <div className="supply-tracker">
      {steps.map((step, i) => {
        const event = events.find(e => e.status.toLowerCase() === step || (step === 'pending' && e.status === 'Order Placed'))
        let cls = 'supply-step'
        if (i < currentIdx) cls += ' completed'
        else if (i === currentIdx) cls += ' active completed'
        return (
          <div key={step} className={cls}>
            <div className="step-dot">{i < currentIdx ? '✓' : i + 1}</div>
            <div className="step-label" style={{ textTransform: 'capitalize', fontWeight: 500 }}>{step}</div>
          </div>
        )
      })}
    </div>
  )
}
