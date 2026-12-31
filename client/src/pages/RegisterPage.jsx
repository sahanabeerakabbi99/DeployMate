import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage, getFieldErrors } from '../services/api';
import Alert from '../components/Alert';
import { IconCheck, IconRocket } from '../components/Icons';
import '../styles/auth.css';

const RegisterPage = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (errorMessage) setErrorMessage('');
  };

  const validate = () => {
    const errors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match.';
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

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setErrorMessage(getErrorMessage(error, 'Unable to create account.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero" aria-label="DeployMate overview">
        <div className="auth-brand">
          <span className="brand-mark">
            <IconRocket size={18} />
          </span>
          <span>DeployMate</span>
        </div>

        <div className="auth-hero-content">
          <span className="auth-hero-tag">Private Team Workspace</span>
          <h1 className="auth-hero-title">Get started with organized release management.</h1>
          <p className="auth-hero-copy">
            Create your account to maintain your own deployment history, track incident
            severities, and view live dashboard metrics backed by MongoDB.
          </p>
          <ul className="auth-features">
            <li>
              <span className="feature-dot">
                <IconCheck size={13} />
              </span>
              Your records stay strictly private to your account
            </li>
            <li>
              <span className="feature-dot">
                <IconCheck size={13} />
              </span>
              Search and filter deployments and incidents in real time
            </li>
            <li>
              <span className="feature-dot">
                <IconCheck size={13} />
              </span>
              Bcrypt-hashed passwords &amp; signed HttpOnly JWT cookies
            </li>
          </ul>
        </div>

        <p className="auth-hero-footer">
          Simulation workspace built for Frigga Cloud Labs assessment — does not provision real
          infrastructure.
        </p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Create your account</h2>
            <p className="auth-card-subtitle">Start tracking deployments and incidents in seconds.</p>
          </div>

          <Alert type="error" message={errorMessage} onDismiss={() => setErrorMessage('')} />

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="register-name" className="form-label">
                Full name
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                className={`form-control ${fieldErrors.name ? 'has-error' : ''}`}
                placeholder="Aarav Sharma"
                value={formData.name}
                onChange={handleChange}
                maxLength={80}
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="register-email" className="form-label">
                Email address
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                className={`form-control ${fieldErrors.email ? 'has-error' : ''}`}
                placeholder="you@company.com"
                value={formData.email}
                onChange={handleChange}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                className={`form-control ${fieldErrors.password ? 'has-error' : ''}`}
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
              />
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="register-confirm" className="form-label">
                Confirm password
              </label>
              <input
                id="register-confirm"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                className={`form-control ${fieldErrors.confirmPassword ? 'has-error' : ''}`}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {fieldErrors.confirmPassword && (
                <span className="field-error">{fieldErrors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting && <span className="spinner spinner-sm" aria-hidden="true" />}
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default RegisterPage;
