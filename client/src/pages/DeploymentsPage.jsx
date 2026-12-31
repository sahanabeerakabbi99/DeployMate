import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { deploymentService } from '../services/deploymentService';
import { getErrorMessage } from '../services/api';
import { ENVIRONMENTS, DEPLOYMENT_STATUSES } from '../components/deploymentConstants';
import DeploymentTable from '../components/DeploymentTable';
import DeploymentForm from '../components/DeploymentForm';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { IconPlus, IconRocket, IconSearch } from '../components/Icons';

const DeploymentsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [deployments, setDeployments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [environmentFilter, setEnvironmentFilter] = useState('');

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDeployment, setEditingDeployment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Open the creation modal when navigated via /deployments?new=1
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingDeployment(null);
      setIsFormOpen(true);
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Debounce search text to avoid firing a request on every single keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchDeployments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await deploymentService.getAll({
        search: debouncedSearch,
        status: statusFilter,
        environment: environmentFilter,
      });
      setDeployments(response.data.deployments || []);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load deployments.'));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, environmentFilter]);

  useEffect(() => {
    fetchDeployments();
  }, [fetchDeployments]);

  const openCreateModal = () => {
    setEditingDeployment(null);
    setIsFormOpen(true);
  };

  const openEditModal = (deployment) => {
    setEditingDeployment(deployment);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingDeployment(null);
  };

  const handleSave = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingDeployment) {
        await deploymentService.update(editingDeployment._id, payload);
        setSuccessMessage('Deployment updated successfully.');
      } else {
        await deploymentService.create(payload);
        setSuccessMessage('Deployment created successfully.');
      }
      setIsFormOpen(false);
      setEditingDeployment(null);
      await fetchDeployments();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await deploymentService.remove(deleteTarget._id);
      setSuccessMessage('Deployment deleted successfully.');
      setDeleteTarget(null);
      await fetchDeployments();
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to delete deployment.'));
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = Boolean(searchInput.trim() || statusFilter || environmentFilter);

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setEnvironmentFilter('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Deployments</h1>
          <p className="page-subtitle">
            Record, search, filter, and manage application releases across environments.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <IconPlus size={16} />
          Add Deployment
        </button>
      </div>

      <Alert
        type="success"
        message={successMessage}
        onDismiss={() => setSuccessMessage('')}
      />
      <Alert
        type="error"
        message={errorMessage}
        onDismiss={() => setErrorMessage('')}
      />

      <section className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 className="card-title">All Deployments</h2>
            <span className="count-pill">{deployments.length}</span>
          </div>
          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        <div className="filters-bar">
          <div className="search-wrapper">
            <span className="search-icon">
              <IconSearch size={16} />
            </span>
            <input
              type="text"
              className="form-control search-input"
              placeholder="Search by project, version, or description..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search deployments"
            />
          </div>

          <select
            className="form-control filter-select"
            value={environmentFilter}
            onChange={(event) => setEnvironmentFilter(event.target.value)}
            aria-label="Filter by environment"
          >
            <option value="">All Environments</option>
            {ENVIRONMENTS.map((env) => (
              <option key={env} value={env}>
                {env}
              </option>
            ))}
          </select>

          <select
            className="form-control filter-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {DEPLOYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading deployments..." />
        ) : deployments.length === 0 ? (
          <EmptyState
            icon={IconRocket}
            title={hasFilters ? 'No matching deployments' : 'No deployments yet'}
            message={
              hasFilters
                ? 'Try adjusting your search query or filter selections.'
                : 'Add your first deployment to begin tracking releases across environments.'
            }
            action={
              hasFilters ? (
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                  <IconPlus size={16} />
                  Add Deployment
                </button>
              )
            }
          />
        ) : (
          <DeploymentTable
            deployments={deployments}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
          />
        )}
      </section>

      <Modal
        isOpen={isFormOpen}
        title={editingDeployment ? 'Edit Deployment' : 'Add New Deployment'}
        onClose={closeFormModal}
      >
        <DeploymentForm
          key={editingDeployment?._id || 'new-deployment'}
          initialData={editingDeployment}
          onSubmit={handleSave}
          onCancel={closeFormModal}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Deployment"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.projectName} (${deleteTarget.version})"? Any linked incidents will remain but be unlinked from this deployment.`
            : ''
        }
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
};

export default DeploymentsPage;
