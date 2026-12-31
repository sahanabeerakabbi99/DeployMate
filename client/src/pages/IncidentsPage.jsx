import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { incidentService } from '../services/incidentService';
import { deploymentService } from '../services/deploymentService';
import { getErrorMessage } from '../services/api';
import { SEVERITIES, INCIDENT_STATUSES } from '../components/incidentConstants';
import IncidentTable from '../components/IncidentTable';
import IncidentForm from '../components/IncidentForm';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { IconAlert, IconPlus, IconSearch } from '../components/Icons';

const IncidentsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [incidents, setIncidents] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingIncident(null);
      setIsFormOpen(true);
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load user's deployments for the "Related Deployment" dropdown
  const fetchDeployments = useCallback(async () => {
    try {
      const response = await deploymentService.getAll();
      setDeployments(response.data.deployments || []);
    } catch {
      setDeployments([]);
    }
  }, []);

  const fetchIncidents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await incidentService.getAll({
        search: debouncedSearch,
        severity: severityFilter,
        status: statusFilter,
      });
      setIncidents(response.data.incidents || []);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load incidents.'));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, severityFilter, statusFilter]);

  useEffect(() => {
    fetchDeployments();
  }, [fetchDeployments]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const openCreateModal = () => {
    fetchDeployments();
    setEditingIncident(null);
    setIsFormOpen(true);
  };

  const openEditModal = (incident) => {
    fetchDeployments();
    setEditingIncident(incident);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingIncident(null);
  };

  const handleSave = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingIncident) {
        await incidentService.update(editingIncident._id, payload);
        setSuccessMessage('Incident updated successfully.');
      } else {
        await incidentService.create(payload);
        setSuccessMessage('Incident created successfully.');
      }
      setIsFormOpen(false);
      setEditingIncident(null);
      await fetchIncidents();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await incidentService.remove(deleteTarget._id);
      setSuccessMessage('Incident deleted successfully.');
      setDeleteTarget(null);
      await fetchIncidents();
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to delete incident.'));
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = Boolean(searchInput.trim() || severityFilter || statusFilter);

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSeverityFilter('');
    setStatusFilter('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Incidents</h1>
          <p className="page-subtitle">
            Log technical issues, set severity levels, and link incidents to deployments.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <IconPlus size={16} />
          Report Incident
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
            <h2 className="card-title">All Incidents</h2>
            <span className="count-pill">{incidents.length}</span>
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
              placeholder="Search by title, description, or assignee..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search incidents"
            />
          </div>

          <select
            className="form-control filter-select"
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
            aria-label="Filter by severity"
          >
            <option value="">All Severities</option>
            {SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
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
            {INCIDENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading incidents..." />
        ) : incidents.length === 0 ? (
          <EmptyState
            icon={IconAlert}
            title={hasFilters ? 'No matching incidents' : 'No incidents recorded'}
            message={
              hasFilters
                ? 'Try adjusting your search query or filter selections.'
                : 'Report an incident to track impact, severity, and resolution progress.'
            }
            action={
              hasFilters ? (
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                  <IconPlus size={16} />
                  Report Incident
                </button>
              )
            }
          />
        ) : (
          <IncidentTable
            incidents={incidents}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
          />
        )}
      </section>

      <Modal
        isOpen={isFormOpen}
        title={editingIncident ? 'Edit Incident' : 'Report New Incident'}
        onClose={closeFormModal}
      >
        <IncidentForm
          key={editingIncident?._id || 'new-incident'}
          initialData={editingIncident}
          deployments={deployments}
          onSubmit={handleSave}
          onCancel={closeFormModal}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Incident"
        message={
          deleteTarget
            ? `Permanently delete incident "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
};

export default IncidentsPage;
