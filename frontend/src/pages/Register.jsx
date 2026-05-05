import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
  const { register, error, loading } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const navigate = useNavigate()

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    
    // Validate inputs
    if (!form.name.trim()) {
      alert('Please enter your full name.')
      return
    }
    if (!form.email.trim()) {
      alert('Please enter a valid email.')
      return
    }
    if (form.password.length < 6) {
      alert('Password must be at least 6 characters.')
      return
    }
    
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      navigate('/')
    } catch (err) {
      // error handled by context
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <div className="brand">
          <span className="brand-mark">AI</span>
          <div>
            <h1>FinSight</h1>
            <p>Smart finance dashboard</p>
          </div>
        </div>
        <h2>Create account</h2>
        <p className="muted">Start tracking your finances in minutes.</p>
        <div className="auth-highlights">
          <span>Unified dashboards</span>
          <span>Budget tracking</span>
          <span>AI insights</span>
        </div>
      </div>
      <div className="card auth-card">
        <div className="card-header">
          <div>
            <h2>Get started</h2>
            <p className="muted">Create your account and start tracking today.</p>
          </div>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-row">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-row">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          {error ? <p className="error">{error}</p> : null}
          <button type="submit" className="btn primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>
        <p className="muted">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
