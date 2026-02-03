import { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Chip,
    Stack,
    Tooltip,
    CircularProgress,
    Button,
    Divider,
    TextField,
    InputAdornment,
    Pagination,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import FilterListIcon from '@mui/icons-material/FilterList';
import RefreshIcon from '@mui/icons-material/Refresh';

import { schoolService, documentService, courseService } from '../../../../services/api';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import ConfirmDialog from '../../../../shared/ui/components/ConfirmDialog';
import DocumentViewer from '../../../../shared/ui/components/DocumentViewer';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

/**
 * AdminDocuments - Optimized document moderation page
 * Uses an "Applied Filters" pattern to minimize API calls and prevent layout shifts
 */
const AdminDocuments = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Pagination State
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const PAGE_SIZE = 10;

    // Filter Source Data
    const [schools, setSchools] = useState([]);
    const [courses, setCourses] = useState([]);

    // Filter State (Staged - only changes in UI)
    const [stagedFilters, setStagedFilters] = useState({
        searchTerm: '',
        schoolId: '',
        courseId: '',
        year: '',
        semester: '',
        noteType: ''
    });

    // Filter State (Applied - used for API calls)
    const [appliedFilters, setAppliedFilters] = useState({
        searchTerm: '',
        schoolId: '',
        courseId: '',
        year: '',
        semester: '',
        noteType: ''
    });

    // Document Viewer state
    const [viewerOpen, setViewerOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);

    // Confirmation Dialog State
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [documentToDelete, setDocumentToDelete] = useState(null);

    // Initial Load - Schools only
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const schoolData = await schoolService.getAll();
                setSchools(schoolData || []);
            } catch (err) {
                console.error('Failed to load initial metadata', err);
            }
        };
        fetchInitialData();
    }, []);

    // Load Courses when staged school changes
    useEffect(() => {
        if (stagedFilters.schoolId) {
            const fetchCourses = async () => {
                try {
                    const data = await courseService.getBySchool(stagedFilters.schoolId);
                    setCourses(data || []);
                } catch (err) {
                    console.error('Failed to load courses', err);
                }
            };
            fetchCourses();
        } else {
            setCourses([]);
            setStagedFilters(prev => ({ ...prev, courseId: '' }));
        }
    }, [stagedFilters.schoolId]);

    // Data Loading Core
    const loadDocuments = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            // Explicitly "asking for the right data" by using paged retrieval with filters
            const data = await documentService.getAllAdmin(
                page,
                PAGE_SIZE,
                appliedFilters.searchTerm,
                appliedFilters.schoolId || null,
                appliedFilters.courseId || null,
                appliedFilters.year || null,
                appliedFilters.semester || null,
                appliedFilters.noteType || null
            );

            if (data.items) {
                setDocuments(data.items);
                setTotalPages(Number(data.totalPages) || 1);
            } else {
                setDocuments(data);
                setTotalPages(1);
            }
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load documents'));
        } finally {
            setLoading(false);
        }
    }, [page, appliedFilters]);

    // Trigger load when page or applied filters change
    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    // UI Trigger - Apply all current staged filters
    const handleApplyFilters = (e) => {
        if (e) e.preventDefault();
        setAppliedFilters({ ...stagedFilters });
        setPage(1); // Selection always goes back to first page
    };

    const handleClearFilters = () => {
        const cleared = {
            searchTerm: '',
            schoolId: '',
            courseId: '',
            year: '',
            semester: '',
            noteType: ''
        };
        setStagedFilters(cleared);
        setAppliedFilters(cleared);
        setPage(1);
    };

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') handleApplyFilters();
    };

    const handlePageChange = (event, value) => {
        setPage(value);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleView = (doc) => {
        setSelectedDocument(doc);
        setViewerOpen(true);
    };

    const handleCloseViewer = () => {
        setViewerOpen(false);
        setSelectedDocument(null);
    };

    const handleDeleteClick = (id) => {
        setDocumentToDelete(documents.find(d => d.id === id));
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!documentToDelete) return;
        try {
            setError('');
            await documentService.deleteAdmin(documentToDelete.id);
            setDocuments(documents.filter(doc => doc.id !== documentToDelete.id));
            setSuccess('Document removed successfully.');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to delete document'));
        } finally {
            setConfirmOpen(false);
            setDocumentToDelete(null);
        }
    };

    const clearError = () => setError('');
    const clearSuccess = () => setSuccess('');

    return (
        <Box>
            {/* Header Section */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="h4" fontWeight={800} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <AdminPanelSettingsIcon fontSize="large" color="primary" /> Global Moderation
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Audit and manage all active academic resources on the platform.
                    </Typography>
                </Box>
                <Tooltip title="Refresh Current View">
                    <span>
                        <Button
                            startIcon={<RefreshIcon />}
                            onClick={loadDocuments}
                            size="small"
                            disabled={loading}
                        >
                            Refresh
                        </Button>
                    </span>
                </Tooltip>
            </Box>

            {/* Optimized Filter Toolbar */}
            <Paper sx={{ mb: 3, p: 2, borderRadius: 3 }} elevation={0} variant="outlined">
                <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
                    <TextField
                        size="small"
                        placeholder="Search title..."
                        value={stagedFilters.searchTerm}
                        onChange={(e) => setStagedFilters({ ...stagedFilters, searchTerm: e.target.value })}
                        onKeyPress={handleSearchKeyPress}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" color="action" />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ width: 220, bgcolor: 'background.paper' }}
                    />

                    <FormControl size="small" sx={{ minWidth: 180 }}>
                        <InputLabel id="school-filter-label">School</InputLabel>
                        <Select
                            labelId="school-filter-label"
                            id="school-filter"
                            value={stagedFilters.schoolId}
                            label="School"
                            onChange={(e) => setStagedFilters({ ...stagedFilters, schoolId: e.target.value, courseId: '' })}
                        >
                            <MenuItem value=""><em>All Schools</em></MenuItem>
                            {schools.map((school) => (
                                <MenuItem key={school.id} value={school.id}>{school.name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 180 }} disabled={!stagedFilters.schoolId}>
                        <InputLabel id="course-filter-label">Course</InputLabel>
                        <Select
                            labelId="course-filter-label"
                            id="course-filter"
                            value={stagedFilters.courseId}
                            label="Course"
                            onChange={(e) => setStagedFilters({ ...stagedFilters, courseId: e.target.value })}
                        >
                            <MenuItem value=""><em>All Courses</em></MenuItem>
                            {courses.map((course) => (
                                <MenuItem key={course.id} value={course.id}>{course.title}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 140 }}>
                        <InputLabel id="year-filter-label">Year</InputLabel>
                        <Select
                            labelId="year-filter-label"
                            id="year-filter"
                            value={stagedFilters.year}
                            label="Year"
                            onChange={(e) => setStagedFilters({ ...stagedFilters, year: e.target.value })}
                        >
                            <MenuItem value=""><em>All Years</em></MenuItem>
                            {[1, 2, 3, 4, 5, 6].map((yr) => (
                                <MenuItem key={yr} value={yr}>Year {yr}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 140 }}>
                        <InputLabel id="semester-filter-label">Semester</InputLabel>
                        <Select
                            labelId="semester-filter-label"
                            id="semester-filter"
                            value={stagedFilters.semester}
                            label="Semester"
                            onChange={(e) => setStagedFilters({ ...stagedFilters, semester: e.target.value })}
                        >
                            <MenuItem value=""><em>All Semesters</em></MenuItem>
                            {[1, 2, 3].map((sem) => (
                                <MenuItem key={sem} value={sem}>Sem {sem}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 140 }}>
                        <InputLabel id="note-type-filter-label">Type</InputLabel>
                        <Select
                            labelId="note-type-filter-label"
                            id="note-type-filter"
                            value={stagedFilters.noteType}
                            label="Type"
                            onChange={(e) => setStagedFilters({ ...stagedFilters, noteType: e.target.value })}
                        >
                            <MenuItem value=""><em>All Types</em></MenuItem>
                            {['Lecture Note', 'Assignment', 'Exam Prep', 'Textbook', 'Research Paper', 'Other'].map((type) => (
                                <MenuItem key={type} value={type}>{type}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Stack direction="row" spacing={1}>
                        <Button
                            variant="contained"
                            onClick={handleApplyFilters}
                            startIcon={<FilterListIcon />}
                            disableElevation
                            disabled={loading}
                        >
                            Filter
                        </Button>

                        {(appliedFilters.schoolId || appliedFilters.courseId || appliedFilters.year || appliedFilters.semester || appliedFilters.noteType || appliedFilters.searchTerm || stagedFilters.schoolId || stagedFilters.courseId || stagedFilters.year || stagedFilters.semester || stagedFilters.noteType || stagedFilters.searchTerm) && (
                            <Button
                                variant="text"
                                color="error"
                                onClick={handleClearFilters}
                                size="small"
                                disabled={loading}
                            >
                                Reset
                            </Button>
                        )}
                    </Stack>
                </Stack>
            </Paper>

            <ErrorMessage message={error} type="error" onDismiss={clearError} />
            <ErrorMessage message={success} type="success" onDismiss={clearSuccess} />

            {/* Table Section */}
            <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: 'hidden' }} elevation={0} variant="outlined">
                {loading && (
                    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
                        <CircularProgress />
                    </Box>
                )}
                <Table sx={{ minWidth: 800 }}>
                    <TableHead sx={{ bgcolor: 'secondary.light' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Document Source</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Contributor</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Classification</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Attributes</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Uploaded</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {documents.length > 0 ? (
                            documents.map(doc => (
                                <TableRow key={doc.id} hover>
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Typography variant="subtitle2" fontWeight={700}>{doc.title}</Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                                {doc.fileName}
                                            </Typography>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={500}>{doc.uploadedByName || 'System'}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Stack>
                                            <Typography variant="body2" fontWeight={600}>{doc.schoolName || '-'}</Typography>
                                            <Typography variant="caption" color="text.secondary">{doc.courseName || '-'}</Typography>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={0.5}>
                                            <Chip label={`Y${doc.academicYear}`} size="small" variant="outlined" />
                                            {doc.semester && <Chip label={`S${doc.semester}`} size="small" variant="outlined" color="primary" />}
                                            {doc.noteType && <Chip label={doc.noteType} size="small" sx={{ bgcolor: 'transparent', fontWeight: 600 }} />}
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="caption" color="text.secondary">
                                            {new Date(doc.uploadedAt).toLocaleDateString()}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                                            <Tooltip title="View Document">
                                                <Box
                                                    onClick={() => handleView(doc)}
                                                    sx={{
                                                        display: 'flex',
                                                        flexDirection: 'row',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        border: '1px solid #ccc',
                                                        borderRadius: '10px',
                                                        padding: '5px',
                                                        paddingLeft: '10px',
                                                        gap: 1,
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    <Typography>View</Typography>
                                                    <IconButton
                                                        size="small"
                                                        sx={{ width: '50px', borderRadius: '5px' }}
                                                        color="primary"
                                                    >
                                                        <VisibilityIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </Tooltip>
                                            <Tooltip title="Delete Permanently">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDeleteClick(doc.id)}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
                                    <Typography color="text.secondary">No academic resources found matching those criteria.</Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Pagination Controls */}
            {totalPages > 1 && (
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

            {/* Modals */}
            <ConfirmDialog
                open={confirmOpen}
                title="Permanently Delete Document"
                content={`As an Admin, you are about to permanently delete "${documentToDelete?.title}". This cannot be undone. Continue?`}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                confirmText="Delete Permanently"
                confirmColor="error"
            />

            <DocumentViewer
                document={selectedDocument}
                open={viewerOpen}
                onClose={handleCloseViewer}
            />
        </Box>
    );
};

export default AdminDocuments;
