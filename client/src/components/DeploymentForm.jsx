import { useState } from 'react';
import { ENVIRONMENTS, DEPLOYMENT_STATUSES } from './deploymentConstants';
import { getErrorMessage, getFieldErrors } from '../services/api';
import Alert from './Alert';

const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const DeploymentForm = ({ initialData = null, onSubmit, onCancel, isSubmitting = false }) => {
  const [formData, setFormData] = useState({
    projectName: initialData?.projectName || '',
    environment: initialData?.environment || 'Development',
    version: initialData?.version || '',
    status: initialData?.status || 'Pending',
    deploymentDate: toDateInputValue(initialData?.deploymentDate || Date.now()),
    description: initialData?.description || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const errors = {};
    const trimmedName = formData.projectName.trim();
    const trimmedVersion = formData.version.trim();

    if (!trimmedName) {
      errors.projectName = 'Project name is required.';
    } else if (trimmedName.length < 2) {
      errors.projectName = 'Project name must be at least 2 characters.';
    }

    if (!trimmedVersion) {
      errors.version = 'Version is required.';
    } else if (trimmedVersion.length > 40) {
      errors.version = 'Version cannot exceed 40 characters.';
    }

    if (!ENVIRONMENTS.includes(formData.environment)) {
      errors.environment = 'Please select a valid environment.';
    }

    if (!DEPLOYMENT_STATUSES.includes(formData.status)) {
      errors.status = 'Please select a valid status.';
    }

    if (formData.description.length > 1000) {
      errors.description = 'Description cannot exceed 1000 characters.';
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      setFormError('');
      await onSubmit({
        projectName: formData.projectName.trim(),
        environment: formData.environment,
        version: formData.version.trim(),
        status: formData.status,
        description: formData.description.trim(),
        ...(formData.deploymentDate
          ? { deploymentDate: new Date(formData.deploymentDate).toISOString() }
          : {}),
      });
    } catch (error) {
      const serverFieldErrors = getFieldErrors(error);
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors(serverFieldErrors);
      }
      setFormError(getErrorMessage(error, 'Failed to save deployment.'));
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <Alert type="error" message={formError} onDismiss={() => setFormError('')} />

      <div className="form-group">
        <label htmlFor="projectName" className="form-label">
          Project Name<span className="required-mark">*</span>
        </label>
        <input
          id="projectName"
          name="projectName"
          type="text"
          className={`form-control ${fieldErrors.projectName ? 'has-error' : ''}`}
          placeholder="e.g., Billing API"
          value={formData.projectName}
          onChange={handleChange}
          maxLength={100}
        />
        {fieldErrors.projectName && <span className="field-error">{fieldErrors.projectName}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="version" className="form-label">
            Version<span className="required-mark">*</span>
          </label>
          <input
            id="version"
            name="version"
            type="text"
            className={`form-control ${fieldErrors.version ? 'has-error' : ''}`}
            placeholder="e.g., v1.4.2"
            value={formData.version}
            onChange={handleChange}
            maxLength={40}
          />
          {fieldErrors.version && <span className="field-error">{fieldErrors.version}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="environment" className="form-label">
            Environment<span className="required-mark">*</span>
          </label>
          <select
            id="environment"
            name="environment"
            className={`form-control ${fieldErrors.environment ? 'has-error' : ''}`}
            value={formData.environment}
            onChange={handleChange}
          >
            {ENVIRONMENTS.map((env) => (
              <option key={env} value={env}>
                {env}
              </option>
            ))}
          </select>
          {fieldErrors.environment && <span className="field-error">{fieldErrors.environment}</span>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Status<span className="required-mark">*</span>
          </label>
          <select
            id="status"
            name="status"
            className={`form-control ${fieldErrors.status ? 'has-error' : ''}`}
            value={formData.status}
            onChange={handleChange}
          >
            {DEPLOYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {fieldErrors.status && <span className="field-error">{fieldErrors.status}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="deploymentDate" className="form-label">
            Deployment Date
          </label>
          <input
            id="deploymentDate"
            name="deploymentDate"
            type="date"
            className={`form-control ${fieldErrors.deploymentDate ? 'has-error' : ''}`}
            value={formData.deploymentDate}
            onChange={handleChange}
          />
          {fieldErrors.deploymentDate && (
            <span className="field-error">{fieldErrors.deploymentDate}</span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          className={`form-control ${fieldErrors.description ? 'has-error' : ''}`}
          placeholder="Summary of changes, release notes, or rollout details..."
          value={formData.description}
          onChange={handleChange}
          maxLength={1000}
        />
        {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting && <span className="spinner spinner-sm" aria-hidden="true" />}
          {isSubmitting
            ? 'Saving...'
            : initialData
              ? 'Update Deployment'
              : 'Create Deployment'}
        </button>
      </div>
    </form>
  );
};

export default DeploymentForm;
