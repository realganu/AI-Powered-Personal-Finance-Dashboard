function ChartCard({ title, subtitle, action, children }) {
  return (
    <div className="card chart-card">
      <div className="card-header">
        <div>
          <h4>{title}</h4>
          {subtitle ? <p className="muted">{subtitle}</p> : null}
        </div>
        {action ? <div className="card-action">{action}</div> : null}
      </div>
      <div className="card-body">{children}</div>
    </div>
  )
}

export default ChartCard
