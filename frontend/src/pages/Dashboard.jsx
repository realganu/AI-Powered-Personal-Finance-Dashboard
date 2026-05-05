import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import ChartCard from '../components/ChartCard'
import CategoryPieChart from '../components/CategoryPieChart'
import SpendingLineChart from '../components/SpendingLineChart'
import MonthlyBarChart from '../components/MonthlyBarChart'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import { useData } from '../context/DataContext'
import { formatCurrency, formatShortDate } from '../utils/formatters'
import {
  getAverageDailyExpense,
  getCategoryBreakdown,
  getMonthOverMonth,
  getMonthlyComparison,
  getRecentTransactions,
  getSavingsRate,
  getTotals,
  getWeeklySpending,
} from '../utils/analytics'

function Dashboard() {
  const { transactions, insights, refreshInsights, loading, error } = useData()
  const totals = getTotals(transactions)
  const categoryData = getCategoryBreakdown(transactions)
  const weeklyData = getWeeklySpending(transactions)
  const monthlyData = getMonthlyComparison(transactions)
  const incomeChange = getMonthOverMonth(transactions, 'income')
  const expenseChange = getMonthOverMonth(transactions, 'expense')
  const savingsRate = getSavingsRate(transactions)
  const avgDailyExpense = getAverageDailyExpense(transactions)
  const recentTransactions = getRecentTransactions(transactions, 5)
  const savingsTarget = 0.2
  const savingsProgress = savingsRate ? Math.min(savingsRate / savingsTarget, 1) : 0

  useEffect(() => {
    refreshInsights()
  }, [transactions.length, refreshInsights])

  const buildTrend = (change, positiveWhenUp) => {
    if (change === null) {
      return { label: 'New this month', tone: 'neutral' }
    }
    const tone = positiveWhenUp ? (change >= 0 ? 'positive' : 'negative') : change >= 0 ? 'negative' : 'positive'
    return {
      label: `${change >= 0 ? '+' : '-'}${Math.abs(change).toFixed(0)}% vs last month`,
      tone,
    }
  }

  return (
    <div className="stack fade-in">
      <PageHeader
        title="Dashboard"
        description="Your portfolio snapshot across income and spending."
        actions={
          <>
            <Link className="btn ghost" to="/transactions">
              View Transactions
            </Link>
            <Link className="btn primary" to="/add">
              Add Transaction
            </Link>
          </>
        }
      />

      {error ? <p className="error">{error}</p> : null}

      <div className="grid summary-grid">
        <StatCard
          title="Total Balance"
          value={totals.balance}
          subtitle="Net after expenses"
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
        <StatCard
          title="Income"
          value={totals.income}
          subtitle="Monthly inflow"
          trend={buildTrend(incomeChange.change, true)}
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M7 10l5-5 5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
        <StatCard
          title="Expenses"
          value={totals.expenses}
          subtitle="Monthly outflow"
          trend={buildTrend(expenseChange.change, false)}
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V5M7 14l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
        <StatCard
          title="Avg. Daily Spend"
          value={avgDailyExpense}
          subtitle="Rolling 30 days"
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          }
        />
      </div>

      <div className="grid charts-grid">
        <ChartCard title="Category Breakdown" subtitle="Expense mix">
          <CategoryPieChart data={categoryData} />
        </ChartCard>
        <ChartCard title="Weekly Spending" subtitle="Last 7 days">
          <SpendingLineChart data={weeklyData} />
        </ChartCard>
        <ChartCard title="Monthly Comparison" subtitle="Last 6 months">
          <MonthlyBarChart data={monthlyData} />
        </ChartCard>
      </div>

      <div className="grid split-grid">
        <div className="card insights-card">
          <div className="card-header">
            <div>
              <h4>AI Insights</h4>
              <p className="muted">Generated recommendations based on your latest activity.</p>
            </div>
            <button type="button" className="btn ghost" onClick={refreshInsights}>
              Refresh
            </button>
          </div>
          {loading && !insights ? (
            <p className="muted">Loading insights...</p>
          ) : (
            <>
              <h3>{insights?.title || 'Smart summary'}</h3>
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
              <div className="insight-footer">
                <span>Current balance</span>
                <strong>{formatCurrency(totals.balance)}</strong>
              </div>
            </>
          )}
        </div>

        <div className="card goal-card">
          <div className="card-header">
            <div>
              <h4>Savings goal</h4>
              <p className="muted">Targeting 20% monthly savings.</p>
            </div>
          </div>
          <div className="goal-metrics">
            <div>
              <h3>{savingsRate ? `${Math.round(savingsRate * 100)}%` : '—'}</h3>
              <p className="muted">Current savings rate</p>
            </div>
            <div>
              <h3>{formatCurrency(totals.income - totals.expenses)}</h3>
              <p className="muted">Net this month</p>
            </div>
          </div>
          <div className="progress">
            <div className="progress-bar" style={{ width: `${savingsProgress * 100}%` }}></div>
          </div>
          <p className="subtle">
            {savingsRate
              ? savingsRate >= savingsTarget
                ? 'Great job! You are above target.'
                : 'Keep going—small adjustments can boost savings.'
              : 'Add income and expense entries to track progress.'}
          </p>
        </div>
      </div>

      <div className="card recent-card">
        <div className="card-header">
          <div>
            <h4>Recent transactions</h4>
            <p className="muted">Latest activity across your accounts.</p>
          </div>
          <Link className="btn ghost" to="/transactions">
            View all
          </Link>
        </div>
        {recentTransactions.length ? (
          <div className="recent-list">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="recent-item">
                <div>
                  <p className="recent-title">{tx.description || tx.category}</p>
                  <p className="subtle">
                    {tx.category} • {formatShortDate(tx.date)}
                  </p>
                </div>
                <div className="recent-meta">
                  <span className={`pill ${tx.type}`}>{tx.type}</span>
                  <strong>{formatCurrency(tx.amount)}</strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No transactions yet"
            description="Add your first income or expense to see recent activity here."
            action={
              <Link className="btn primary" to="/add">
                Add transaction
              </Link>
            }
          />
        )}
      </div>
    </div>
  )
}

export default Dashboard
