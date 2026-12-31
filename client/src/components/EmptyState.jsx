const EmptyState = ({ icon: Icon, title, message, action }) => (
  <div className="empty-state">
    {Icon && (
      <div className="empty-icon" aria-hidden="true">
        <Icon size={22} />
      </div>
    )}
    <h3 className="empty-title">{title}</h3>
    {message && <p className="empty-message">{message}</p>}
    {action && <div>{action}</div>}
  </div>
);

export default EmptyState;
