import { Link } from 'react-router-dom';
import Badge from './Badge';
import { IconEdit, IconEye, IconTrash } from './Icons';
import { formatDate, truncateText } from '../utils/formatters';

const DeploymentTable = ({ deployments, onEdit, onDelete }) => (
  <div className="table-responsive">
    <table className="data-table">
      <thead>
        <tr>
          <th>Project</th>
          <th>Version</th>
          <th>Environment</th>
          <th>Status</th>
          <th>Date</th>
          <th style={{ textAlign: 'right' }}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {deployments.map((deployment) => (
          <tr key={deployment._id}>
            <td>
              <Link to={`/deployments/${deployment._id}`} className="table-primary-link">
                {deployment.projectName}
              </Link>
              {deployment.description && (
                <div className="table-secondary-text">
                  {truncateText(deployment.description, 56)}
                </div>
              )}
            </td>
            <td>
              <span className="version-chip">{deployment.version}</span>
            </td>
            <td>
              <Badge value={deployment.environment} />
            </td>
            <td>
              <Badge value={deployment.status} />
            </td>
            <td>{formatDate(deployment.deploymentDate || deployment.createdAt)}</td>
            <td>
              <div className="table-actions">
                <Link
                  to={`/deployments/${deployment._id}`}
                  className="btn btn-ghost btn-sm btn-icon"
                  title="View details"
                  aria-label={`View ${deployment.projectName}`}
                >
                  <IconEye size={16} />
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm btn-icon"
                  onClick={() => onEdit(deployment)}
                  title="Edit deployment"
                  aria-label={`Edit ${deployment.projectName}`}
                >
                  <IconEdit size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm btn-icon"
                  style={{ color: 'var(--danger-accent)' }}
                  onClick={() => onDelete(deployment)}
                  title="Delete deployment"
                  aria-label={`Delete ${deployment.projectName}`}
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

export default DeploymentTable;
