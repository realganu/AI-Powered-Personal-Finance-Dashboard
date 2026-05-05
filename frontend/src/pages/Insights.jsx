import { useEffect } from 'react'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { useData } from '../context/DataContext'
import { getCategoryBreakdown, getMonthOverMonth, getSavingsRate, getTotals } from '../utils/analytics'
import { formatCurrency } from '../utils/formatters'

function Insights() {
  const { insights, refreshInsights, transactions, loading } = useData()
  const totals = getTotals(transactions)
  const breakdown = getCategoryBreakdown(transactions)
  const savingsRate = getSavingsRate(transactions)
  const expenseChange = getMonthOverMonth(transactions, 'expense')

  useEffect(() => {
    refreshInsights()
  }, [refreshInsights])

  const expenseTrend =
    expenseChange.change === null
      ? { label: 'New month', tone: 'neutral' }
      : {
          label: `${expenseChange.change >= 0 ? '+' : '-'}${Math.abs(expenseChange.change).toFixed(
            0,
          )}% vs last month`,
          tone: expenseChange.change >= 0 ? 'negative' : 'positive',
        }

  return (
    <div className="stack fade-in">
      <PageHeader
        title="AI Insights"
        description="Personalized recommendations generated from your activity."
        actions={
          <button type="button" className="btn ghost" onClick={refreshInsights}>
            Refresh insights
          </button>
        }
      />

      <div className="card insights-card">
        {loading && !insights ? (
          <p className="muted">Crunching numbers...</p>
        ) : (
          <>
            <h3>{insights?.title || 'Spending insights'}</h3>
            <div className="insight-list">
              {(insights?.highlights || []).map((item) => (
                <div key={item} className="insight-item">
                  <span>•</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>
            <div className="insight-suggestions">
              <strong>Suggestions</strong>
              <ul>
                {(insights?.suggestions || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>

      <div className="grid summary-grid">
        <StatCard
          title="Current balance"
          value={totals.balance}
          subtitle="Net across all time"
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
        <StatCard
          title="Top category"
          value={breakdown[0]?.value || 0}
          subtitle={breakdown[0]?.name || '—'}
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 18h12M8 18V8l4-3 4 3v10" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
        <StatCard
          title="Savings rate"
          value={savingsRate ? totals.income - totals.expenses : 0}
          subtitle={savingsRate ? `${Math.round(savingsRate * 100)}% of income` : 'No income yet'}
          trend={expenseTrend}
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 12h10M12 7v10" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
      </div>
    </div>
  )
}

export default Insights
