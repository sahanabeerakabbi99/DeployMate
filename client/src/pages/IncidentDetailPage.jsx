import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { incidentService } from '../services/incidentService';
import { deploymentService } from '../services/deploymentService';
import { getErrorMessage } from '../services/api';
import { formatDate, formatDateTime } from '../utils/formatters';
import Badge from '../components/Badge';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import IncidentForm from '../components/IncidentForm';
import { IconAlert, IconArrowLeft, IconEdit, IconTrash } from '../components/Icons';

const IncidentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [deployments, setDeployments] = useState([]);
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
      const [incResponse, depResponse] = await Promise.all([
        incidentService.getById(id),
        deploymentService.getAll(),
      ]);
      setIncident(incResponse.data.incident);
      setDeployments(depResponse.data.deployments || []);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load incident details.'));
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
      const response = await incidentService.update(id, payload);
      setIncident(response.data.incident);
      setSuccessMessage('Incident updated successfully.');
      setIsEditOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await incidentService.remove(id);
      navigate('/incidents', { replace: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to delete incident.'));
      setIsDeleteOpen(false);
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading incident details..." />;
  }

  if (!incident) {
    return (
      <div>
        <Link to="/incidents" className="back-link">
          <IconArrowLeft size={16} />
          Back to Incidents
        </Link>
        <div className="card">
          <div className="card-body">
            <EmptyState
              icon={IconAlert}
              title="Incident not found"
              message={errorMessage || 'This incident may have been deleted or belongs to another account.'}
              action={
                <Link to="/incidents" className="btn btn-primary">
                  Return to Incidents
                </Link>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  const linkedDep =
    incident.relatedDeployment && typeof incident.relatedDeployment === 'object'
      ? incident.relatedDeployment
      : null;

  return (
    <div>
      <Link to="/incidents" className="back-link">
        <IconArrowLeft size={16} />
        Back to Incidents
      </Link>

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1 className="page-title">{incident.title}</h1>
            <Badge value={incident.severity} />
            <Badge value={incident.status} />
          </div>
          <p className="page-subtitle">
            Reported on {formatDate(incident.createdDate || incident.createdAt)}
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
            <h2 className="card-title">Incident Summary</h2>
          </div>
          <div className="card-body">
            <div className="detail-meta-list" style={{ marginBottom: '22px' }}>
              <div>
                <div className="detail-item-label">Severity</div>
                <div className="detail-item-value">
                  <Badge value={incident.severity} />
                </div>
              </div>
              <div>
                <div className="detail-item-label">Status</div>
                <div className="detail-item-value">
                  <Badge value={incident.status} />
                </div>
              </div>
              <div>
                <div className="detail-item-label">Assigned Person</div>
                <div className="detail-item-value">
                  {incident.assignedPerson || 'Unassigned'}
                </div>
              </div>
              <div>
                <div className="detail-item-label">Last Updated</div>
                <div className="detail-item-value">{formatDateTime(incident.updatedAt)}</div>
              </div>
            </div>

            <div>
              <div className="detail-item-label">Description</div>
              <p className="detail-description">{incident.description}</p>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Related Deployment</h2>
          </div>
          <div className="card-body">
            {linkedDep ? (
              <div className="form-stack">
                <div className="detail-meta-list">
                  <div>
                    <div className="detail-item-label">Project</div>
                    <div className="detail-item-value">{linkedDep.projectName}</div>
                  </div>
                  <div>
                    <div className="detail-item-label">Version</div>
                    <div className="detail-item-value">
                      <span className="version-chip">{linkedDep.version}</span>
                    </div>
                  </div>
                  <div>
                    <div className="detail-item-label">Environment</div>
                    <div className="detail-item-value">
                      <Badge value={linkedDep.environment} />
                    </div>
                  </div>
                  <div>
                    <div className="detail-item-label">Status</div>
                    <div className="detail-item-value">
                      <Badge value={linkedDep.status} />
                    </div>
                  </div>
                </div>
                <div>
                  <Link
                    to={`/deployments/${linkedDep._id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Open Deployment Details
                  </Link>
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>
                This incident is not currently linked to any deployment. Click Edit above to
                associate one.
              </p>
            )}
          </div>
        </section>
      </div>

      <Modal
        isOpen={isEditOpen}
        title="Edit Incident"
        onClose={() => !isSubmitting && setIsEditOpen(false)}
      >
        <IncidentForm
          key={incident._id}
          initialData={incident}
          deployments={deployments}
          onSubmit={handleUpdate}
          onCancel={() => !isSubmitting && setIsEditOpen(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete Incident"
        message={`Permanently delete incident "${incident.title}"? This action cannot be undone.`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default IncidentDetailPage;
