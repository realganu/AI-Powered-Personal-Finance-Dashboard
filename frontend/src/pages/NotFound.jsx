import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="auth-shell">
      <div className="card auth-card">
        <h2>Page not found</h2>
        <p className="muted">The page you requested does not exist.</p>
        <Link className="btn primary" to="/">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}

export default NotFound
