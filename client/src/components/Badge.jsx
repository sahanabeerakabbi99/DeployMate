const BADGE_CLASS_MAP = {
  // Deployment & Incident statuses
  Success: 'badge-success',
  Resolved: 'badge-success',
  Failed: 'badge-danger',
  Open: 'badge-danger',
  'In Progress': 'badge-info',
  Pending: 'badge-warning',

  // Environments
  Production: 'badge-env-prod',
  Staging: 'badge-env-staging',
  Development: 'badge-env-dev',

  // Incident severities
  Critical: 'badge-critical',
  High: 'badge-danger',
  Medium: 'badge-warning',
  Low: 'badge-neutral',
};

const Badge = ({ value }) => {
  const variant = BADGE_CLASS_MAP[value] || 'badge-neutral';
  return <span className={`badge ${variant}`}>{value}</span>;
};

export default Badge;
