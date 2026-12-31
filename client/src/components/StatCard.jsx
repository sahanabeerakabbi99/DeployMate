const StatCard = ({ label, value, hint, icon: Icon, tone = 'blue' }) => (
  <div className={`stat-card tone-${tone}`}>
    <div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
    {Icon && (
      <div className="stat-icon" aria-hidden="true">
        <Icon size={20} />
      </div>
    )}
  </div>
);

export default StatCard;
