import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import StudentDashboard from '../../../modules/student/ui/pages/StudentDashboard';
import AdminDashboard from '../../../modules/admin/ui/pages/AdminDashboard';
import { Box, CircularProgress } from '@mui/material';

/**
 * Dashboard Router Component
 * Routes the user to the appropriate dashboard based on their role.
 */
const Dashboard = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    // Role-based rendering
    if (user?.role === 'Admin') {
        return <AdminDashboard />;
    }

    return <StudentDashboard />;
};

export default Dashboard;
