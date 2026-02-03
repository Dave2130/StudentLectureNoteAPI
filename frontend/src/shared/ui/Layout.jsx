import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import { Box, Toolbar, Container, Typography, useTheme, useMediaQuery } from '@mui/material';

const Layout = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [mobileOpen, setMobileOpen] = useState(false);
    const drawerWidth = 260;

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
            {/* Sidebar for mobile (Temporary) */}
            <Sidebar
                variant="temporary"
                open={mobileOpen}
                onClose={handleDrawerToggle}
                sx={{ display: { xs: 'block', sm: 'none' } }}
            />

            {/* Sidebar for desktop (Permanent) */}
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Sidebar variant="permanent" />
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Navbar onMenuClick={handleDrawerToggle} />
                <Box
                    sx={{
                        flexGrow: 1,
                        p: { xs: 2, sm: 3 },
                        maxWidth: 1400,
                        mx: 'auto',
                        width: '100%',
                    }}
                >
                    <Outlet />
                </Box>
                <Box
                    component="footer"
                    sx={{
                        py: 3,
                        px: 2,
                        mt: 'auto',
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        textAlign: 'center',
                    }}
                >
                    <Typography variant="body2" color="text.secondary">
                        &copy; 2026 Student Lecture Note
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default Layout;
