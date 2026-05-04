import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Landing() {
  const { user } = useAuth()
  return (
    <>
      <section className="hero">
        <h1>🌾 Welcome to <span className="highlight">AgriConnect</span></h1>
        <p>Connecting farmers directly with local markets. Discover real-time prices, list your produce, and manage orders.</p>
        <div className="hero-actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/auth" className="btn btn-primary">Get Started</Link>
              <Link to="/marketplace" className="btn btn-secondary">Browse Market</Link>
            </>
          )}
        </div>
      </section>

      <section className="features">
        <h2>Features</h2>
        <div className="grid grid-3">
          <div className="feature-card">
            <div className="icon">📊</div>
            <h3>Real-Time Prices</h3>
            <p>Live market prices from major mandis across India.</p>
          </div>
          <div className="feature-card">
            <div className="icon">🛒</div>
            <h3>Marketplace</h3>
            <p>List produce and receive bids from buyers directly.</p>
          </div>
          <div className="feature-card">
            <div className="icon">🚛</div>
            <h3>Order Tracking</h3>
            <p>Track supply chain from farm to buyer.</p>
          </div>
        </div>
      </section>
    </>
  )
}
