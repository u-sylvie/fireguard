import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import LoadingSpinner from './components/common/LoadingSpinner';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOtp from './pages/auth/VerifyOtp';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import Customers from './pages/admin/Customers';
import Extinguishers from './pages/admin/Extinguishers';
import AdminNotifications from './pages/admin/AdminNotifications';
import Reports from './pages/admin/Reports';
import AdminProfile from './pages/admin/AdminProfile';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerExtinguishers from './pages/customer/CustomerExtinguishers';
import CustomerNotifications from './pages/customer/CustomerNotifications';
import CustomerProfile from './pages/customer/CustomerProfile';

const PrivateRoute: React.FC<{ children: React.ReactNode; allowedRoles: string[] }> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <LoadingSpinner size="lg" className="min-h-screen" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user!.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <LoadingSpinner size="lg" className="min-h-screen" />;
  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard'}
        replace
      />
    );
  }
  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Auth Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/verify-otp" element={<PublicRoute><VerifyOtp /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={<PrivateRoute allowedRoles={['ADMIN']}><AdminDashboard /></PrivateRoute>}
      />
      <Route
        path="/admin/customers"
        element={<PrivateRoute allowedRoles={['ADMIN']}><Customers /></PrivateRoute>}
      />
      <Route
        path="/admin/extinguishers"
        element={<PrivateRoute allowedRoles={['ADMIN']}><Extinguishers /></PrivateRoute>}
      />
      <Route
        path="/admin/notifications"
        element={<PrivateRoute allowedRoles={['ADMIN']}><AdminNotifications /></PrivateRoute>}
      />
      <Route
        path="/admin/reports"
        element={<PrivateRoute allowedRoles={['ADMIN']}><Reports /></PrivateRoute>}
      />
      <Route
        path="/admin/profile"
        element={<PrivateRoute allowedRoles={['ADMIN']}><AdminProfile /></PrivateRoute>}
      />

      {/* Customer Routes */}
      <Route
        path="/customer/dashboard"
        element={<PrivateRoute allowedRoles={['CUSTOMER']}><CustomerDashboard /></PrivateRoute>}
      />
      <Route
        path="/customer/extinguishers"
        element={<PrivateRoute allowedRoles={['CUSTOMER']}><CustomerExtinguishers /></PrivateRoute>}
      />
      <Route
        path="/customer/notifications"
        element={<PrivateRoute allowedRoles={['CUSTOMER']}><CustomerNotifications /></PrivateRoute>}
      />
      <Route
        path="/customer/profile"
        element={<PrivateRoute allowedRoles={['CUSTOMER']}><CustomerProfile /></PrivateRoute>}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
