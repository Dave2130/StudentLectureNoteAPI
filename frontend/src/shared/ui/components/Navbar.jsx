import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getImageUrl } from '../../../services/api';
import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    IconButton,
    Avatar,
    Menu,
    MenuItem,
    ListItemIcon,
    Divider,
    Tooltip,
    InputBase,
    alpha,
    Badge
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import SearchIcon from '@mui/icons-material/Search';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationPopover from './NotificationPopover';


const Navbar = ({ onMenuClick }) => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const [searchValue, setSearchValue] = useState('');
    const open = Boolean(anchorEl);

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleMenuClose();
        logout();
        navigate('/login');
    };

    const handleViewProfile = () => {
        handleMenuClose();
        const profilePath = user?.role === 'Admin' ? '/admin/profile' : '/profile';
        navigate(profilePath);
    };

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchValue.trim()) {
            navigate(`/browse-notes?search=${encodeURIComponent(searchValue.trim())}`);
        }
    };

    // Get display name
    const getDisplayName = () => {
        if (user?.email) {
            const name = user.email.split('@')[0];
            const firstName = name.charAt(0).toUpperCase();
            const lastName = name.slice(1, 2).toUpperCase();
            return `${firstName}. ${name.charAt(0).toUpperCase()}${name.slice(1).split(/[._-]/)[0] || ''}`;
        }
        return 'User';
    };

    return (
        <AppBar
            position="sticky"
            color="inherit"
            elevation={0}
            sx={{
                borderBottom: '1px solid',
                borderColor: 'divider',
                zIndex: (theme) => theme.zIndex.drawer + 1,
                bgcolor: 'background.default'
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between', gap: 2, py: 1 }}>
                {/* Left side - Mobile menu + Logo */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={onMenuClick}
                        sx={{ mr: 1, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <Box sx={{ display: { xs: 'flex', sm: 'none' }, alignItems: 'center', gap: 1, mr: 2 }}>
                        <LibraryBooksIcon color="primary" />
                        <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: -0.5 }}>
                            LectureNotes
                        </Typography>
                    </Box>
                </Box>

                {/* Center - Search Bar */}
                <Box
                    sx={{
                        display: { xs: 'none', md: 'flex' },
                        alignItems: 'center',
                        flex: 1,
                        maxWidth: 500,
                        mx: 'auto',
                    }}
                >
                    <Box
                        sx={(theme) => ({
                            display: 'flex',
                            alignItems: 'center',
                            width: '100%',
                            bgcolor: theme.palette.mode === 'dark'
                                ? alpha(theme.palette.common.white, 0.05)
                                : alpha(theme.palette.common.black, 0.04),
                            borderRadius: 3,
                            px: 2,
                            py: 0.75,
                            border: '1px solid',
                            borderColor: theme.palette.mode === 'dark'
                                ? alpha(theme.palette.common.white, 0.1)
                                : alpha(theme.palette.common.black, 0.08),
                            transition: 'all 0.2s',
                            '&:hover': {
                                borderColor: theme.palette.primary.main,
                                bgcolor: theme.palette.mode === 'dark'
                                    ? alpha(theme.palette.common.white, 0.08)
                                    : alpha(theme.palette.common.black, 0.06),
                            },
                            '&:focus-within': {
                                borderColor: theme.palette.primary.main,
                                boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
                            }
                        })}
                    >
                        <SearchIcon sx={{ color: 'text.secondary', fontSize: 20, mr: 1.5 }} />
                        <InputBase
                            placeholder="Search..."
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            onKeyDown={handleSearch}
                            sx={{
                                flex: 1,
                                fontSize: '0.9rem',
                                '& .MuiInputBase-input': {
                                    py: 0.5,
                                    '&::placeholder': {
                                        color: 'text.secondary',
                                        opacity: 0.7,
                                    }
                                }
                            }}
                        />
                    </Box>
                </Box>

                {/* Right side - Actions */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {/* Settings Icon */}
                    <Tooltip title="Settings">
                        <IconButton
                            size="small"
                            onClick={() => navigate(user?.role === 'Admin' ? '/admin/profile' : '/profile')}
                            sx={(theme) => ({
                                bgcolor: alpha(theme.palette.text.primary, 0.04),
                                '&:hover': {
                                    bgcolor: alpha(theme.palette.text.primary, 0.08),
                                }
                            })}
                        >
                            <SettingsIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                    </Tooltip>

                    {/* Notifications */}
                    <NotificationPopover />

                    {/* User display name */}
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                            fontWeight: 600,
                            display: { xs: 'none', sm: 'block' },
                            mr: 0.5
                        }}
                    >
                        {getDisplayName()}
                    </Typography>

                    {/* Avatar */}
                    <Tooltip title="Account settings">
                        <IconButton
                            onClick={handleMenuOpen}
                            size="small"
                            aria-controls={open ? 'account-menu' : undefined}
                            aria-haspopup="true"
                            aria-expanded={open ? 'true' : undefined}
                        >
                            <Badge
                                overlap="circular"
                                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                badgeContent={
                                    <Box sx={{
                                        width: 10,
                                        height: 10,
                                        bgcolor: '#10b981',
                                        borderRadius: '50%',
                                        border: '2px solid',
                                        borderColor: 'background.paper'
                                    }} />
                                }
                            >
                                <Avatar
                                    src={getImageUrl(user?.profilePictureUrl)}
                                    sx={{
                                        width: 38,
                                        height: 38,
                                        bgcolor: 'primary.main',
                                        fontSize: '0.9rem',
                                        fontWeight: 700,
                                        border: '2px solid',
                                        borderColor: 'divider'
                                    }}
                                >
                                    {user?.email?.[0].toUpperCase()}
                                </Avatar>
                            </Badge>
                        </IconButton>
                    </Tooltip>

                    <Menu
                        anchorEl={anchorEl}
                        id="account-menu"
                        open={open}
                        onClose={handleMenuClose}
                        onClick={handleMenuClose}
                        PaperProps={{
                            elevation: 0,
                            sx: {
                                overflow: 'visible',
                                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                                mt: 1.5,
                                minWidth: 200,
                                '& .MuiAvatar-root': {
                                    width: 32,
                                    height: 32,
                                    ml: -0.5,
                                    mr: 1,
                                },
                                '&:before': {
                                    content: '""',
                                    display: 'block',
                                    position: 'absolute',
                                    top: 0,
                                    right: 14,
                                    width: 10,
                                    height: 10,
                                    bgcolor: 'background.paper',
                                    transform: 'translateY(-50%) rotate(45deg)',
                                    zIndex: 0,
                                },
                            },
                        }}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    >
                        <Box sx={{ px: 2, py: 1.5 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                {user?.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {user?.role}
                            </Typography>
                        </Box>
                        <Divider />
                        <MenuItem onClick={handleViewProfile}>
                            <ListItemIcon>
                                <PersonIcon fontSize="small" />
                            </ListItemIcon>
                            View Profile
                        </MenuItem>
                        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                            <ListItemIcon>
                                <LogoutIcon fontSize="small" color="error" />
                            </ListItemIcon>
                            Logout
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
