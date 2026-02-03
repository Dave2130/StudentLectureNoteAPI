import { Navigate } from 'react-router-dom';
import { useAuth } from '../../../shared/contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { isAuthenticated, loading, user } = useAuth();

    if (loading) {
        return <div>Loading...</div>; // Or a spinner component
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Role Check
    if (allowedRoles && allowedRoles.length > 0) {
        if (!user || !user.roles || !user.roles.some(role => allowedRoles.includes(role))) {
            // User does not have any of the allowed roles
            // Redirect to dashboard or unauthorized page
            return <Navigate to="/dashboard" replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
