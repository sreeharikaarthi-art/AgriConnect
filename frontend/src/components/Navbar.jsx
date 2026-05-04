import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const isActive = (path) => location.pathname === path ? 'active' : ''

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">🌾 AgriConnect</Link>
      <button className="navbar-menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? '✕' : '☰'}</button>
      <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        <Link to="/marketplace" className={isActive('/marketplace')}>Marketplace</Link>
        <Link to="/prices" className={isActive('/prices')}>Prices</Link>
        {user && (
          <>
            <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
            <Link to="/orders" className={isActive('/orders')}>Orders</Link>
            {user.role === 'farmer' && <Link to="/create-listing" className={isActive('/create-listing')}>+ List</Link>}
          </>
        )}
        {user ? (
          <div className="navbar-user">
            <span style={{ fontSize: '0.8rem' }}>{user.name}</span>
            <span className="role-badge">{user.role}</span>
            <button onClick={() => { logout(); setMenuOpen(false) }} style={{ color: '#ffcdd2', padding: '2px 6px' }}>Logout</button>
          </div>
        ) : (
          <Link to="/auth" className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>Login</Link>
        )}
      </div>
    </nav>
  )
}
