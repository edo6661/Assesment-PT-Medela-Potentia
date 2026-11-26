import { Navigate } from 'react-router-dom';
import { useAuth } from '@/shared/auth/AuthContext';
import { homePathForRole } from '@/shared/auth/roles';

export function RootRedirect() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  return <Navigate to="/login" replace />;
}
