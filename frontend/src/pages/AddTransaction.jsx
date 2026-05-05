import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TransactionForm from '../components/TransactionForm'
import PageHeader from '../components/PageHeader'
import { useData } from '../context/DataContext'

function AddTransaction() {
  const { addTransaction, error, categories } = useData()
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (payload) => {
    setSaving(true)
    setFormError('')
    try {
      await addTransaction(payload)
      navigate('/transactions')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="stack fade-in">
      <PageHeader
        title="Add transaction"
        description="Log income or expenses to keep analytics fresh."
        actions={
          <Link className="btn ghost" to="/transactions">
            Back to transactions
          </Link>
        }
      />
      <div className="grid form-grid">
        <div className="card form-card">
          {formError || error ? <p className="error">{formError || error}</p> : null}
          <TransactionForm
            submitLabel={saving ? 'Saving...' : 'Add Transaction'}
            isLoading={saving}
            onSubmit={handleSubmit}
          />
        </div>
        <div className="card tips-card">
          <h4>Smart logging tips</h4>
          <ul>
            <li>Be consistent with categories to improve AI insights.</li>
            <li>Capture transactions within 24 hours for the best accuracy.</li>
            <li>Add short descriptions to help future search.</li>
          </ul>
          <div className="chip-group">
            {categories.slice(0, 6).map((category) => (
              <span key={category} className="chip">
                {category}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AddTransaction
