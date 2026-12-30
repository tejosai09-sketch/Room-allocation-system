import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import DashboardLayout from '../layouts/DashboardLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import NotFoundPage from '../pages/errors/NotFoundPage';
import UnauthorizedPage from '../pages/errors/UnauthorizedPage';
import StudentDashboard from '../pages/student/StudentDashboard';
import AllocationsPage from '../pages/warden/AllocationsPage';
import RoomsPage from '../pages/warden/RoomsPage';
import WardenDashboard from '../pages/warden/WardenDashboard';
import { ROLES } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';

function RootRedirect() {
  const { isAuthenticated, homePath } = useAuth();
  return <Navigate to={isAuthenticated ? homePath : '/login'} replace />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Root */}
        <Route path="/" element={<RootRedirect />} />

        {/* Public Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Student Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/student" element={<StudentDashboard />} />
          </Route>
        </Route>

        {/* Warden Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.WARDEN]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/warden" element={<WardenDashboard />} />
            <Route path="/warden/rooms" element={<RoomsPage />} />
            <Route path="/warden/allocations" element={<AllocationsPage />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>

        {/* Error Routes */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
