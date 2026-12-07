
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom';

import MainLayout from './components/layout/mainLayout';

import Dashboard from './pages/Dashboard/Dashboard';
import Finance from './pages/Finance/Finance';
import AuthPage from './pages/Auth/AuthPage';
import Profile from './pages/Profile/Profile';
import Diet from './pages/Diet/Diet';
import { AuthProvider } from './context/AuthContext';
import { SelectedDateProvider } from './context/SelectedDateContext';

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

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Public authentication route */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Protected application routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>

              <Route path="/" element={<Dashboard />} />

              <Route path="/finance" element={<Finance />} />

              {/* <Route
                path="/diet"
                element={<PlaceholderPage title="Diet & Nutrition" />}
              /> */}
              <Route
                 path="/diet"
                 element={
                  <ProtectedRoute>
                    <Diet />
                  </ProtectedRoute>
                  }
              />

              <Route
                path="/exercise"
                element={<PlaceholderPage title="Exercise & Fitness" />}
              />

              <Route
                path="/content"
                element={<PlaceholderPage title="Content Creation" />}
              />

              <Route
                path="/messages"
                element={<PlaceholderPage title="Log Messages" />}
              />

              <Route
                path="/logs"
                element={<PlaceholderPage title="Unified Logs" />}
              />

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
