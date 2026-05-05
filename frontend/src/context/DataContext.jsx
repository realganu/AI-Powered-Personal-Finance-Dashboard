import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiFetch } from '../utils/api'
import categories from '../utils/categories'
import { useAuth } from './AuthContext'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const { token } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadTransactions = useCallback(async () => {
    if (!token) {
      setTransactions([])
      return
    }

    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/transactions', { token })
      setTransactions(
        data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadTransactions()
  }, [loadTransactions])

  const addTransaction = useCallback(
    async (payload) => {
      if (!token) return null
      setError('')
      try {
        const transaction = await apiFetch('/api/transactions', {
          method: 'POST',
          body: payload,
          token,
        })
        setTransactions((prev) => [transaction, ...prev])
        return transaction
      } catch (err) {
        setError(err.message)
        throw err
      }
    },
    [token],
  )

  const updateTransaction = useCallback(
    async (id, payload) => {
      if (!token) return null
      setError('')
      try {
        const updated = await apiFetch(`/api/transactions/${id}`, {
          method: 'PUT',
          body: payload,
          token,
        })
        setTransactions((prev) => prev.map((tx) => (tx.id === id ? updated : tx)))
        return updated
      } catch (err) {
        setError(err.message)
        throw err
      }
    },
    [token],
  )

  const deleteTransaction = useCallback(
    async (id) => {
      if (!token) return null
      setError('')
      try {
        await apiFetch(`/api/transactions/${id}`, {
          method: 'DELETE',
          token,
        })
        setTransactions((prev) => prev.filter((tx) => tx.id !== id))
        return true
      } catch (err) {
        setError(err.message)
        throw err
      }
    },
    [token],
  )

  const refreshInsights = useCallback(async () => {
    if (!token) return null
    setError('')
    try {
      const data = await apiFetch('/api/insights', { token })
      setInsights(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [token])

  const value = useMemo(
    () => ({
      transactions,
      insights,
      loading,
      error,
      categories,
      loadTransactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      refreshInsights,
    }),
    [transactions, insights, loading, error, categories, loadTransactions, addTransaction, updateTransaction, deleteTransaction, refreshInsights],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within DataProvider')
  }
  return context
}
