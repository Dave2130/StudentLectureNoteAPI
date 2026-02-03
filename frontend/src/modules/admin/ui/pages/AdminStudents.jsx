import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Stack,
    IconButton,
    Chip,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    ListItemIcon,
    Tooltip,
    Divider,
    InputAdornment,
    Pagination
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import RefreshIcon from '@mui/icons-material/Refresh';
import HistoryIcon from '@mui/icons-material/History';
import ArticleIcon from '@mui/icons-material/Article';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';

import { adminService } from '../../services/admin.service';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import ConfirmDialog from '../../../../shared/ui/components/ConfirmDialog';
import DocumentViewer from '../../../../shared/ui/components/DocumentViewer';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

const AdminStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showCreate, setShowCreate] = useState(false);

    // Pagination & Search state
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const PAGE_SIZE = 10;

    // Create Form State
    const [newData, setNewData] = useState({ email: '', password: '' });

    // Activity Modal State
    const [activityOpen, setActivityOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentDocuments, setStudentDocuments] = useState([]);
    const [activityLoading, setActivityLoading] = useState(false);

    // Document Viewer State
    const [viewerOpen, setViewerOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);

    // Confirmation State
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [studentToDelete, setStudentToDelete] = useState(null);

    useEffect(() => {
        loadStudents();
    }, [page]);

    const loadStudents = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await adminService.getStudents(page, PAGE_SIZE, searchTerm);

            if (data.items) {
                setStudents(data.items);
                setTotalPages(Number(data.totalPages) || 1);
            } else {
                setStudents(data);
                setTotalPages(1);
            }
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load students'));
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        if (page === 1) {
            loadStudents();
        } else {
            setPage(1);
        }
    };

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') handleSearch();
    };

    const handlePageChange = (event, value) => {
        setPage(value);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            setError('');
            await adminService.createStudent(newData);
            setShowCreate(false);
            setNewData({ email: '', password: '' });
            setSuccess('Student account created successfully!');
            await loadStudents();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to create student'));
        }
    };

    const handleViewActivity = async (student) => {
        setSelectedStudent(student);
        setActivityOpen(true);
        setActivityLoading(true);
        setStudentDocuments([]);

        try {
            const docs = await adminService.getUserActivity(student.id);
            setStudentDocuments(docs);
        } catch (err) {
            console.error('Failed to load activity:', err);
            // Non-blocking error, just show empty list
        } finally {
            setActivityLoading(false);
        }
    };

    const handleCloseActivity = () => {
        setActivityOpen(false);
        setSelectedStudent(null);
        setStudentDocuments([]);
    };

    const handleViewDocument = (doc) => {
        setSelectedDocument(doc);
        setViewerOpen(true);
    };

    const handleDeleteClick = (student) => {
        setStudentToDelete(student);
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!studentToDelete) return;
        try {
            setError('');
            await adminService.deleteStudent(studentToDelete.id);
            setSuccess(`Student account for ${studentToDelete.email} has been removed.`);
            loadStudents();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to delete student account.'));
        } finally {
            setConfirmOpen(false);
            setStudentToDelete(null);
        }
    };

    const clearError = () => setError('');
    const clearSuccess = () => setSuccess('');

    return (
        <Box>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" fontWeight={700}>
                        Student Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Create and manage academic student accounts.
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                    <IconButton onClick={() => loadStudents()} disabled={loading} title="Refresh List">
                        <RefreshIcon />
                    </IconButton>
                    <Button
                        variant={showCreate ? "outlined" : "contained"}
                        startIcon={<AddIcon />}
                        onClick={() => setShowCreate(!showCreate)}
                        color={showCreate ? "secondary" : "primary"}
                    >
                        {showCreate ? 'Cancel' : 'Add New Student'}
                    </Button>
                </Stack>
            </Box>

            {!showCreate && (
                <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
                    <TextField
                        size="small"
                        placeholder="Search students by name, email, or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={handleSearchKeyPress}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon color="action" />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ width: 350, bgcolor: 'background.paper' }}
                    />
                    <Button variant="contained" onClick={handleSearch}>Search</Button>
                </Box>
            )}

            <ErrorMessage message={error} type="error" onDismiss={clearError} />
            <ErrorMessage message={success} type="success" onDismiss={clearSuccess} />

            <ConfirmDialog
                open={confirmOpen}
                title="Delete Student Account"
                content={`Are you sure you want to permanently delete the student account for ${studentToDelete?.fullName || studentToDelete?.email}? All associated data for this user will remain in system logs but their access will be revoked.`}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                confirmText="Delete Student"
            />

            {showCreate && (
                <Card sx={{ mb: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }} elevation={0}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PersonAddIcon color="primary" /> Create Student Account
                        </Typography>
                        <Box component="form" onSubmit={handleCreate} sx={{ mt: 2 }}>
                            <Grid container spacing={3}>
                                <Grid size={{ xs: 12, sm: 5 }}>
                                    <TextField
                                        fullWidth
                                        label="Email Address"
                                        type="email"
                                        value={newData.email}
                                        onChange={(e) => setNewData({ ...newData, email: e.target.value })}
                                        required
                                        placeholder="student@university.edu"
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 5 }}>
                                    <TextField
                                        fullWidth
                                        label="Initial Password"
                                        type="password"
                                        value={newData.password}
                                        onChange={(e) => setNewData({ ...newData, password: e.target.value })}
                                        required
                                        placeholder="Minimum 8 characters"
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex' }}>
                                    <Button
                                        fullWidth
                                        type="submit"
                                        variant="contained"
                                        size="large"
                                        sx={{ borderRadius: 2 }}
                                    >
                                        Create
                                    </Button>
                                </Grid>
                            </Grid>
                        </Box>
                    </CardContent>
                </Card>
            )}

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 3, overflow: 'hidden' }} elevation={0} variant="outlined">
                    <Table>
                        <TableHead sx={{ bgcolor: 'secondary.light' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700 }}>Student Name</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Student ID</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Student Email</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {students.length > 0 ? (
                                students.map(student => (
                                    <TableRow key={student.id} hover>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {student.fullName || 'N/A'}
                                        </TableCell>
                                        <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary', fontSize: '0.85rem' }}>
                                            {student.studentId || 'N/A'}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>
                                            {student.email}
                                        </TableCell>
                                        <TableCell>
                                            <Chip label="Active" size="small" color="success" variant="soft" sx={{ fontWeight: 600 }} />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    color="primary"
                                                    startIcon={<HistoryIcon />}
                                                    onClick={() => handleViewActivity(student)}
                                                    sx={{ borderRadius: 2 }}
                                                >
                                                    Activity
                                                </Button>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDeleteClick(student)}
                                                    title="Delete Student"
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                        <Typography color="text.secondary">
                                            No student accounts found in the system.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && !loading && (
                <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
                    <Pagination
                        count={totalPages}
                        page={page}
                        onChange={handlePageChange}
                        color="primary"
                        showFirstButton
                        showLastButton
                    />
                </Box>
            )}

            {/* Activity Modal */}
            <Dialog
                open={activityOpen}
                onClose={handleCloseActivity}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                    <Box>
                        Student Activity
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 400 }}>
                            {selectedStudent?.email}
                        </Typography>
                    </Box>
                    <IconButton onClick={handleCloseActivity} size="small">
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ minHeight: '300px', p: 0 }}>
                    {activityLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        studentDocuments.length > 0 ? (
                            <List sx={{ pt: 0 }}>
                                {studentDocuments.map((doc, index) => (
                                    <div key={doc.id}>
                                        <ListItem
                                            disablePadding
                                            secondaryAction={
                                                <Button
                                                    size="small"
                                                    startIcon={<VisibilityIcon />}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        e.currentTarget.blur();
                                                        handleViewDocument(doc);
                                                    }}
                                                >
                                                    View
                                                </Button>
                                            }
                                        >
                                            <ListItemButton
                                                onClick={() => handleViewDocument(doc)}
                                            >
                                                <ListItemIcon>
                                                    <ArticleIcon color="primary" />
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={doc.title}
                                                    secondary={
                                                        <>
                                                            <Typography component="span" variant="caption" color="text.primary">
                                                                {new Date(doc.uploadedAt).toLocaleString()}
                                                            </Typography>
                                                            {" — "}
                                                            {doc.courseName || 'Uncategorized'}
                                                        </>
                                                    }
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                        {index < studentDocuments.length - 1 && <Divider component="li" />}
                                    </div>
                                ))}
                            </List>
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '300px', opacity: 0.6 }}>
                                <HistoryIcon sx={{ fontSize: 48, mb: 2, color: 'text.secondary' }} />
                                <Typography color="text.secondary">No activity found for this student.</Typography>
                            </Box>
                        )
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={handleCloseActivity}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Document Viewer Modal */}
            <DocumentViewer
                document={selectedDocument}
                open={viewerOpen}
                onClose={() => setViewerOpen(false)}
            />
        </Box>
    );
};

export default AdminStudents;
