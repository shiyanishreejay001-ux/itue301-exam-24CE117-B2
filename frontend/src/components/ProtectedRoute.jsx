import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();
  const location = useLocation();
  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) {
    const destination = userRole === 'agent' ? '/agent' : userRole === 'customer' ? '/my-parcels' : '/';
    return <Navigate to={destination === location.pathname ? '/' : destination} replace />;
  }
  return children;
}
