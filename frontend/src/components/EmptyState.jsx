function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">o</div>
      <h3>{title}</h3>
      {description ? <p className="muted">{description}</p> : null}
      {action ? <div className="empty-action">{action}</div> : null}
    </div>
  )
}

export default EmptyState
