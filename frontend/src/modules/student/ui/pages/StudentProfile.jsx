import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    TextField,
    Button,
    MenuItem,
    Avatar,
    Chip,
    Stack,
    Divider,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
    Container,
    Tabs,
    Tab,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Switch,
    IconButton,
    Tooltip
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';
import SaveIcon from '@mui/icons-material/Save';
import SecurityIcon from '@mui/icons-material/Security';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import HistoryIcon from '@mui/icons-material/History';
import KeyIcon from '@mui/icons-material/Key';
import BadgeIcon from '@mui/icons-material/Badge';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';

import { profileService, schoolService, courseService, getImageUrl } from '../../../../services/api';
import { useAuth } from '../../../../shared/contexts/AuthContext';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';
import { useSettings } from '../../../../shared/contexts/SettingsContext';

const StudentProfile = () => {
    const { logout, updateProfilePicture } = useAuth();

    // Data States
    const [profile, setProfile] = useState(null);
    const [schools, setSchools] = useState([]);
    const [courses, setCourses] = useState([]);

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
        studentId: '',
        schoolId: '',
        courseId: '',
        academicYear: ''
    });

    const {
        isDarkMode,
        emailNotificationsEnabled,
        noteRecommendationsEnabled,
        updateSettings
    } = useSettings();

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (formData.schoolId) {
            loadCoursesBySchool(formData.schoolId);
        } else {
            setCourses([]);
        }
    }, [formData.schoolId]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [profileData, schoolsData] = await Promise.all([
                profileService.get(),
                schoolService.getAll()
            ]);
            setProfile(profileData);
            setSchools(schoolsData);
            setFormData({
                fullName: profileData.fullName || '',
                studentId: profileData.studentId || '',
                schoolId: profileData.schoolId || '',
                courseId: profileData.courseId || '',
                academicYear: profileData.academicYear || ''
            });
            if (profileData.schoolId) {
                await loadCoursesBySchool(profileData.schoolId);
            }
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load profile'));
        } finally {
            setLoading(false);
        }
    };

    const loadCoursesBySchool = async (schoolId) => {
        try {
            const data = await courseService.getBySchool(schoolId);
            setCourses(data);
        } catch (err) {
            console.error('Failed to load courses:', err);
        }
    };

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        setError('');
        setSuccess('');
        setIsEditing(false);
    };

    const handleInfoChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'schoolId' ? { courseId: '' } : {})
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleInfoSubmit = async (e) => {
        if (e) e.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);
        try {
            const updateData = {
                fullName: formData.fullName || null,
                studentId: formData.studentId || null,
                schoolId: formData.schoolId ? parseInt(formData.schoolId) : null,
                courseId: formData.courseId ? parseInt(formData.courseId) : null,
                academicYear: formData.academicYear ? parseInt(formData.academicYear) : null
            };
            const updated = await profileService.update(updateData);
            setProfile(updated);
            setSuccess('Profile information updated successfully!');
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
            setSuccess("Password updated successfully.");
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
            setSuccess('Profile picture updated successfully!');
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
            setSuccess('Profile picture removed.');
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

    const ProfileField = ({ label, value, icon: Icon }) => (
        <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                {Icon && <Icon sx={{ fontSize: '1rem' }} />} {label}
            </Typography>
            <Typography variant="body1" fontWeight={600}>
                {value || <Typography component="span" variant="body1" color="text.disabled" sx={{ fontStyle: 'italic' }}>Not specified</Typography>}
            </Typography>
        </Box>
    );

    if (loading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: 2 }}>
                <CircularProgress size={48} thickness={4} color="primary" />
                <Typography variant="body2" color="text.secondary" fontWeight={500}>Loading Profile...</Typography>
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
                                id="profile-picture-input"
                                hidden
                                accept="image/*"
                                onChange={handlePictureChange}
                            />
                            <Tooltip title="Change Profile Picture">
                                <IconButton
                                    onClick={() => document.getElementById('profile-picture-input').click()}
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
                                            bgcolor: 'primary.main',
                                            boxShadow: '0 8px 16px rgba(99, 102, 241, 0.2)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {profile?.fullName?.[0] || profile?.email?.[0]}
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
                            {profile?.fullName || 'Student User'}
                        </Typography>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Chip
                                label={profile?.role || "STUDENT"}
                                color="primary"
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 700 }}
                            />
                            <Typography variant="body2" color="text.secondary">
                                {profile?.email}
                            </Typography>
                        </Stack>
                    </Grid>
                </Grid>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
                <Tabs value={activeTab} onChange={handleTabChange} aria-label="profile tabs">
                    <Tab label="Personal Info" icon={<BadgeIcon />} iconPosition="start" />
                    <Tab label="Security" icon={<SecurityIcon />} iconPosition="start" />
                    <Tab label="Preferences" icon={<SettingsIcon />} iconPosition="start" />
                </Tabs>
            </Box>

            <ErrorMessage message={error} type="error" onDismiss={() => setError('')} />
            <ErrorMessage message={success} type="success" onDismiss={() => setSuccess('')} />

            {/* TAB 1: PERSONAL INFO */}
            {activeTab === 0 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={8}>
                        <Card variant="outlined" sx={{ borderRadius: 3, position: 'relative', overflow: 'visible' }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Typography variant="h6" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <PersonIcon color="action" /> General Information
                                    </Typography>

                                    {!isEditing ? (
                                        <Button
                                            startIcon={<EditIcon />}
                                            variant="outlined"
                                            onClick={() => setIsEditing(true)}
                                            size="small"
                                            sx={{ borderRadius: 2 }}
                                        >
                                            Edit Profile
                                        </Button>
                                    ) : (
                                        <IconButton onClick={() => setIsEditing(false)} color="error" size="small">
                                            <CloseIcon />
                                        </IconButton>
                                    )}
                                </Box>

                                {!isEditing ? (
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={6}>
                                            <ProfileField label="Full Name" value={profile?.fullName} icon={PersonIcon} />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <ProfileField label="Student ID" value={profile?.studentId} icon={BadgeIcon} />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <Divider sx={{ my: 1 }} />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <ProfileField label="School / University" value={profile?.schoolName} icon={SchoolIcon} />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <ProfileField label="Major / Course" value={profile?.courseName} icon={BadgeIcon} />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <ProfileField label="Academic Year" value={profile?.academicYear ? `Year ${profile.academicYear}` : null} icon={HistoryIcon} />
                                        </Grid>
                                    </Grid>
                                ) : (
                                    <Box component="form" onSubmit={handleInfoSubmit}>
                                        <Grid container spacing={3}>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Full Name"
                                                    name="fullName"
                                                    value={formData.fullName}
                                                    onChange={handleInfoChange}
                                                    variant="outlined"
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Student ID"
                                                    name="studentId"
                                                    value={formData.studentId}
                                                    onChange={handleInfoChange}
                                                    placeholder="e.g. ST-2024-001"
                                                    variant="outlined"
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Divider sx={{ my: 1 }} />
                                            </Grid>
                                            <Grid item xs={12} sm={6} sx={{ minWidth: 300 }}>
                                                <FormControl fullWidth>
                                                    <InputLabel>School / University</InputLabel>
                                                    <Select
                                                        name="schoolId"
                                                        value={formData.schoolId}
                                                        onChange={handleInfoChange}
                                                        label="School / University"
                                                    >
                                                        <MenuItem value=""><em>None</em></MenuItem>
                                                        {schools.map(school => (
                                                            <MenuItem key={school.id} value={school.id}>{school.name}</MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item xs={12} sm={6} sx={{ minWidth: 300 }}>
                                                <FormControl fullWidth disabled={!formData.schoolId}>
                                                    <InputLabel>Major / Course</InputLabel>
                                                    <Select
                                                        name="courseId"
                                                        value={formData.courseId}
                                                        onChange={handleInfoChange}
                                                        label="Major / Course"
                                                    >
                                                        <MenuItem value=""><em>None</em></MenuItem>
                                                        {courses.map(course => (
                                                            <MenuItem key={course.id} value={course.id}>{course.title}</MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item xs={12} sm={6} sx={{ minWidth: 300 }}>
                                                <FormControl fullWidth>
                                                    <InputLabel>Academic Year</InputLabel>
                                                    <Select
                                                        name="academicYear"
                                                        value={formData.academicYear}
                                                        onChange={handleInfoChange}
                                                        label="Academic Year"
                                                    >
                                                        <MenuItem value=""><em>None</em></MenuItem>
                                                        {[1, 2, 3, 4, 5, 6].map(year => (
                                                            <MenuItem key={year} value={year}>Year {year}</MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                        </Grid>

                                        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                            <Button
                                                variant="outlined"
                                                onClick={() => setIsEditing(false)}
                                                disabled={saving}
                                                sx={{ borderRadius: 2 }}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                disabled={saving}
                                                startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                                sx={{ borderRadius: 2, px: 4 }}
                                            >
                                                {saving ? 'Saving...' : 'Save Changes'}
                                            </Button>
                                        </Box>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Card variant="outlined" sx={{ borderRadius: 3, bgcolor: 'background.default' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                    Profile Status
                                </Typography>
                                <Stack spacing={2}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">Email Verification</Typography>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <VerifiedUserIcon color="success" sx={{ fontSize: '1rem' }} />
                                            <Typography variant="body2" fontWeight={600}>Verified</Typography>
                                        </Stack>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">Account Security</Typography>
                                        <Typography variant="body2" fontWeight={600}>Standard (MFA Not Required)</Typography>
                                    </Box>
                                    <Divider />
                                    <Typography variant="body2" color="text.secondary">
                                        Keep your profile updated to receive the best note recommendations.
                                    </Typography>
                                </Stack>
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
                                    Ensure your account is using a long, random password to stay secure.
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
                                            helperText="At least 6 characters"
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
                                            color="primary"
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
                        <Card variant="outlined" sx={{ borderRadius: 3, mb: 3 }}>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <HistoryIcon color="action" /> Session Security
                                </Typography>
                                <List>
                                    <ListItem>
                                        <ListItemIcon><VerifiedUserIcon color="success" /></ListItemIcon>
                                        <ListItemText
                                            primary="Active Session"
                                            secondary="This device is currently authorized"
                                        />
                                    </ListItem>
                                    <Divider variant="inset" component="li" />
                                    <ListItem>
                                        <ListItemIcon><SecurityIcon color="primary" /></ListItemIcon>
                                        <ListItemText
                                            primary="Automatic Logout"
                                            secondary="Sessions expire after 7 days of inactivity"
                                        />
                                    </ListItem>
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* TAB 3: PREFERENCES */}
            {activeTab === 2 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={8}>
                        <Card variant="outlined" sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <SettingsIcon color="action" /> App Preferences
                                </Typography>

                                <List>
                                    <ListItem>
                                        <ListItemText
                                            primary="Email Notifications"
                                            secondary="Receive updates when new notes are added to your course"
                                        />
                                        <Switch
                                            checked={emailNotificationsEnabled}
                                            onChange={handlePreferenceChange('emailNotificationsEnabled')}
                                        />
                                    </ListItem>
                                    <Divider />
                                    <ListItem>
                                        <ListItemText
                                            primary="Dark Mode"
                                            secondary="Use a dark theme for the application interface"
                                        />
                                        <Switch
                                            checked={isDarkMode}
                                            onChange={handlePreferenceChange('isDarkMode')}
                                        />
                                    </ListItem>
                                    <Divider />
                                    <ListItem>
                                        <ListItemText
                                            primary="Note Recommendations"
                                            secondary="Show personalized suggestions on your dashboard"
                                        />
                                        <Switch
                                            checked={noteRecommendationsEnabled}
                                            onChange={handlePreferenceChange('noteRecommendationsEnabled')}
                                        />
                                    </ListItem>
                                </List>
                            </CardContent>
                        </Card>

                        <Box sx={{ mt: 4 }}>
                            <Button
                                variant="outlined"
                                color="error"
                                startIcon={<LogoutIcon />}
                                onClick={logout}
                            >
                                Sign Out from This Device
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            )}
        </Container>
    );
};

export default StudentProfile;
