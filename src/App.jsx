import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';

import Layout from './layout/Layout';         
import LoginScreen from './pages/Login';
import TriggerManager from './pages/TriggerManager';
import AlertsDashboard from './pages/Alerts/AlertsDashboard';
import Anomalies from './pages/Anomalies';
import Plausible from './pages/Plausible';
import AnalyticsDashboard from './pages/Dashboard/MetricDashboard';

// Simple auth check (same logic as before)
const isAuthenticated = () => !!localStorage.getItem('user');

// Route wrapper that uses Outlet
const ProtectedRoute = () => {
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1e88e5',
    },
    background: {
      default: '#f5f7fa',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route path="/login" element={<LoginScreen />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            {/* Default redirects */}
            <Route path="/" element={<Navigate to="/triggers" replace />} />

            {/* Main pages */}
            <Route path="/dashboard" element={<AnalyticsDashboard />} />
            <Route path="/triggers" element={<TriggerManager />} />
            <Route path="/alerts-with-rca" element={<AlertsDashboard />} />
            <Route path="/alerts-no-rca" element={<Anomalies />} />
            <Route path="/rca-t" element={<Plausible />} />

            <Route
              path="*"
              element={<div style={{ padding: 24 }}>Page not found</div>}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ThemeProvider>
  );
}
