import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SocketProvider } from './context/SocketContext';

// Auth Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

// Main Pages
import DashboardPage from './pages/DashboardPage';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import ReservationPage from './pages/ReservationPage';
import { OrdersPage, OrderDetailPage } from './pages/OrdersPage';
import KitchenPage from './pages/KitchenPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminSalesPage from './pages/AdminSalesPage';
import AdminUsersPage from './pages/AdminUsersPage';
import ProfilePage from './pages/ProfilePage';
import PaymentPage from './pages/PaymentPage';
import { NotificationsPage, InventoryPage, TablesPage, PaymentsPage } from './pages/MiscPages';

// Route Guards
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner" style={{ width:40, height:40 }} /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    const redirect = user.role === 'admin' ? '/admin' : user.role === 'chef' ? '/kitchen' : user.role === 'waiter' ? '/tables' : '/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"          element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register"       element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/verify-email"   element={<VerifyEmailPage />} />
      <Route path="/forgot-password"element={<ForgotPasswordPage />} />

      {/* Customer */}
      <Route path="/dashboard"    element={<ProtectedRoute roles={['customer']}><DashboardPage /></ProtectedRoute>} />
      <Route path="/menu"         element={<ProtectedRoute><MenuPage /></ProtectedRoute>} />
      <Route path="/cart"         element={<ProtectedRoute roles={['customer']}><CartPage /></ProtectedRoute>} />
      <Route path="/reservations" element={<ProtectedRoute><ReservationPage /></ProtectedRoute>} />
      <Route path="/orders"       element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
      <Route path="/orders/:id"   element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
      <Route path="/payment/:orderId" element={<ProtectedRoute roles={['customer']}><PaymentPage /></ProtectedRoute>} />

      {/* Kitchen */}
      <Route path="/kitchen" element={<ProtectedRoute roles={['chef','admin','waiter']}><KitchenPage /></ProtectedRoute>} />

      {/* Tables */}
      <Route path="/tables" element={<ProtectedRoute roles={['admin','waiter']}><TablesPage /></ProtectedRoute>} />

      {/* Inventory */}
      <Route path="/inventory" element={<ProtectedRoute roles={['admin','chef']}><InventoryPage /></ProtectedRoute>} />

      {/* Payments */}
      <Route path="/payments" element={<ProtectedRoute roles={['admin','waiter']}><PaymentsPage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin"       element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/sales" element={<ProtectedRoute roles={['admin']}><AdminSalesPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />

      {/* Common */}
      <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
      <Route path="/profile"       element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

      {/* Default redirects */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <SocketProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  background: 'var(--clr-surface)',
                  color: 'var(--clr-text)',
                  border: '1px solid var(--clr-border)',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                },
                success: { iconTheme: { primary: '#2ECC71', secondary: '#fff' } },
                error:   { iconTheme: { primary: '#E74C3C', secondary: '#fff' } },
              }}
            />
          </BrowserRouter>
        </SocketProvider>
      </CartProvider>
    </AuthProvider>
  );
}
