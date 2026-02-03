import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    IconButton,
    Chip,
    Stack,
    CircularProgress,
    Divider,
    Paper,

    Tooltip,
    Pagination
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { documentService, schoolService, courseService } from '../../../../services/api';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import DocumentViewer from '../../../../shared/ui/components/DocumentViewer';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';
import { useAuth } from '../../../../shared/contexts/AuthContext';

const BrowseDocuments = () => {
    const { user } = useAuth();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Reference data
    const [schools, setSchools] = useState([]);
    const [courses, setCourses] = useState([]);

    // Filter State
    const [filters, setFilters] = useState({
        schoolId: '',
        courseId: '',
        year: '',
        semester: '',
        noteType: '',
        keyword: ''
    });
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination state
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const PAGE_SIZE = 9;

    // Document Viewer state
    const [viewerOpen, setViewerOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);

    useEffect(() => {
        loadSchools();
        loadBrowseDocuments();
    }, []);

    useEffect(() => {
        loadBrowseDocuments();
    }, [filters, page]);

    useEffect(() => {
        if (filters.schoolId) {
            loadCoursesForFilter(filters.schoolId);
        } else {
            setCourses([]);
        }
    }, [filters.schoolId]);

    const loadSchools = async () => {
        try {
            const data = await schoolService.getAll();
            setSchools(data);
        } catch (err) {
            console.error('Failed to load schools:', err);
        }
    };

    const loadCoursesForFilter = async (schoolId) => {
        try {
            const data = await courseService.getBySchool(schoolId);
            setCourses(data);
        } catch (err) {
            console.error('Failed to load courses:', err);
        }
    };

    const loadBrowseDocuments = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await documentService.browse(
                filters.schoolId || null,
                filters.courseId || null,
                filters.year || null,
                filters.semester || null,
                filters.noteType || null,
                filters.keyword || null,
                page,
                PAGE_SIZE
            );

            // Check if response is paged (has items property) or plain array (legacy/fallback)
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
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        if (name === 'keyword') {
            setSearchTerm(value);
        } else {
            setFilters(prev => ({
                ...prev,
                [name]: value,
                ...(name === 'schoolId' ? { courseId: '' } : {})
            }));
        }
        setPage(1); // Reset to first page on filter change
    };

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        setFilters(prev => ({ ...prev, keyword: searchTerm }));
        setPage(1);
    };

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const handleClearFilters = () => {
        setSearchTerm('');
        setFilters({
            schoolId: '',
            courseId: '',
            year: '',
            semester: '',
            noteType: '',
            keyword: ''
        });
        setPage(1);
    };

    const handlePageChange = (event, value) => {
        setPage(value);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleView = (doc) => {
        setSelectedDocument(doc);
        setViewerOpen(true);
    };

    const handleDownload = async (doc) => {
        try {
            const blob = await documentService.download(doc.id);
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', doc.fileName || 'download');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            setSuccess('Download started!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to download file'));
        }
    };

    const clearError = () => setError('');
    const clearSuccess = () => setSuccess('');

    return (
        <Box sx={{ py: 0 }}>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom sx={{ color: 'text.primary', letterSpacing: '-0.02em' }}>
                    Browse
                </Typography>

            </Box>

            <ErrorMessage message={error} type="error" onDismiss={clearError} />
            <ErrorMessage message={success} type="success" onDismiss={clearSuccess} />

            <Paper sx={{ p: 3, mb: 4, bgcolor: 'background.paper', borderRadius: 4, border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                <Stack spacing={3}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid size={{ xs: 12, md: 7 }}>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    placeholder="Search by note title or summary..."
                                    name="keyword"
                                    value={searchTerm}
                                    onChange={handleFilterChange}
                                    onKeyPress={handleSearchKeyPress}
                                    InputProps={{
                                        startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
                                    }}
                                    sx={{ bgcolor: 'background.default', borderRadius: 2 }}
                                />
                                <Button
                                    variant="contained"
                                    onClick={handleSearch}
                                    sx={{ px: 4, borderRadius: 2 }}
                                >
                                    Search
                                </Button>
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 5 }} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                            <Button
                                variant="text"
                                color="secondary"
                                onClick={handleClearFilters}
                                startIcon={<FilterListIcon />}
                                sx={{ fontWeight: 600 }}
                            >
                                Clear All Filters
                            </Button>
                        </Grid>
                    </Grid>

                    <Divider />

                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 3 }}>
                            <FormControl fullWidth size="small" sx={{ minWidth: 150 }}>
                                <InputLabel>School</InputLabel>
                                <Select name="schoolId" value={filters.schoolId} onChange={handleFilterChange} label="School">
                                    <MenuItem value="">All Schools</MenuItem>
                                    {schools.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 3 }}>
                            <FormControl fullWidth size="small" disabled={!filters.schoolId} sx={{ minWidth: 150 }}>
                                <InputLabel>Course</InputLabel>
                                <Select name="courseId" value={filters.courseId} onChange={handleFilterChange} label="Course">
                                    <MenuItem value="">All Courses</MenuItem>
                                    {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 2 }}>
                            <FormControl fullWidth size="small" sx={{ minWidth: 120 }}>
                                <InputLabel>Year</InputLabel>
                                <Select name="year" value={filters.year} onChange={handleFilterChange} label="Year">
                                    <MenuItem value="">All Years</MenuItem>
                                    {[1, 2, 3, 4, 5, 6].map(y => <MenuItem key={y} value={y}>Year {y}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 2 }}>
                            <FormControl fullWidth size="small" sx={{ minWidth: 120 }}>
                                <InputLabel>Semester</InputLabel>
                                <Select name="semester" value={filters.semester} onChange={handleFilterChange} label="Semester">
                                    <MenuItem value="">All Semesters</MenuItem>
                                    <MenuItem value="1">Semester 1</MenuItem>
                                    <MenuItem value="2">Semester 2</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 2 }}>
                            <FormControl fullWidth size="small" sx={{ minWidth: 120 }}>
                                <InputLabel>Type</InputLabel>
                                <Select name="noteType" value={filters.noteType} onChange={handleFilterChange} label="Type">
                                    <MenuItem value="">All Types</MenuItem>
                                    <MenuItem value="Lecture Note">Lecture Note</MenuItem>
                                    <MenuItem value="Assignment">Assignment</MenuItem>
                                    <MenuItem value="Past Paper">Past Paper</MenuItem>
                                    <MenuItem value="Practical/Lab">Practical/Lab</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </Stack>
            </Paper>

            {loading ? (
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '40vh',
                    gap: 2
                }}>
                    <CircularProgress size={48} thickness={4} color="primary" />
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        Curating notes...
                    </Typography>
                </Box>
            ) : (
                <Box>
                    {documents.length > 0 ? (
                        <Grid container spacing={3}>
                            {documents.map(doc => (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={doc.id}>
                                    <Card sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderRadius: 4,
                                        transition: '0.2s',
                                        '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 },
                                        ...(doc.uploadedById === user?.id && {
                                            border: '1px solid',
                                            borderColor: 'info.main',
                                            bgcolor: 'info.50'
                                        })
                                    }}>
                                        <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                                                <Chip label={doc.noteType || 'Note'} size="small" color="primary" variant="soft" sx={{ fontWeight: 600 }} />
                                                <Typography variant="caption" color="text.secondary">
                                                    {new Date(doc.uploadedAt).toLocaleDateString()}
                                                </Typography>
                                            </Stack>
                                            <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '3.6em' }}>
                                                {doc.title}
                                            </Typography>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.primary" fontWeight={600}>{doc.schoolName || 'General'}</Typography>
                                                <Typography variant="body2" color="text.secondary">{doc.courseName || 'Misc'}</Typography>
                                            </Box>
                                            <Stack direction="row" spacing={1} mb={2}>
                                                <Chip label={`Year ${doc.academicYear}`} size="small" variant="outlined" />
                                                {doc.semester && <Chip label={`Sem ${doc.semester}`} size="small" variant="outlined" />}
                                            </Stack>
                                            <Divider sx={{ my: 1.5 }} />
                                            <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                                                Uploaded by <strong>{doc.uploadedById === user?.id ? 'You' : (doc.uploadedByName || 'Anonymous')}</strong>
                                                {doc.uploadedById === user?.id && (
                                                    <Chip
                                                        label="My Note"
                                                        size="small"
                                                        color="info"
                                                        variant="outlined"
                                                        sx={{ ml: 1, height: 20, fontSize: '0.65rem' }}
                                                    />
                                                )}
                                            </Typography>
                                        </CardContent>
                                        <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                startIcon={<VisibilityIcon />}
                                                onClick={() => handleView(doc)}
                                                sx={{ borderRadius: 2 }}
                                            >
                                                View
                                            </Button>
                                            <Tooltip title="Download">
                                                <IconButton
                                                    onClick={() => handleDownload(doc)}
                                                    sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                                                >
                                                    <DownloadIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    ) : (
                        <Paper sx={{ textAlign: 'center', py: 10, px: 2, borderRadius: 4, border: '2px dashed', borderColor: 'divider', bgcolor: 'transparent' }}>
                            <Typography color="text.secondary">
                                No notes found matching your filters.
                            </Typography>
                        </Paper>
                    )}

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'center' }}>
                            <Pagination
                                count={totalPages}
                                page={page}
                                onChange={handlePageChange}
                                color="primary"
                                size="large"
                                shape="rounded"
                            />
                        </Box>
                    )}
                </Box>
            )}

            {/* Document Viewer Modal */}
            <DocumentViewer
                document={selectedDocument}
                open={viewerOpen}
                onClose={() => setViewerOpen(false)}
            />
        </Box>
    );
};

export default BrowseDocuments;
