import { useState, useEffect } from 'react';
import {
    Container,
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Stack,
    Chip,
    Avatar,
    CircularProgress,
    Alert
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import RefreshIcon from '@mui/icons-material/Refresh';

import { adminService } from '../../../../services/api';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import ConfirmDialog from '../../../../shared/ui/components/ConfirmDialog';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

const AdminManagers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Confirmation state
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: ''
    });

    const loadUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await adminService.getUsers();
            // Filter only admins for this view, or show all and highlight admins
            setUsers(data || []);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load users.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleOpenDialog = () => {
        setFormData({ email: '', password: '', confirmPassword: '' });
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
    };

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setIsSubmitting(true);
        setError('');
        try {
            await adminService.createAdmin({
                email: formData.email,
                password: formData.password,
                role: 'Admin'
            });
            setSuccess('Admin account created successfully!');
            handleCloseDialog();
            loadUsers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to create admin account.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteClick = (user) => {
        setUserToDelete(user);
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!userToDelete) return;
        try {
            setError('');
            await adminService.deleteStudent(userToDelete.id);
            setSuccess(`User account for ${userToDelete.email} has been removed.`);
            loadUsers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to delete user.'));
        } finally {
            setConfirmOpen(false);
            setUserToDelete(null);
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" fontWeight={800} gutterBottom>
                        User Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Manage administrative access and system users.
                    </Typography>
                </Box>
                <Stack direction="row" spacing={2}>
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={loadUsers}
                        disabled={loading}
                    >
                        Refresh
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<PersonAddIcon />}
                        onClick={handleOpenDialog}
                    >
                        Add Admin
                    </Button>
                </Stack>
            </Box>

            <ErrorMessage message={error} onDismiss={() => setError('')} />
            <ErrorMessage message={success} type="success" onDismiss={() => setSuccess('')} />

            <ConfirmDialog
                open={confirmOpen}
                title="Delete User Account"
                content={`Are you sure you want to permanently delete the account for ${userToDelete?.email}? This action cannot be undone.`}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                confirmText="Delete Account"
            />

            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'background.default' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                                    <CircularProgress size={32} />
                                    <Typography variant="body2" sx={{ mt: 2 }} color="text.secondary">
                                        Loading users...
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No users found.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                                <TableRow key={user.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: user.role === 'Admin' ? 'error.light' : 'primary.light', width: 32, height: 32 }}>
                                                {user.email[0].toUpperCase()}
                                            </Avatar>
                                            <Typography variant="body2" fontWeight={600}>
                                                {user.email}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={user.role}
                                            size="small"
                                            color={user.role === 'Admin' ? 'error' : 'primary'}
                                            variant="outlined"
                                            icon={user.role === 'Admin' ? <AdminPanelSettingsIcon sx={{ fontSize: '1rem !important' }} /> : null}
                                            sx={{ fontWeight: 600 }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip label="Active" size="small" color="success" variant="soft" />
                                    </TableCell>
                                    <TableCell align="right">
                                        {/* Don't allow deleting self for safety, though we don't have current user ID here easily */}
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => handleDeleteClick(user)}
                                            title="Delete User"
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Create Admin Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ fontWeight: 800 }}>Create Admin Account</DialogTitle>
                <form onSubmit={handleCreateAdmin}>
                    <DialogContent>
                        <Stack spacing={3} sx={{ mt: 1 }}>
                            <Alert severity="info" sx={{ borderRadius: 2 }}>
                                New admin accounts are immediately active and verified.
                            </Alert>
                            <TextField
                                name="email"
                                label="Email Address"
                                type="email"
                                fullWidth
                                required
                                value={formData.email}
                                onChange={handleFormChange}
                                variant="outlined"
                            />
                            <TextField
                                name="password"
                                label="Password"
                                type="password"
                                fullWidth
                                required
                                value={formData.password}
                                onChange={handleFormChange}
                                variant="outlined"
                            />
                            <TextField
                                name="confirmPassword"
                                label="Confirm Password"
                                type="password"
                                fullWidth
                                required
                                value={formData.confirmPassword}
                                onChange={handleFormChange}
                                variant="outlined"
                            />
                        </Stack>
                    </DialogContent>
                    <DialogActions sx={{ p: 3, pt: 0 }}>
                        <Button onClick={handleCloseDialog} disabled={isSubmitting}>Cancel</Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSubmitting}
                            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <PersonAddIcon />}
                        >
                            {isSubmitting ? 'Creating...' : 'Create Admin'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Container>
    );
};

export default AdminManagers;
