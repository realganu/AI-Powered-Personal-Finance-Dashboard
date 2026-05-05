import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import TransactionForm from '../components/TransactionForm'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { useData } from '../context/DataContext'
import { formatCurrency, formatDate } from '../utils/formatters'
import { getTotals } from '../utils/analytics'

const emptyFilters = {
  search: '',
  type: 'all',
  category: 'all',
  start: '',
  end: '',
}

function Transactions() {
  const { transactions, categories, deleteTransaction, updateTransaction, loading, error } = useData()
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState('date_desc')
  const [activeRange, setActiveRange] = useState('all')
  const [editing, setEditing] = useState(null)
  const [actionError, setActionError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const filteredTransactions = useMemo(() => {
    const filtered = transactions.filter((tx) => {
      if (filters.type !== 'all' && tx.type !== filters.type) return false
      if (filters.category !== 'all' && tx.category !== filters.category) return false
      if (filters.search) {
        const term = filters.search.toLowerCase()
        if (
          !tx.description.toLowerCase().includes(term) &&
          !tx.category.toLowerCase().includes(term)
        ) {
          return false
        }
      }
      if (filters.start && new Date(tx.date) < new Date(filters.start)) return false
      if (filters.end && new Date(tx.date) > new Date(filters.end)) return false
      return true
    })
    const sorted = [...filtered].sort((a, b) => {
      if (sort === 'amount_desc') return b.amount - a.amount
      if (sort === 'amount_asc') return a.amount - b.amount
      if (sort === 'date_asc') return new Date(a.date) - new Date(b.date)
      return new Date(b.date) - new Date(a.date)
    })
    return sorted
  }, [transactions, filters, sort])

  const totals = getTotals(filteredTransactions)

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const applyRange = (range) => {
    setActiveRange(range)
    const end = new Date()
    const start = new Date()

    if (range === 'week') {
      start.setDate(end.getDate() - 6)
    } else if (range === 'month') {
      start.setDate(1)
    } else if (range === '30days') {
      start.setDate(end.getDate() - 29)
    } else {
      setFilters((prev) => ({ ...prev, start: '', end: '' }))
      return
    }

    setFilters((prev) => ({
      ...prev,
      start: start.toISOString().slice(0, 10),
      end: end.toISOString().slice(0, 10),
    }))
  }

  const exportCSV = () => {
    if (!filteredTransactions.length) return
    const header = ['Date', 'Type', 'Category', 'Description', 'Amount']
    const rows = filteredTransactions.map((tx) => [
      tx.date,
      tx.type,
      tx.category,
      tx.description,
      tx.amount,
    ])
    const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
    const csvContent = [header, ...rows]
      .map((row) => row.map(escapeCell).join(','))
      .join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'transactions.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleUpdate = async (payload) => {
    setActionError('')
    setIsSaving(true)
    try {
      await updateTransaction(editing.id, payload)
      setEditing(null)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="stack fade-in">
      <PageHeader
        title="Transactions"
        description={`Showing ${filteredTransactions.length} transactions`}
        actions={
          <>
            <button type="button" className="btn ghost" onClick={exportCSV}>
              Export CSV
            </button>
            <Link className="btn primary" to="/add">
              Add Transaction
            </Link>
          </>
        }
      />

      <div className="grid summary-grid compact">
        <StatCard
          title="Income"
          value={totals.income}
          subtitle="Filtered total"
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M7 10l5-5 5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
        <StatCard
          title="Expenses"
          value={totals.expenses}
          subtitle="Filtered total"
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V5M7 14l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
      </div>

      <div className="card filter-card">
        <div className="filters">
          <div className="input-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
            <input
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by merchant or category"
            />
          </div>
          <select name="type" value={filters.type} onChange={handleFilterChange}>
            <option value="all">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <select name="category" value={filters.category} onChange={handleFilterChange}>
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select name="sort" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="amount_desc">Highest amount</option>
            <option value="amount_asc">Lowest amount</option>
          </select>
          <input name="start" type="date" value={filters.start} onChange={handleFilterChange} />
          <input name="end" type="date" value={filters.end} onChange={handleFilterChange} />
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setFilters(emptyFilters)
              setActiveRange('all')
            }}
          >
            Reset
          </button>
        </div>
        <div className="quick-filters">
          <button
            type="button"
            className={`filter-pill ${activeRange === 'week' ? 'active' : ''}`}
            onClick={() => applyRange('week')}
          >
            This week
          </button>
          <button
            type="button"
            className={`filter-pill ${activeRange === 'month' ? 'active' : ''}`}
            onClick={() => applyRange('month')}
          >
            This month
          </button>
          <button
            type="button"
            className={`filter-pill ${activeRange === '30days' ? 'active' : ''}`}
            onClick={() => applyRange('30days')}
          >
            Last 30 days
          </button>
          <button
            type="button"
            className={`filter-pill ${activeRange === 'all' ? 'active' : ''}`}
            onClick={() => applyRange('all')}
          >
            All time
          </button>
        </div>
      </div>

      <div className="card table-card">
        {loading ? (
          <p className="muted">Loading transactions...</p>
        ) : filteredTransactions.length ? (
          <div className="table">
            <div className="table-row table-head">
              <span>Date</span>
              <span>Description</span>
              <span>Category</span>
              <span>Type</span>
              <span className="align-right">Amount</span>
              <span></span>
            </div>
            {filteredTransactions.map((tx) => (
              <div key={tx.id} className="table-row">
                <span>{formatDate(tx.date)}</span>
                <span>{tx.description || '—'}</span>
                <span>{tx.category}</span>
                <span className={`pill ${tx.type}`}>{tx.type}</span>
                <span className="align-right">{formatCurrency(tx.amount)}</span>
                <div className="row-actions">
                  <button type="button" className="btn ghost" onClick={() => setEditing(tx)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn ghost danger"
                    onClick={async () => {
                      setActionError('')
                      try {
                        await deleteTransaction(tx.id)
                      } catch (err) {
                        setActionError(err.message)
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No transactions match your filters"
            description="Adjust the filters or add a new transaction to get started."
            action={
              <Link className="btn primary" to="/add">
                Add transaction
              </Link>
            }
          />
        )}
      </div>

      {actionError || error ? <p className="error">{actionError || error}</p> : null}

      {editing ? (
        <div className="modal">
          <div className="modal-card">
            <div className="card-header">
              <div>
                <h3>Edit Transaction</h3>
                <p className="muted">Update details and keep your insights accurate.</p>
              </div>
            </div>
            <TransactionForm
              initialValues={editing}
              submitLabel={isSaving ? 'Saving...' : 'Save Changes'}
              isLoading={isSaving}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Transactions
