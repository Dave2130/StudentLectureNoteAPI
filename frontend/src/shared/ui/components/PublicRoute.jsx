import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * PublicRoute is for pages that should only be accessible if the user is NOT logged in.
 * Examples: Login, Register, ForgotPassword.
 * If the user is logged in, it redirects them to the dashboard.
 */
const PublicRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return null; // Or a simple loader
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

export default PublicRoute;
