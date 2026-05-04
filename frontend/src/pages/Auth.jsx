import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Auth() {
  const [tab, setTab] = useState('login')
  const [role, setRole] = useState('farmer')
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData(e.target)
      await login(fd.get('email'), fd.get('password'))
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData(e.target)
      await register({
        name: fd.get('name'),
        email: fd.get('email'),
        password: fd.get('password'),
        role,
        phone: fd.get('phone'),
        location: { state: fd.get('state'), district: fd.get('district') },
      })
      toast.success('Account created! Welcome to AgriConnect')
      navigate('/dashboard')
    } catch (err) {
      const errorData = err.response?.data
      if (errorData?.errors && Array.isArray(errorData.errors)) {
        const errorMessage = errorData.errors.map(e => e.msg).join(', ')
        toast.error(errorMessage)
      } else {
        toast.error(errorData?.message || 'Registration failed')
      }
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card glass-card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '4px' }}>🌾 AgriConnect</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Farm to Market Platform</p>
        </div>
        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Login</button>
          <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Register</button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="tab-content">
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" className="form-input" placeholder="you@example.com" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" className="form-input" placeholder="••••••" required />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Demo: ramesh@farmer.com / password123
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="tab-content">
            <div className="role-selector">
              <div className={`role-option ${role === 'farmer' ? 'selected' : ''}`} onClick={() => setRole('farmer')}>
                <div className="icon">👨‍🌾</div>
                <div className="label">Farmer</div>
              </div>
              <div className={`role-option ${role === 'buyer' ? 'selected' : ''}`} onClick={() => setRole('buyer')}>
                <div className="icon">🛒</div>
                <div className="label">Buyer</div>
              </div>
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" className="form-input" placeholder="Your name" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" className="form-input" placeholder="you@example.com" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" className="form-input" placeholder="Min 6 characters" required minLength={6} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input name="phone" className="form-input" placeholder="9876543210" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label>State</label>
                <input name="state" className="form-input" placeholder="Maharashtra" />
              </div>
              <div className="form-group">
                <label>District</label>
                <input name="district" className="form-input" placeholder="Nashik" />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
