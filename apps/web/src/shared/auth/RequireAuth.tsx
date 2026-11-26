import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '@/shared/api/types';
import { useAuth } from '@/shared/auth/AuthContext';
import { homePathForRole } from '@/shared/auth/roles';

type RequireAuthProps = {
  roles: Role[];
};

export function RequireAuth({ roles }: RequireAuthProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  return <Outlet />;
}
