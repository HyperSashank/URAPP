
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom';

import MainLayout from './components/layout/mainLayout';
import Exercise from './pages/Exercise/Exercise';
import Dashboard from './pages/Dashboard/Dashboard';
import Finance from './pages/Finance/Finance';
import AuthPage from './pages/Auth/AuthPage';
import Profile from './pages/Profile/Profile';
import Diet from './pages/Diet/Diet';
import ContentCreation from './pages/ContentCreation/ContentCreation';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SelectedDateProvider } from './context/SelectedDateContext';
import LogMessages from './pages/LogMessages/LogMessages';
import URData from './pages/URData/URData';

import ProtectedRoute from './components/auth/ProtectedRoute';

function PlaceholderPage({ title }) {
  return (
    <div className="placeholder-page">
      <div className="dashboard-welcome">
        <div>
          <div className="dashboard-eyebrow">
            URAPP WORKSPACE
          </div>

          <h2>
            {title}<span className="welcome-saffron">.</span>
          </h2>

          <p>
            Your {title.toLowerCase()} workspace is being prepared.
          </p>
        </div>
      </div>

      <div className="glass-card">
        <h3>Coming Soon</h3>
        <p style={{
          color: 'var(--text-secondary)',
          marginTop: '10px',
          lineHeight: 1.7
        }}>
          We'll build this section with its own forms,
          data management and analytics.
        </p>
      </div>
    </div>
  );
}

function AppLayout() {
  return (
    <SelectedDateProvider>
      <MainLayout>
        <Outlet />
      </MainLayout>
    </SelectedDateProvider>
  );
}

// Handles the root URL without changing it to /auth
function HomeRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loader"></div>
        <p>Preparing your URAPP workspace...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <SelectedDateProvider>
      <MainLayout>
        <Dashboard />
      </MainLayout>
    </SelectedDateProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Root URL: login when logged out, dashboard when logged in */}
          <Route path="/" element={<HomeRoute />} />

          {/* Authentication URL retained as an alias */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Protected application routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>

              <Route path="/finance" element={<Finance />} />

              <Route path="/diet" element={<Diet />} />

              <Route path="/exercise" element={<Exercise />} />

              <Route path="/content" element={<ContentCreation />} />

              <Route path="/logs" element={<LogMessages />} />

              <Route path="/ur-data" element={<URData />} />

              <Route
                path="/questionnaire"
                element={<PlaceholderPage title="Questionnaire" />}
              />

              <Route path="/profile" element={<Profile />} />

            </Route>
          </Route>

          {/* Unknown URLs */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
