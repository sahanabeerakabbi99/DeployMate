import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  IconAlert,
  IconClose,
  IconDashboard,
  IconLogout,
  IconRocket,
} from './Icons';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: IconDashboard },
  { to: '/deployments', label: 'Deployments', icon: IconRocket },
  { to: '/incidents', label: 'Incidents', icon: IconAlert },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <NavLink to="/dashboard" className="brand-link" onClick={onClose}>
            <span className="brand-mark">
              <IconRocket size={18} />
            </span>
            <span>DeployMate</span>
          </NavLink>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <IconClose size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p className="simulation-note">
            Management simulation for tracking deployments and incidents.
          </p>
          <button
            type="button"
            className="nav-item nav-logout"
            onClick={handleLogout}
          >
            <IconLogout size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
