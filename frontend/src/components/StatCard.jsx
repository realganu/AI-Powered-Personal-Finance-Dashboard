import { formatCurrency } from '../utils/formatters'

function StatCard({ title, value, subtitle, trend, icon }) {
  return (
    <div className="card stat-card">
      <div className="stat-meta">
        {icon ? <div className="stat-icon">{icon}</div> : null}
        <div>
          <p className="muted">{title}</p>
          <h3>{formatCurrency(value)}</h3>
          {subtitle ? <p className="subtle">{subtitle}</p> : null}
        </div>
      </div>
      {trend ? (
        <span className={`trend-badge ${trend.tone || 'neutral'}`}>{trend.label}</span>
      ) : null}
    </div>
  )
}

export default StatCard
