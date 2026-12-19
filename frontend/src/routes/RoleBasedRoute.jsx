import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { hasPermission } from '../auth/authHelper';

export default function RoleBasedRoute({ allowedRoles, requiredPermission }) {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
