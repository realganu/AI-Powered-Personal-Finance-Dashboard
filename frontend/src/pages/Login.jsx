import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { login, error, loading } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const navigate = useNavigate()

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    
    // Validate inputs
    if (!form.email.trim()) {
      alert('Please enter a valid email.')
      return
    }
    if (!form.password) {
      alert('Please enter your password.')
      return
    }
    
    try {
      await login({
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
        <h2>Welcome back</h2>
        <p className="muted">Access AI-powered insights and track spending in real time.</p>
        <div className="auth-highlights">
          <span>Realtime analytics</span>
          <span>Smart categorization</span>
          <span>Personalized tips</span>
        </div>
      </div>
      <div className="card auth-card">
        <div className="card-header">
          <div>
            <h2>Sign in</h2>
            <p className="muted">Log in to access your dashboard.</p>
          </div>
        </div>
        <form className="form" onSubmit={handleSubmit}>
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
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="muted">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
