import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="error-page">
    <div className="error-code">404</div>
    <h1 className="page-title">Page not found</h1>
    <p className="page-subtitle">The page you are looking for does not exist or has moved.</p>
    <Link to="/dashboard" className="btn btn-primary" style={{ marginTop: '8px' }}>
      Go to Dashboard
    </Link>
  </div>
);

export default NotFoundPage;
