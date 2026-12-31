import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DeploymentsPage from './pages/DeploymentsPage';
import DeploymentDetailPage from './pages/DeploymentDetailPage';
import IncidentsPage from './pages/IncidentsPage';
import IncidentDetailPage from './pages/IncidentDetailPage';
import NotFoundPage from './pages/NotFoundPage';

const ProtectedPage = ({ children }) => (
  <ProtectedRoute>
    <Layout>{children}</Layout>
  </ProtectedRoute>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedPage>
              <DashboardPage />
            </ProtectedPage>
          }
        />
        <Route
          path="/deployments"
          element={
            <ProtectedPage>
              <DeploymentsPage />
            </ProtectedPage>
          }
        />
        <Route
          path="/deployments/:id"
          element={
            <ProtectedPage>
              <DeploymentDetailPage />
            </ProtectedPage>
          }
        />
        <Route
          path="/incidents"
          element={
            <ProtectedPage>
              <IncidentsPage />
            </ProtectedPage>
          }
        />
        <Route
          path="/incidents/:id"
          element={
            <ProtectedPage>
              <IncidentDetailPage />
            </ProtectedPage>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
