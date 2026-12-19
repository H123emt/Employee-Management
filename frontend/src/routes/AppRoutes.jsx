import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import { ROLES } from '../auth/authHelper';

import AdminLayout from '../layouts/AdminLayout';
import HRLayout from '../layouts/HRLayout';
import ManagerLayout from '../layouts/ManagerLayout';
import EmployeeLayout from '../layouts/EmployeeLayout';

import Login from '../auth/Login';
import ForgotPassword from '../auth/ForgotPassword';
import ResetPassword from '../auth/ResetPassword';

import DashboardPage from '../pages/dashboard/DashboardPage';
import EmployeesPage from '../pages/employees/EmployeesPage';
import ProfilePage from '../pages/employees/ProfilePage';
import DepartmentsPage from '../pages/departments/DepartmentsPage';
import AttendancePage from '../pages/attendance/AttendancePage';
import LeavesPage from '../pages/leaves/LeavesPage';
import PayrollPage from '../pages/payroll/PayrollPage';
import RecruitmentPage from '../pages/recruitment/RecruitmentPage';
import PerformancePage from '../pages/performance/PerformancePage';
import ReportsPage from '../pages/reports/ReportsPage';
import SettingsPage from '../pages/settings/SettingsPage';
import RolesPage from '../pages/roles/RolesPage';

function RoleLayoutSelector() {
  const { user } = useSelector((state) => state.auth);
  switch (user?.role) {
    case ROLES.SUPER_ADMIN:
      return <AdminLayout />;
    case ROLES.HR_ADMIN:
      return <HRLayout />;
    case ROLES.DEPARTMENT_MANAGER:
      return <ManagerLayout />;
    default:
      return <EmployeeLayout />;
  }
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleLayoutSelector />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/leaves" element={<LeavesPage />} />
          <Route path="/payroll" element={<PayrollPage />} />
          <Route path="/performance" element={<PerformancePage />} />

          <Route element={<RoleBasedRoute requiredPermission="employees.view" />}>
            <Route path="/employees" element={<EmployeesPage />} />
          </Route>

          <Route element={<RoleBasedRoute requiredPermission="recruitment.view" />}>
            <Route path="/recruitment" element={<RecruitmentPage />} />
          </Route>

          <Route element={<RoleBasedRoute requiredPermission="reports.view" />}>
            <Route path="/reports" element={<ReportsPage />} />
          </Route>

          <Route element={<RoleBasedRoute requiredPermission="departments.view" />}>
            <Route path="/departments" element={<DepartmentsPage />} />
          </Route>

          <Route element={<RoleBasedRoute requiredPermission="roles.manage" />}>
            <Route path="/roles" element={<RolesPage />} />
          </Route>

          <Route element={<RoleBasedRoute requiredPermission="settings.manage" />}>
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
