import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deploymentService } from '../services/deploymentService';
import { incidentService } from '../services/incidentService';
import { getErrorMessage } from '../services/api';
import { formatDate, formatDateTime } from '../utils/formatters';
import Badge from '../components/Badge';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import DeploymentForm from '../components/DeploymentForm';
import { IconAlert, IconArrowLeft, IconEdit, IconTrash } from '../components/Icons';

const DeploymentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [deployment, setDeployment] = useState(null);
  const [linkedIncidents, setLinkedIncidents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDetails = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [depResponse, incResponse] = await Promise.all([
        deploymentService.getById(id),
        incidentService.getAll({ relatedDeployment: id }),
      ]);
      setDeployment(depResponse.data.deployment);
      setLinkedIncidents(incResponse.data.incidents || []);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load deployment details.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleUpdate = async (payload) => {
    setIsSubmitting(true);
    try {
      const response = await deploymentService.update(id, payload);
      setDeployment(response.data.deployment);
      setSuccessMessage('Deployment updated successfully.');
      setIsEditOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deploymentService.remove(id);
      navigate('/deployments', { replace: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to delete deployment.'));
      setIsDeleteOpen(false);
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading deployment details..." />;
  }

  if (!deployment) {
    return (
      <div>
        <Link to="/deployments" className="back-link">
          <IconArrowLeft size={16} />
          Back to Deployments
        </Link>
        <div className="card">
          <div className="card-body">
            <EmptyState
              icon={IconAlert}
              title="Deployment not found"
              message={errorMessage || 'This deployment may have been deleted or belongs to another account.'}
              action={
                <Link to="/deployments" className="btn btn-primary">
                  Return to Deployments
                </Link>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link to="/deployments" className="back-link">
        <IconArrowLeft size={16} />
        Back to Deployments
      </Link>

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1 className="page-title">{deployment.projectName}</h1>
            <span className="version-chip">{deployment.version}</span>
            <Badge value={deployment.status} />
          </div>
          <p className="page-subtitle">
            {deployment.environment} deployment recorded on{' '}
            {formatDate(deployment.deploymentDate || deployment.createdAt)}
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsEditOpen(true)}
          >
            <IconEdit size={16} />
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setIsDeleteOpen(true)}
          >
            <IconTrash size={16} />
            Delete
          </button>
        </div>
      </div>

      <Alert type="success" message={successMessage} onDismiss={() => setSuccessMessage('')} />
      <Alert type="error" message={errorMessage} onDismiss={() => setErrorMessage('')} />

      <div className="detail-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Deployment Metadata</h2>
          </div>
          <div className="card-body">
            <div className="detail-meta-list" style={{ marginBottom: '22px' }}>
              <div>
                <div className="detail-item-label">Project Name</div>
                <div className="detail-item-value">{deployment.projectName}</div>
              </div>
              <div>
                <div className="detail-item-label">Version</div>
                <div className="detail-item-value">
                  <span className="version-chip">{deployment.version}</span>
                </div>
              </div>
              <div>
                <div className="detail-item-label">Environment</div>
                <div className="detail-item-value">
                  <Badge value={deployment.environment} />
                </div>
              </div>
              <div>
                <div className="detail-item-label">Status</div>
                <div className="detail-item-value">
                  <Badge value={deployment.status} />
                </div>
              </div>
              <div>
                <div className="detail-item-label">Deployment Date</div>
                <div className="detail-item-value">
                  {formatDate(deployment.deploymentDate || deployment.createdAt)}
                </div>
              </div>
              <div>
                <div className="detail-item-label">Last Updated</div>
                <div className="detail-item-value">{formatDateTime(deployment.updatedAt)}</div>
              </div>
            </div>

            <div>
              <div className="detail-item-label">Description</div>
              <p className="detail-description">
                {deployment.description || 'No description provided for this deployment.'}
              </p>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Linked Incidents</h2>
              <p className="card-subtitle">Incidents referencing this deployment</p>
            </div>
            <span className="count-pill">{linkedIncidents.length}</span>
          </div>
          {linkedIncidents.length === 0 ? (
            <EmptyState
              icon={IconAlert}
              title="No linked incidents"
              message="No incidents are currently tied to this deployment."
            />
          ) : (
            <ul className="recent-list">
              {linkedIncidents.map((inc) => (
                <li key={inc._id} className="recent-item">
                  <div className="recent-item-main">
                    <Link to={`/incidents/${inc._id}`} className="recent-item-title">
                      {inc.title}
                    </Link>
                    <div className="recent-item-meta">
                      {formatDate(inc.createdDate || inc.createdAt)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <Badge value={inc.severity} />
                    <Badge value={inc.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal
        isOpen={isEditOpen}
        title="Edit Deployment"
        onClose={() => !isSubmitting && setIsEditOpen(false)}
      >
        <DeploymentForm
          key={deployment._id}
          initialData={deployment}
          onSubmit={handleUpdate}
          onCancel={() => !isSubmitting && setIsEditOpen(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete Deployment"
        message={`Delete "${deployment.projectName} (${deployment.version})"? Any linked incidents will remain but be unlinked from this deployment.`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default DeploymentDetailPage;
