import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    TextField,
    Button,
    Avatar,
    Stack,
    Divider,
    CircularProgress,
    Container,
    Tabs,
    Tab,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Switch,
    IconButton,
    Alert,
    Tooltip
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SaveIcon from '@mui/icons-material/Save';
import SecurityIcon from '@mui/icons-material/Security';
import ShieldIcon from '@mui/icons-material/Shield';
import NotificationsIcon from '@mui/icons-material/Notifications';
import BadgeIcon from '@mui/icons-material/Badge';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import KeyIcon from '@mui/icons-material/Key';
import PersonIcon from '@mui/icons-material/Person';
import MailOutlineIcon from '@mui/icons-material/MailOutline';

import { profileService, getImageUrl } from '../../../../services/api';
import { useAuth } from '../../../../shared/contexts/AuthContext';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';
import { useSettings } from '../../../../shared/contexts/SettingsContext';

const AdminProfile = () => {
    const { updateProfilePicture } = useAuth();
    // Data States
    const [profile, setProfile] = useState(null);

    // UI States
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form States
    const [formData, setFormData] = useState({
        fullName: '',
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const {
        isDarkMode,
        emailNotificationsEnabled,
        updateSettings
    } = useSettings();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const profileData = await profileService.get();
            setProfile(profileData);
            setFormData({
                fullName: profileData.fullName || '',
            });
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load profile'));
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        setError('');
        setSuccess('');
        setIsEditing(false);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);
        try {
            const updateData = {
                fullName: formData.fullName || null,
            };
            const updated = await profileService.update(updateData);
            setProfile(updated);
            setSuccess('Administrator profile updated successfully!');
            setIsEditing(false);
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to update profile'));
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError("New passwords do not match.");
            return;
        }
        setError('');
        setSuccess('');
        setSaving(true);
        try {
            await profileService.changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
                confirmPassword: passwordData.confirmPassword
            });
            setSuccess("Admin password updated successfully.");
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to update password'));
        } finally {
            setSaving(false);
        }
    };

    const handlePictureChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError('');
        setSaving(true);
        try {
            const data = await profileService.uploadPicture(file);
            const updatedProfile = { ...profile, profilePictureUrl: data.profilePictureUrl };
            setProfile(updatedProfile);
            updateProfilePicture(data.profilePictureUrl);
            setSuccess('Admin profile picture updated!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to upload picture'));
        } finally {
            setSaving(false);
        }
    };

    const handlePictureDelete = async () => {
        setError('');
        setSaving(true);
        try {
            await profileService.deletePicture();
            const updatedProfile = { ...profile, profilePictureUrl: null };
            setProfile(updatedProfile);
            updateProfilePicture(null);
            setSuccess('Admin profile picture removed.');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to delete picture'));
        } finally {
            setSaving(false);
        }
    };

    const handlePreferenceChange = (name) => (event) => {
        updateSettings({ [name]: event.target.checked });
    };

    const ProfileField = ({ label, value, icon: Icon, helperText }) => (
        <Box sx={{ mb: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                {Icon && <Icon sx={{ fontSize: '1rem' }} />} {label}
            </Typography>
            <Typography variant="body1" fontWeight={600}>
                {value || <Typography component="span" variant="body1" color="text.disabled" sx={{ fontStyle: 'italic' }}>Not specified</Typography>}
            </Typography>
            {helperText && (
                <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
                    {helperText}
                </Typography>
            )}
        </Box>
    );

    if (loading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: 2 }}>
                <CircularProgress size={48} thickness={4} color="primary" />
                <Typography variant="body2" color="text.secondary" fontWeight={500}>Loading System Control...</Typography>
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
            <Box sx={{ mb: 6 }}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item>
                        <Box sx={{ position: 'relative' }}>
                            <input
                                type="file"
                                id="admin-picture-input"
                                hidden
                                accept="image/*"
                                onChange={handlePictureChange}
                            />
                            <Tooltip title="Change Profile Picture">
                                <IconButton
                                    onClick={() => document.getElementById('admin-picture-input').click()}
                                    disabled={saving}
                                    sx={{
                                        p: 0,
                                        '&:hover .avatar-overlay': { opacity: 1 }
                                    }}
                                >
                                    <Avatar
                                        src={getImageUrl(profile?.profilePictureUrl)}
                                        sx={{
                                            width: 100,
                                            height: 100,
                                            fontSize: '2.5rem',
                                            bgcolor: 'secondary.main',
                                            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {profile?.fullName?.[0] || 'A'}
                                    </Avatar>
                                    <Box
                                        className="avatar-overlay"
                                        sx={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '100%',
                                            borderRadius: '50%',
                                            bgcolor: 'rgba(0,0,0,0.4)',
                                            color: 'white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            opacity: 0,
                                            transition: 'opacity 0.2s'
                                        }}
                                    >
                                        <EditIcon />
                                    </Box>
                                </IconButton>
                            </Tooltip>
                            {profile?.profilePictureUrl && (
                                <Tooltip title="Remove Picture">
                                    <IconButton
                                        size="small"
                                        onClick={handlePictureDelete}
                                        disabled={saving}
                                        sx={{
                                            position: 'absolute',
                                            bottom: -5,
                                            right: -5,
                                            bgcolor: 'error.main',
                                            color: 'white',
                                            boxShadow: 2,
                                            '&:hover': { bgcolor: 'error.dark' }
                                        }}
                                    >
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </Box>
                    </Grid>
                    <Grid item xs>
                        <Typography variant="h4" fontWeight={800} gutterBottom>
                            {profile?.fullName || 'Root Administrator'}
                        </Typography>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Box sx={{
                                bgcolor: 'secondary.main',
                                color: 'white',
                                px: 1,
                                borderRadius: 1,
                                fontSize: '0.75rem',
                                fontWeight: 'bold'
                            }}>
                                SYSTEM ADMIN
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                                {profile?.email}
                            </Typography>
                        </Stack>
                    </Grid>
                </Grid>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
                <Tabs value={activeTab} onChange={handleTabChange} aria-label="admin profile tabs" textColor="secondary" indicatorColor="secondary">
                    <Tab label="Identity" icon={<BadgeIcon />} iconPosition="start" />
                    <Tab label="Security & Audit" icon={<SecurityIcon />} iconPosition="start" />
                    <Tab label="System" icon={<NotificationsIcon />} iconPosition="start" />
                </Tabs>
            </Box>

            <ErrorMessage message={error} type="error" onDismiss={() => setError('')} />
            <ErrorMessage message={success} type="success" onDismiss={() => setSuccess('')} />

            {/* TAB 1: IDENTITY */}
            {activeTab === 0 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={8}>
                        <Card variant="outlined" sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Typography variant="h6" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <AdminPanelSettingsIcon color="action" /> Admin Identity
                                    </Typography>

                                    {!isEditing ? (
                                        <Button
                                            startIcon={<EditIcon />}
                                            variant="outlined"
                                            color="secondary"
                                            onClick={() => setIsEditing(true)}
                                            size="small"
                                            sx={{ borderRadius: 2 }}
                                        >
                                            Edit Identity
                                        </Button>
                                    ) : (
                                        <IconButton onClick={() => setIsEditing(false)} color="error" size="small">
                                            <CloseIcon />
                                        </IconButton>
                                    )}
                                </Box>

                                {!isEditing ? (
                                    <Stack spacing={1}>
                                        <ProfileField
                                            label="Full Administrative Name"
                                            value={profile?.fullName}
                                            icon={PersonIcon}
                                            helperText="Visible in audit logs and student notifications"
                                        />
                                        <ProfileField
                                            label="System Email"
                                            value={profile?.email}
                                            icon={MailOutlineIcon}
                                            helperText="Managed by root configuration"
                                        />
                                        <Divider sx={{ my: 2 }} />
                                        <Alert severity="info" variant="outlined" icon={<ShieldIcon fontSize="inherit" />}>
                                            This identity is logged with all administrative actions.
                                        </Alert>
                                    </Stack>
                                ) : (
                                    <Box component="form" onSubmit={handleSubmit}>
                                        <Stack spacing={4}>
                                            <TextField
                                                fullWidth
                                                label="Full Administrative Name"
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                variant="outlined"
                                                helperText="Visible in audit logs and student notifications"
                                            />
                                            <TextField
                                                fullWidth
                                                label="System Email"
                                                value={profile?.email}
                                                disabled
                                                variant="outlined"
                                                helperText="Email changes require root system access"
                                            />
                                        </Stack>

                                        <Divider sx={{ my: 4 }} />

                                        <Alert severity="warning" variant="outlined" icon={<ShieldIcon fontSize="inherit" />}>
                                            Audit Logging Active: Changing your identity will create a permanent entry in the system security log.
                                        </Alert>

                                        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                            <Button
                                                variant="outlined"
                                                color="secondary"
                                                onClick={() => setIsEditing(false)}
                                                disabled={saving}
                                                sx={{ borderRadius: 2 }}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                color="secondary"
                                                disabled={saving}
                                                startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                                sx={{ borderRadius: 2, px: 4 }}
                                            >
                                                {saving ? 'Syncing...' : 'Update Identity'}
                                            </Button>
                                        </Box>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* TAB 2: SECURITY */}
            {activeTab === 1 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <KeyIcon color="action" /> Change Password
                                </Typography>
                                <Typography variant="body2" color="text.secondary" paragraph>
                                    Update your high-privileged access credentials.
                                </Typography>

                                <Box component="form" onSubmit={handlePasswordSubmit} sx={{ mt: 3 }}>
                                    <Stack spacing={3}>
                                        <TextField
                                            fullWidth
                                            type="password"
                                            label="Current Password"
                                            name="currentPassword"
                                            value={passwordData.currentPassword}
                                            onChange={handlePasswordChange}
                                            variant="outlined"
                                            required
                                        />
                                        <TextField
                                            fullWidth
                                            type="password"
                                            label="New Password"
                                            name="newPassword"
                                            value={passwordData.newPassword}
                                            onChange={handlePasswordChange}
                                            variant="outlined"
                                            required
                                        />
                                        <TextField
                                            fullWidth
                                            type="password"
                                            label="Confirm New Password"
                                            name="confirmPassword"
                                            value={passwordData.confirmPassword}
                                            onChange={handlePasswordChange}
                                            variant="outlined"
                                            required
                                        />
                                    </Stack>
                                    <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                                        <Button
                                            type="submit"
                                            variant="contained"
                                            color="secondary"
                                            disabled={saving}
                                            startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                            sx={{ borderRadius: 2, px: 4 }}
                                        >
                                            {saving ? 'Updating...' : 'Update Password'}
                                        </Button>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" fontWeight={700} gutterBottom>
                                    Security Policy
                                </Typography>
                                <List>
                                    <ListItem>
                                        <ListItemText
                                            primary="Two-Factor Authentication"
                                            secondary="Enforced for all admin accounts"
                                        />
                                        <Switch checked disabled />
                                    </ListItem>
                                    <Divider />
                                    <ListItem>
                                        <ListItemText
                                            primary="Session Timeout"
                                            secondary="Automatic logout after inactivity"
                                        />
                                        <Typography variant="body2" color="text.secondary">15m</Typography>
                                    </ListItem>
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* TAB 3: NOTIFICATIONS */}
            {activeTab === 2 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={8}>
                        <Card variant="outlined" sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" fontWeight={700} gutterBottom>
                                    Alert Preferences
                                </Typography>
                                <List>
                                    <ListItem>
                                        <ListItemText
                                            primary="Dark Mode"
                                            secondary="Enable dark interface for all admin panels"
                                        />
                                        <Switch
                                            checked={isDarkMode}
                                            onChange={handlePreferenceChange('isDarkMode')}
                                        />
                                    </ListItem>
                                    <Divider />
                                    <ListItem>
                                        <ListItemText
                                            primary="High Priority Flagging"
                                            secondary="Notify when documents are flagged by students"
                                        />
                                        <Switch
                                            checked={emailNotificationsEnabled}
                                            onChange={handlePreferenceChange('emailNotificationsEnabled')}
                                        />
                                    </ListItem>
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

        </Container>
    );
};

export default AdminProfile;
