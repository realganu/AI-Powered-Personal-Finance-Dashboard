import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiFetch } from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('pf_token') || '')
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('pf_user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (token) {
      localStorage.setItem('pf_token', token)
    } else {
      localStorage.removeItem('pf_token')
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem('pf_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('pf_user')
    }
  }, [user])

  const login = async ({ email, password }) => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      setToken(data.token)
      setUser(data.user)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const register = async ({ name, email, password }) => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
      })
      setToken(data.token)
      setUser(data.user)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setToken('')
    setUser(null)
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      error,
      login,
      register,
      logout,
      isAuthenticated: Boolean(token),
    }),
    [token, user, loading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
