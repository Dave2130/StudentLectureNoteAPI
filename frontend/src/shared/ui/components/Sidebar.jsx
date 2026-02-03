import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Box,
    Typography,
    Divider,
    Collapse,
    Badge,
    IconButton,
    alpha
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ExploreIcon from '@mui/icons-material/Explore';
import NotesIcon from '@mui/icons-material/Notes';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import GavelIcon from '@mui/icons-material/Gavel';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import SearchIcon from '@mui/icons-material/Search';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CampaignIcon from '@mui/icons-material/Campaign';
import SettingsIcon from '@mui/icons-material/Settings';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const Sidebar = ({ variant = 'permanent', open, onClose }) => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [openSections, setOpenSections] = useState({
        academic: true,
        users: true,
        system: true
    });

    const isActive = (path) => location.pathname === path;
    const isInSection = (paths) => paths.some(p => location.pathname.startsWith(p));

    const handleToggleSection = (section) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleNavigate = (path) => {
        navigate(path);
        if (variant === 'temporary') onClose();
    };

    const drawerWidth = 260;

    // Sidebar colors
    const sidebarBg = '#1a1f37';
    const sidebarBgLight = '#252b48';
    const activeColor = '#6366f1';
    const textColor = 'rgba(255, 255, 255, 0.9)';
    const mutedColor = 'rgba(255, 255, 255, 0.5)';

    // Nav item component
    const NavItem = ({ label, path, icon, badge, indent = false }) => (
        <ListItem disablePadding sx={{ mb: 0.25 }}>
            <ListItemButton
                onClick={() => handleNavigate(path)}
                sx={{
                    borderRadius: 2,
                    ml: indent ? 2 : 0,
                    py: 1,
                    backgroundColor: isActive(path) ? activeColor : 'transparent',
                    '&:hover': {
                        backgroundColor: isActive(path) ? activeColor : alpha(activeColor, 0.1),
                    },
                }}
            >
                <ListItemIcon sx={{
                    color: isActive(path) ? '#fff' : mutedColor,
                    minWidth: 36,
                    '& .MuiSvgIcon-root': { fontSize: 20 }
                }}>
                    {badge ? (
                        <Badge
                            badgeContent={badge}
                            color="error"
                            sx={{
                                '& .MuiBadge-badge': {
                                    fontSize: 10,
                                    minWidth: 16,
                                    height: 16,
                                    right: -3,
                                    top: -3
                                }
                            }}
                        >
                            {icon}
                        </Badge>
                    ) : icon}
                </ListItemIcon>
                <ListItemText
                    primary={label}
                    primaryTypographyProps={{
                        fontWeight: isActive(path) ? 600 : 500,
                        fontSize: '0.875rem',
                        color: isActive(path) ? '#fff' : textColor
                    }}
                />
            </ListItemButton>
        </ListItem>
    );

    // Section header component
    const SectionHeader = ({ title, section, expanded }) => (
        <ListItem disablePadding>
            <ListItemButton
                onClick={() => handleToggleSection(section)}
                sx={{
                    py: 0.75,
                    '&:hover': { backgroundColor: 'transparent' }
                }}
            >
                <ListItemText
                    primary={title}
                    primaryTypographyProps={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: mutedColor,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase'
                    }}
                />
                {expanded ? (
                    <ExpandLess sx={{ color: mutedColor, fontSize: 18 }} />
                ) : (
                    <ExpandMore sx={{ color: mutedColor, fontSize: 18 }} />
                )}
            </ListItemButton>
        </ListItem>
    );

    const drawerContent = (
        <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            bgcolor: sidebarBg
        }}>
            {/* Logo Header */}
            <Box sx={{
                px: 2.5,
                py: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: `1px solid ${alpha('#fff', 0.06)}`
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 1.5,
                        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <LibraryBooksIcon sx={{ fontSize: 18, color: '#fff' }} />
                    </Box>
                    <Typography sx={{
                        fontWeight: 700,
                        fontSize: '1.1rem',
                        color: '#fff',
                        letterSpacing: '-0.02em'
                    }}>
                        LectureNotes
                    </Typography>
                </Box>
            </Box>

            {/* Navigation */}
            <Box sx={{ overflow: 'auto', flex: 1, py: 2, px: 1.5 }}>
                <List disablePadding>
                    {/* Top-level items */}
                    <NavItem label="Dashboard" path="/dashboard" icon={<DashboardIcon />} />
                    <NavItem label="Explore" path="/explore" icon={<ExploreIcon />} />
                    <NavItem label="Browse Notes" path="/browse-notes" icon={<SearchIcon />} />

                    {/* Student-specific items */}
                    {user?.role === 'Student' && (
                        <NavItem label="My Notes" path="/documents" icon={<NotesIcon />} />
                    )}

                    {/* Admin sections */}
                    {user?.role === 'Admin' && (
                        <>
                            {/* Academic Section */}
                            <Box sx={{ mt: 2 }}>
                                <SectionHeader title="Academic" section="academic" expanded={openSections.academic} />
                                <Collapse in={openSections.academic} timeout="auto">
                                    <List disablePadding>
                                        <NavItem label="Students" path="/admin/students" icon={<PeopleIcon />} indent />
                                        <NavItem label="Schools" path="/admin/schools" icon={<SchoolIcon />} indent />
                                    </List>
                                </Collapse>
                            </Box>

                            {/* Users Section */}
                            <Box sx={{ mt: 1.5 }}>
                                <SectionHeader title="Users" section="users" expanded={openSections.users} />
                                <Collapse in={openSections.users} timeout="auto">
                                    <List disablePadding>
                                        <NavItem
                                            label="Moderation"
                                            path="/admin/documents"
                                            icon={<GavelIcon />}
                                            badge={1}
                                            indent
                                        />
                                        <NavItem
                                            label="Announcements"
                                            path="/admin/announcements"
                                            icon={<CampaignIcon />}
                                            badge={2}
                                            indent
                                        />
                                    </List>
                                </Collapse>
                            </Box>

                            {/* System Section */}
                            <Box sx={{ mt: 1.5 }}>
                                <SectionHeader title="System" section="system" expanded={openSections.system} />
                                <Collapse in={openSections.system} timeout="auto">
                                    <List disablePadding>
                                        <NavItem label="Managers" path="/admin/managers" icon={<AdminPanelSettingsIcon />} indent />
                                    </List>
                                </Collapse>
                            </Box>

                            {/* Settings */}
                            <Box sx={{ mt: 2 }}>
                                <NavItem label="Settings" path="/admin/settings" icon={<SettingsIcon />} />
                            </Box>
                        </>
                    )}
                </List>
            </Box>

            {/* Footer */}
            <Box sx={{
                px: 2,
                py: 1.5,
                borderTop: `1px solid ${alpha('#fff', 0.06)}`,
                bgcolor: alpha('#000', 0.1)
            }}>
                <Typography
                    variant="caption"
                    sx={{
                        color: mutedColor,
                        letterSpacing: '0.05em',
                        fontWeight: 600,
                        fontSize: '0.65rem'
                    }}
                >
                    VERSION 1.9.0
                </Typography>
            </Box>

            {/* System Settings Button */}
            {user?.role === 'Admin' && (
                <Box sx={{
                    px: 1.5,
                    py: 1.5,
                    bgcolor: sidebarBgLight
                }}>
                    <ListItemButton
                        onClick={() => handleNavigate('/admin/settings')}
                        sx={{
                            borderRadius: 2,
                            py: 1.25,
                            bgcolor: alpha('#fff', 0.03),
                            '&:hover': { bgcolor: alpha('#fff', 0.06) }
                        }}
                    >
                        <ListItemIcon sx={{ color: mutedColor, minWidth: 36 }}>
                            <SettingsIcon sx={{ fontSize: 20 }} />
                        </ListItemIcon>
                        <ListItemText
                            primary="System Settings"
                            primaryTypographyProps={{
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                color: textColor
                            }}
                        />
                        <ExpandMore sx={{ color: mutedColor, fontSize: 18, transform: 'rotate(-90deg)' }} />
                    </ListItemButton>
                </Box>
            )}
        </Box>
    );

    return (
        <Drawer
            variant={variant}
            open={open}
            onClose={onClose}
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    backgroundColor: sidebarBg,
                    borderRight: 'none'
                },
            }}
        >
            {drawerContent}
        </Drawer>
    );
};

export default Sidebar;
