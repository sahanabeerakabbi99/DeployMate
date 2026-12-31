import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/formatters';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  IconActivity,
  IconAlert,
  IconCheckCircle,
  IconClock,
  IconFlame,
  IconPlus,
  IconRocket,
  IconXCircle,
} from '../components/Icons';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await dashboardService.getStats();
      setStats(response.data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load dashboard statistics.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (isLoading) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  const deployments = stats?.deployments || {
    total: 0,
    pending: 0,
    inProgress: 0,
    success: 0,
    failed: 0,
  };
  const incidents = stats?.incidents || {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    criticalActive: 0,
  };
  const recentDeployments = stats?.recentDeployments || [];
  const recentIncidents = stats?.recentIncidents || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="page-subtitle">
            Overview of your deployments and technical incidents.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/deployments?new=1" className="btn btn-primary">
            <IconPlus size={16} />
            New Deployment
          </Link>
          <Link to="/incidents?new=1" className="btn btn-secondary">
            <IconAlert size={16} />
            Report Incident
          </Link>
        </div>
      </div>

      <Alert
        type="error"
        message={errorMessage}
        onDismiss={() => setErrorMessage('')}
      />

      {errorMessage && !stats ? (
        <div className="card">
          <div className="card-body">
            <EmptyState
              icon={IconAlert}
              title="Could not load dashboard"
              message="Please make sure the backend server is running and try again."
              action={
                <button type="button" className="btn btn-primary" onClick={fetchDashboard}>
                  Retry
                </button>
              }
            />
          </div>
        </div>
      ) : (
        <>
          <div className="stats-section-label">Deployments</div>
          <div className="stats-grid">
            <StatCard
              label="Total Deployments"
              value={deployments.total}
              hint={`${deployments.inProgress} in progress`}
              icon={IconRocket}
              tone="blue"
            />
            <StatCard
              label="Successful"
              value={deployments.success}
              hint="Completed cleanly"
              icon={IconCheckCircle}
              tone="green"
            />
            <StatCard
              label="Failed"
              value={deployments.failed}
              hint="Needs investigation"
              icon={IconXCircle}
              tone="red"
            />
            <StatCard
              label="Pending"
              value={deployments.pending}
              hint="Scheduled or queued"
              icon={IconClock}
              tone="amber"
            />
          </div>

          <div className="stats-section-label">Incidents</div>
          <div className="stats-grid">
            <StatCard
              label="Total Incidents"
              value={incidents.total}
              hint={`${incidents.inProgress} in progress`}
              icon={IconActivity}
              tone="slate"
            />
            <StatCard
              label="Open Incidents"
              value={incidents.open}
              hint="Awaiting resolution"
              icon={IconAlert}
              tone="red"
            />
            <StatCard
              label="Resolved Incidents"
              value={incidents.resolved}
              hint="Closed out"
              icon={IconCheckCircle}
              tone="green"
            />
            <StatCard
              label="Critical Active"
              value={incidents.criticalActive}
              hint="Unresolved critical severity"
              icon={IconFlame}
              tone="critical"
            />
          </div>

          <div className="dashboard-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Recent Deployments</h2>
                  <p className="card-subtitle">Your latest 5 recorded releases</p>
                </div>
                <Link to="/deployments" className="btn btn-ghost btn-sm">
                  View all
                </Link>
              </div>
              {recentDeployments.length === 0 ? (
                <EmptyState
                  icon={IconRocket}
                  title="No deployments yet"
                  message="Create your first deployment record to see it tracked here."
                  action={
                    <Link to="/deployments?new=1" className="btn btn-primary btn-sm">
                      Add Deployment
                    </Link>
                  }
                />
              ) : (
                <ul className="recent-list">
                  {recentDeployments.map((dep) => (
                    <li key={dep._id} className="recent-item">
                      <div className="recent-item-main">
                        <Link to={`/deployments/${dep._id}`} className="recent-item-title">
                          {dep.projectName}{' '}
                          <span className="version-chip">{dep.version}</span>
                        </Link>
                        <div className="recent-item-meta">
                          {dep.environment} · {formatDate(dep.deploymentDate || dep.createdAt)}
                        </div>
                      </div>
                      <Badge value={dep.status} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Recent Incidents</h2>
                  <p className="card-subtitle">Your latest 5 technical incidents</p>
                </div>
                <Link to="/incidents" className="btn btn-ghost btn-sm">
                  View all
                </Link>
              </div>
              {recentIncidents.length === 0 ? (
                <EmptyState
                  icon={IconAlert}
                  title="No incidents reported"
                  message="Log an incident whenever a deployment issue or outage occurs."
                  action={
                    <Link to="/incidents?new=1" className="btn btn-secondary btn-sm">
                      Report Incident
                    </Link>
                  }
                />
              ) : (
                <ul className="recent-list">
                  {recentIncidents.map((inc) => (
                    <li key={inc._id} className="recent-item">
                      <div className="recent-item-main">
                        <Link to={`/incidents/${inc._id}`} className="recent-item-title">
                          {inc.title}
                        </Link>
                        <div className="recent-item-meta">
                          {inc.relatedDeployment?.projectName
                            ? `${inc.relatedDeployment.projectName} · `
                            : ''}
                          {formatDate(inc.createdDate || inc.createdAt)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                        <Badge value={inc.severity} />
                        <Badge value={inc.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
