import { useState } from 'react'
import categories from '../utils/categories'

const defaultValues = {
  type: 'expense',
  amount: '',
  category: categories[0],
  date: new Date().toISOString().slice(0, 10),
  description: '',
}

function TransactionForm({ initialValues = {}, onSubmit, onCancel, submitLabel, isLoading = false }) {
  const [values, setValues] = useState({ ...defaultValues, ...initialValues })
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    
    const amount = Number(values.amount)
    if (!values.amount || Number.isNaN(amount) || amount <= 0) {
      setError('Enter a valid amount (must be greater than 0).')
      return
    }
    
    if (!values.date) {
      setError('Select a date.')
      return
    }
    
    // Validate date is not in the future (by day, not time)
    const selectedDate = new Date(values.date)
    selectedDate.setHours(0, 0, 0, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (selectedDate > today) {
      setError('Date cannot be in the future.')
      return
    }
    
    if (!values.category || !values.category.trim()) {
      setError('Select a category.')
      return
    }
    
    if (!values.type || !['income', 'expense'].includes(values.type)) {
      setError('Select a valid transaction type.')
      return
    }
    
    await onSubmit({
      ...values,
      amount,
      description: (values.description || '').trim().slice(0, 500),
    })
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label htmlFor="type">Type</label>
        <select id="type" name="type" value={values.type} onChange={handleChange}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="amount">Amount</label>
        <div className="input-group">
          <span className="input-prefix">$</span>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            value={values.amount}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>
      </div>
      <div className="form-row">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={values.category} onChange={handleChange}>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="date">Date</label>
        <input
          id="date"
          name="date"
          type="date"
          value={values.date}
          onChange={handleChange}
        />
      </div>
      <div className="form-row">
        <label htmlFor="description">Description</label>
        <input
          id="description"
          name="description"
          value={values.description}
          onChange={handleChange}
          placeholder="Add notes or merchant name"
        />
        <p className="subtle">Optional but helpful for smart insights.</p>
      </div>
      {error ? <p className="error">{error}</p> : null}
      <div className="form-actions">
        {onCancel ? (
          <button type="button" className="btn ghost" onClick={onCancel} disabled={isLoading}>
            Cancel
          </button>
        ) : null}
        <button type="submit" className="btn primary" disabled={isLoading}>
          {submitLabel || 'Save Transaction'}
        </button>
      </div>
    </form>
  )
}

export default TransactionForm
