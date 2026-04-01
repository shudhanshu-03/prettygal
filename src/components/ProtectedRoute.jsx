import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Wrap any route element with <ProtectedRoute> to require authentication.
 * Unauthenticated users trying to access /checkout are sent to /cart,
 * which handles the "open auth drawer + redirect" flow.
 * All other protected routes redirect to the homepage.
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // While hydrating from localStorage, show nothing (avoids flash-redirect)
  if (loading) return null;

  if (!user) {
    // For checkout, send to cart so auth drawer can be triggered
    if (location.pathname === '/checkout') {
      sessionStorage.setItem('pg_post_login_redirect', '/checkout');
      return <Navigate to="/cart" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
}
