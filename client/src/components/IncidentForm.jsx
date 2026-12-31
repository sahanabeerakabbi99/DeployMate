import { useState } from 'react';
import { SEVERITIES, INCIDENT_STATUSES } from './incidentConstants';
import { getErrorMessage, getFieldErrors } from '../services/api';
import Alert from './Alert';

const getInitialDeploymentId = (relatedDeployment) => {
  if (!relatedDeployment) return '';
  if (typeof relatedDeployment === 'object') return relatedDeployment._id || '';
  return relatedDeployment;
};

const IncidentForm = ({
  initialData = null,
  deployments = [],
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    severity: initialData?.severity || 'Medium',
    status: initialData?.status || 'Open',
    relatedDeployment: getInitialDeploymentId(initialData?.relatedDeployment),
    assignedPerson: initialData?.assignedPerson || '',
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
    const trimmedTitle = formData.title.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedTitle) {
      errors.title = 'Incident title is required.';
    } else if (trimmedTitle.length < 3) {
      errors.title = 'Incident title must be at least 3 characters.';
    }

    if (!trimmedDescription) {
      errors.description = 'Description is required.';
    } else if (trimmedDescription.length < 5) {
      errors.description = 'Description must be at least 5 characters.';
    }

    if (!SEVERITIES.includes(formData.severity)) {
      errors.severity = 'Please select a valid severity.';
    }

    if (!INCIDENT_STATUSES.includes(formData.status)) {
      errors.status = 'Please select a valid status.';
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
        title: formData.title.trim(),
        description: formData.description.trim(),
        severity: formData.severity,
        status: formData.status,
        relatedDeployment: formData.relatedDeployment || null,
        assignedPerson: formData.assignedPerson.trim(),
      });
    } catch (error) {
      const serverFieldErrors = getFieldErrors(error);
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors(serverFieldErrors);
      }
      setFormError(getErrorMessage(error, 'Failed to save incident.'));
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <Alert type="error" message={formError} onDismiss={() => setFormError('')} />

      <div className="form-group">
        <label htmlFor="title" className="form-label">
          Title<span className="required-mark">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className={`form-control ${fieldErrors.title ? 'has-error' : ''}`}
          placeholder="e.g., Elevated API timeout errors"
          value={formData.title}
          onChange={handleChange}
          maxLength={150}
        />
        {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="severity" className="form-label">
            Severity<span className="required-mark">*</span>
          </label>
          <select
            id="severity"
            name="severity"
            className={`form-control ${fieldErrors.severity ? 'has-error' : ''}`}
            value={formData.severity}
            onChange={handleChange}
          >
            {SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
              </option>
            ))}
          </select>
          {fieldErrors.severity && <span className="field-error">{fieldErrors.severity}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="incidentStatus" className="form-label">
            Status<span className="required-mark">*</span>
          </label>
          <select
            id="incidentStatus"
            name="status"
            className={`form-control ${fieldErrors.status ? 'has-error' : ''}`}
            value={formData.status}
            onChange={handleChange}
          >
            {INCIDENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {fieldErrors.status && <span className="field-error">{fieldErrors.status}</span>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="relatedDeployment" className="form-label">
            Related Deployment
          </label>
          <select
            id="relatedDeployment"
            name="relatedDeployment"
            className={`form-control ${fieldErrors.relatedDeployment ? 'has-error' : ''}`}
            value={formData.relatedDeployment}
            onChange={handleChange}
          >
            <option value="">None (unlinked)</option>
            {deployments.map((dep) => (
              <option key={dep._id} value={dep._id}>
                {dep.projectName} — {dep.version} ({dep.environment})
              </option>
            ))}
          </select>
          {fieldErrors.relatedDeployment && (
            <span className="field-error">{fieldErrors.relatedDeployment}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="assignedPerson" className="form-label">
            Assigned Person
          </label>
          <input
            id="assignedPerson"
            name="assignedPerson"
            type="text"
            className={`form-control ${fieldErrors.assignedPerson ? 'has-error' : ''}`}
            placeholder="Optional owner name"
            value={formData.assignedPerson}
            onChange={handleChange}
            maxLength={100}
          />
          {fieldErrors.assignedPerson && (
            <span className="field-error">{fieldErrors.assignedPerson}</span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="incidentDescription" className="form-label">
          Description<span className="required-mark">*</span>
        </label>
        <textarea
          id="incidentDescription"
          name="description"
          className={`form-control ${fieldErrors.description ? 'has-error' : ''}`}
          placeholder="Describe impact, symptoms, investigation notes, or resolution steps..."
          value={formData.description}
          onChange={handleChange}
          maxLength={2000}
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
              ? 'Update Incident'
              : 'Create Incident'}
        </button>
      </div>
    </form>
  );
};

export default IncidentForm;
