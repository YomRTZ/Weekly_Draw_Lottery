
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import AdminLayout from '../components/admin/layout/AdminLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import DrawManagementPage from '../pages/admin/DrawManagementPage';
import UserManagementPage from '../pages/admin/UserManagementPage';
import TicketManagementPage from '../pages/admin/TicketManagementPage';
import ReportsPage from '../pages/admin/ReportsPage';
import SettingsPage from '../pages/admin/SettingsPage';
import { DrawProvider } from '../context/DrawContext';

const AdminRoutes = () => {
  return (
    <Routes>
      <Route element={<ProtectedRoute requiredRoles={['Admin']} />}>
        <Route
          element={
            <DrawProvider>
              <AdminLayout />
            </DrawProvider>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="draws" element={<DrawManagementPage />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="tickets" element={<TicketManagementPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AdminRoutes;
