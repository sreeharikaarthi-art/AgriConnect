import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'

export default function CreateListing() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.target)
    try {
      await api.post('/products', {
        name: fd.get('name'), category: fd.get('category'), description: fd.get('description'),
        unit: fd.get('unit'), quantity: Number(fd.get('quantity')), askingPrice: Number(fd.get('askingPrice')),
        mspPrice: Number(fd.get('mspPrice') || 0),
        location: { state: fd.get('state'), district: fd.get('district') },
      })
      toast.success('Listed successfully!')
      navigate('/marketplace')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="page" style={{ maxWidth: '600px' }}>
      <div className="section-header"><h1>🌾 List Produce</h1></div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Name *</label><input name="name" className="form-input" required /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group"><label>Category *</label>
              <select name="category" className="form-select" required>
                <option value="vegetables">Vegetables</option><option value="fruits">Fruits</option>
                <option value="grains">Grains</option><option value="pulses">Pulses</option>
                <option value="spices">Spices</option><option value="other">Other</option>
              </select>
            </div>
            <div className="form-group"><label>Unit *</label>
              <select name="unit" className="form-select" required>
                <option value="kg">kg</option><option value="quintal">Quintal</option>
                <option value="ton">Ton</option><option value="dozen">Dozen</option>
              </select>
            </div>
          </div>
          <div className="form-group"><label>Description</label><textarea name="description" className="form-textarea" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div className="form-group"><label>Quantity *</label><input name="quantity" type="number" className="form-input" min="1" required /></div>
            <div className="form-group"><label>Price (₹) *</label><input name="askingPrice" type="number" className="form-input" min="1" required /></div>
            <div className="form-group"><label>MSP (₹)</label><input name="mspPrice" type="number" className="form-input" min="0" /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group"><label>State</label><input name="state" className="form-input" /></div>
            <div className="form-group"><label>District</label><input name="district" className="form-input" /></div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Publishing...' : 'Publish Listing'}
          </button>
        </form>
      </div>
    </div>
  )
}
