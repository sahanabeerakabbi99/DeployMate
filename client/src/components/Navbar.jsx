import { useAuth } from '../hooks/useAuth';
import { getInitials } from '../utils/formatters';
import { IconMenu } from './Icons';

const Navbar = ({ onToggleSidebar }) => {
  const { user } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <IconMenu size={19} />
        </button>
        <span className="navbar-title">Deployment &amp; Incident Console</span>
        <span className="navbar-badge">Simulation</span>
      </div>

      <div className="navbar-right">
        {user && (
          <div className="user-pill">
            <div className="user-avatar" aria-hidden="true">
              {getInitials(user.name)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
