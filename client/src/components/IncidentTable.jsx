import { Link } from 'react-router-dom';
import Badge from './Badge';
import { IconEdit, IconEye, IconTrash } from './Icons';
import { formatDate, truncateText } from '../utils/formatters';

const IncidentTable = ({ incidents, onEdit, onDelete }) => (
  <div className="table-responsive">
    <table className="data-table">
      <thead>
        <tr>
          <th>Incident</th>
          <th>Severity</th>
          <th>Status</th>
          <th>Related Deployment</th>
          <th>Created</th>
          <th style={{ textAlign: 'right' }}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {incidents.map((incident) => (
          <tr key={incident._id}>
            <td>
              <Link to={`/incidents/${incident._id}`} className="table-primary-link">
                {incident.title}
              </Link>
              <div className="table-secondary-text">
                {truncateText(incident.description, 56)}
              </div>
            </td>
            <td>
              <Badge value={incident.severity} />
            </td>
            <td>
              <Badge value={incident.status} />
            </td>
            <td>
              {incident.relatedDeployment && typeof incident.relatedDeployment === 'object' ? (
                <Link to={`/deployments/${incident.relatedDeployment._id}`}>
                  {incident.relatedDeployment.projectName}{' '}
                  <span className="version-chip">{incident.relatedDeployment.version}</span>
                </Link>
              ) : (
                <span className="table-secondary-text">Unlinked</span>
              )}
            </td>
            <td>{formatDate(incident.createdDate || incident.createdAt)}</td>
            <td>
              <div className="table-actions">
                <Link
                  to={`/incidents/${incident._id}`}
                  className="btn btn-ghost btn-sm btn-icon"
                  title="View details"
                  aria-label={`View ${incident.title}`}
                >
                  <IconEye size={16} />
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm btn-icon"
                  onClick={() => onEdit(incident)}
                  title="Edit incident"
                  aria-label={`Edit ${incident.title}`}
                >
                  <IconEdit size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm btn-icon"
                  style={{ color: 'var(--danger-accent)' }}
                  onClick={() => onDelete(incident)}
                  title="Delete incident"
                  aria-label={`Delete ${incident.title}`}
                >
                  <IconTrash size={16} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default IncidentTable;
