import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage, getFieldErrors } from '../services/api';
import Alert from '../components/Alert';
import { IconCheck, IconRocket } from '../components/Icons';
import '../styles/auth.css';

const LoginPage = () => {
  const { login, isAuthenticated, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (errorMessage) setErrorMessage('');
  };

  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!formData.password) {
      errors.password = 'Password is required.';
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
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate(redirectPath, { replace: true });
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setErrorMessage(getErrorMessage(error, 'Unable to sign in.'));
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
          <span className="auth-hero-tag">Deployment &amp; Incident Console</span>
          <h1 className="auth-hero-title">Track releases and resolve incidents from one place.</h1>
          <p className="auth-hero-copy">
            A clean management workspace for engineering teams to log application deployments,
            coordinate technical incidents, and review release health at a glance.
          </p>
          <ul className="auth-features">
            <li>
              <span className="feature-dot">
                <IconCheck size={13} />
              </span>
              Centralized deployment tracking across Dev, Staging &amp; Production
            </li>
            <li>
              <span className="feature-dot">
                <IconCheck size={13} />
              </span>
              Incident management with severity levels &amp; deployment linking
            </li>
            <li>
              <span className="feature-dot">
                <IconCheck size={13} />
              </span>
              Secure HttpOnly cookie authentication with user-scoped records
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
            <h2 className="auth-card-title">Sign in to DeployMate</h2>
            <p className="auth-card-subtitle">Enter your credentials to open your dashboard.</p>
          </div>

          <Alert type="info" message={sessionMessage} onDismiss={clearSessionMessage} />
          <Alert type="error" message={errorMessage} onDismiss={() => setErrorMessage('')} />

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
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
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                className={`form-control ${fieldErrors.password ? 'has-error' : ''}`}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting && <span className="spinner spinner-sm" aria-hidden="true" />}
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
