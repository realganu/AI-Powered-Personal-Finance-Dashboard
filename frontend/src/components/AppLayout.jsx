import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

function AppLayout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()

  const closeNav = () => setNavOpen(false)

  const pageTitles = {
    '/': 'Dashboard',
    '/transactions': 'Transactions',
    '/add': 'Add transaction',
    '/insights': 'AI insights',
  }
  const pageTitle = pageTitles[location.pathname] || 'Dashboard'

  return (
    <div className="app-shell">
      {navOpen ? <div className="sidebar-backdrop" onClick={() => setNavOpen(false)} /> : null}
      <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">AI</span>
          <div>
            <h1>FinSight</h1>
            <p>Smart finance dashboard</p>
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/" end onClick={closeNav}>
            Dashboard
          </NavLink>
          <NavLink to="/transactions" onClick={closeNav}>Transactions</NavLink>
          <NavLink to="/add" onClick={closeNav}>Add Transaction</NavLink>
          <NavLink to="/insights" onClick={closeNav}>Insights</NavLink>
        </nav>
        <div className="sidebar-footer">
          <button type="button" className="btn ghost" onClick={toggleTheme}>
            {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
          </button>
          <button type="button" className="btn ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div>
            <button
              type="button"
              className="btn icon nav-toggle"
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            </button>
            <div>
              <p className="topbar-title">{pageTitle}</p>
              <p className="muted">Welcome back, {user?.name || 'Analyst'}</p>
            </div>
          </div>
          <div className="topbar-actions">
            <Link className="btn primary" to="/add">
              Add transaction
            </Link>
            <button type="button" className="btn icon" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'light' ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 4V2m0 20v-2m8-8h2M2 12H4m13.66 6.34 1.42 1.42M4.92 4.92l1.42 1.42m12.02-1.42-1.42 1.42M4.92 19.08l1.42-1.42"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                  />
                  <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>
              )}
            </button>
            <div className="user-pill">
              <span>{user?.name?.charAt(0) || 'A'}</span>
              <div>
                <strong>{user?.name || 'Analyst'}</strong>
                <small>{user?.email || 'finance@demo.app'}</small>
              </div>
            </div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
