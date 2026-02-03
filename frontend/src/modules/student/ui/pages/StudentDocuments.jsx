import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Tabs,
    Tab,
    Card,
    CardContent,
    Grid,
    TextField,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Chip,
    Stack,
    CircularProgress,
    Divider,
    Pagination
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterList';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import NotesIcon from '@mui/icons-material/Notes';

import { documentService, schoolService, courseService } from '../../../../services/api';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import ConfirmDialog from '../../../../shared/ui/components/ConfirmDialog';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

const StudentDocuments = () => {
    const [activeTab, setActiveTab] = useState(0); // 0 for 'my', 1 for 'browse'
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Reference data
    const [schools, setSchools] = useState([]);
    const [courses, setCourses] = useState([]);

    // Upload State
    const [showUpload, setShowUpload] = useState(false);
    const [uploadData, setUploadData] = useState({
        title: '',
        file: null,
        schoolId: '',
        courseId: '',
        academicYear: '',
        semester: '',
        noteType: ''
    });

    // Filter State (for browse)
    const [filters, setFilters] = useState({
        schoolId: '',
        courseId: '',
        year: '',
        semester: '',
        noteType: '',
        keyword: ''
    });
    const [searchTerm, setSearchTerm] = useState('');

    // Confirmation Dialog State
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [documentToDelete, setDocumentToDelete] = useState(null);

    useEffect(() => {
        loadSchools();
    }, []);

    useEffect(() => {
        if (activeTab === 0) {
            loadMyDocuments();
        } else {
            loadBrowseDocuments();
        }
    }, [activeTab, filters, page]);

    useEffect(() => {
        if (uploadData.schoolId) {
            loadCoursesForUpload(uploadData.schoolId);
        }
    }, [uploadData.schoolId]);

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

    const loadCoursesForUpload = async (schoolId) => {
        try {
            const data = await courseService.getBySchool(schoolId);
            setCourses(data);
        } catch (err) {
            console.error('Failed to load courses:', err);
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

    const loadMyDocuments = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await documentService.getMy();
            setDocuments(data);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load your documents'));
        } finally {
            setLoading(false);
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

            if (data.items) {
                setDocuments(data.items);
                setTotalPages(data.totalPages);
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

    const handleUploadChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'file') {
            setUploadData(prev => ({ ...prev, file: files[0] }));
        } else {
            setUploadData(prev => ({
                ...prev,
                [name]: value,
                ...(name === 'schoolId' ? { courseId: '' } : {})
            }));
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!uploadData.file || !uploadData.title) return;

        try {
            setUploading(true);
            setError('');
            await documentService.upload(
                uploadData.title,
                uploadData.file,
                uploadData.schoolId || null,
                uploadData.courseId || null,
                uploadData.academicYear || null,
                uploadData.semester || null,
                uploadData.noteType || null
            );

            setUploadData({ title: '', file: null, schoolId: '', courseId: '', academicYear: '', semester: '', noteType: '' });
            setShowUpload(false);
            setSuccess('Document uploaded successfully!');
            await loadMyDocuments();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to upload document'));
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteClick = (doc) => {
        setDocumentToDelete(doc);
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!documentToDelete) return;

        try {
            setError('');
            await documentService.delete(documentToDelete.id);
            setDocuments(documents.filter(doc => doc.id !== documentToDelete.id));
            setSuccess('Document deleted successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to delete document'));
        } finally {
            setConfirmOpen(false);
            setDocumentToDelete(null);
        }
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
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to download file'));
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
            setPage(1);
        }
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

    const clearError = () => setError('');
    const clearSuccess = () => setSuccess('');

    return (
        <Box sx={{ py: 4 }}>
            <Box sx={{ mb: 6, textAlign: 'center' }}>


                <Box sx={{ display: 'flex', justifyContent: 'center', borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs
                        value={activeTab}
                        onChange={(e, v) => setActiveTab(v)}
                        aria-label="document tabs"
                        sx={{
                            '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' }
                        }}
                    >
                        <Tab label="My Notes" icon={<NotesIcon fontSize="small" />} iconPosition="start" sx={{ px: 4, fontWeight: 700, textTransform: 'none' }} />
                        <Tab label="Browse All Notes" icon={<SearchIcon fontSize="small" />} iconPosition="start" sx={{ px: 4, fontWeight: 700, textTransform: 'none' }} />
                    </Tabs>
                </Box>
            </Box>

            <ErrorMessage message={error} type="error" onDismiss={clearError} />
            <ErrorMessage message={success} type="success" onDismiss={clearSuccess} />

            <ConfirmDialog
                open={confirmOpen}
                title="Delete Document"
                content={`Are you sure you want to delete "${documentToDelete?.title}"? This action cannot be undone.`}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                confirmText="Delete"
                confirmColor="error"
            />

            {activeTab === 0 && (
                <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h5" fontWeight={700}>My Lecture Notes</Typography>
                        <Button
                            variant={showUpload ? "outlined" : "contained"}
                            color={showUpload ? "secondary" : "primary"}
                            onClick={() => setShowUpload(!showUpload)}
                            startIcon={showUpload ? null : <AddIcon />}
                        >
                            {showUpload ? 'Cancel' : 'Upload New Note'}
                        </Button>
                    </Box>

                    {showUpload && (
                        <Card sx={{ mb: 4, bgcolor: 'background.paper', borderRadius: 3 }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" gutterBottom fontWeight={600}>Upload Document</Typography>
                                <form onSubmit={handleUpload}>
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Title *"
                                                name="title"
                                                value={uploadData.title}
                                                onChange={handleUploadChange}
                                                required
                                                placeholder="e.g. Week 1 - Intro to CS"
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <Button
                                                variant="outlined"
                                                component="label"
                                                fullWidth
                                                startIcon={<CloudUploadIcon />}
                                                sx={{ height: '56px' }}
                                            >
                                                {uploadData.file ? uploadData.file.name : 'Upload File *'}
                                                <input
                                                    type="file"
                                                    name="file"
                                                    hidden
                                                    onChange={handleUploadChange}
                                                    required
                                                />
                                            </Button>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth sx={{ minWidth: { xs: '100%', sm: 200 } }}>
                                                <InputLabel>School</InputLabel>
                                                <Select
                                                    name="schoolId"
                                                    value={uploadData.schoolId}
                                                    onChange={handleUploadChange}
                                                    label="School"
                                                >
                                                    <MenuItem value=""><em>Select school...</em></MenuItem>
                                                    {schools.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth disabled={!uploadData.schoolId} sx={{ minWidth: { xs: '100%', sm: 200 } }}>
                                                <InputLabel>Course</InputLabel>
                                                <Select
                                                    name="courseId"
                                                    value={uploadData.courseId}
                                                    onChange={handleUploadChange}
                                                    label="Course"
                                                >
                                                    <MenuItem value=""><em>Select course...</em></MenuItem>
                                                    {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} sm={4}>
                                            <FormControl fullWidth sx={{ minWidth: { xs: '100%', sm: 150 } }}>
                                                <InputLabel>Year</InputLabel>
                                                <Select
                                                    name="academicYear"
                                                    value={uploadData.academicYear}
                                                    onChange={handleUploadChange}
                                                    label="Year"
                                                >
                                                    <MenuItem value=""><em>Select year...</em></MenuItem>
                                                    {[1, 2, 3, 4, 5, 6].map(y => <MenuItem key={y} value={y}>Year {y}</MenuItem>)}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} sm={4}>
                                            <FormControl fullWidth sx={{ minWidth: { xs: '100%', sm: 150 } }}>
                                                <InputLabel>Semester</InputLabel>
                                                <Select
                                                    name="semester"
                                                    value={uploadData.semester}
                                                    onChange={handleUploadChange}
                                                    label="Semester"
                                                >
                                                    <MenuItem value=""><em>Select semester...</em></MenuItem>
                                                    <MenuItem value="1">Semester 1</MenuItem>
                                                    <MenuItem value="2">Semester 2</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} sm={4}>
                                            <FormControl fullWidth sx={{ minWidth: { xs: '100%', sm: 150 } }}>
                                                <InputLabel>Note Type</InputLabel>
                                                <Select
                                                    name="noteType"
                                                    value={uploadData.noteType}
                                                    onChange={handleUploadChange}
                                                    label="Note Type"
                                                >
                                                    <MenuItem value=""><em>Select type...</em></MenuItem>
                                                    <MenuItem value="Lecture Note">Lecture Note</MenuItem>
                                                    <MenuItem value="Assignment">Assignment</MenuItem>
                                                    <MenuItem value="Past Paper">Past Paper/Exam Prep</MenuItem>
                                                    <MenuItem value="Practical/Lab">Practical/Lab</MenuItem>
                                                    <MenuItem value="Other">Other</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12}>
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                size="large"
                                                disabled={uploading}
                                                startIcon={uploading ? <CircularProgress size={20} /> : <CloudUploadIcon />}
                                            >
                                                {uploading ? 'Uploading...' : 'Upload Document'}
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </form>
                            </CardContent>
                        </Card>
                    )}
                </>
            )}

            {activeTab === 1 && (
                <>
                    <Box sx={{ mb: 3 }}>
                        <Typography variant="h5" fontWeight={700} gutterBottom>Browse All Notes</Typography>
                    </Box>
                    <Paper sx={{ p: 3, mb: 4, bgcolor: 'background.paper', borderRadius: 4, border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                        <Stack spacing={3}>
                            <Grid container spacing={2} alignItems="center">
                                <Grid item xs={12} md={7}>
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
                                <Grid item xs={12} md={5} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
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
                                <Grid item xs={12} sm={3}>
                                    <FormControl fullWidth size="small" sx={{ minWidth: 150 }}>
                                        <InputLabel>School</InputLabel>
                                        <Select name="schoolId" value={filters.schoolId} onChange={handleFilterChange} label="School">
                                            <MenuItem value="">All Schools</MenuItem>
                                            {schools.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={3}>
                                    <FormControl fullWidth size="small" disabled={!filters.schoolId} sx={{ minWidth: 150 }}>
                                        <InputLabel>Course</InputLabel>
                                        <Select name="courseId" value={filters.courseId} onChange={handleFilterChange} label="Course">
                                            <MenuItem value="">All Courses</MenuItem>
                                            {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={2}>
                                    <FormControl fullWidth size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Year</InputLabel>
                                        <Select name="year" value={filters.year} onChange={handleFilterChange} label="Year">
                                            <MenuItem value="">All Years</MenuItem>
                                            {[1, 2, 3, 4, 5, 6].map(y => <MenuItem key={y} value={y}>Year {y}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={2}>
                                    <FormControl fullWidth size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Semester</InputLabel>
                                        <Select name="semester" value={filters.semester} onChange={handleFilterChange} label="Semester">
                                            <MenuItem value="">All Semesters</MenuItem>
                                            <MenuItem value="1">Semester 1</MenuItem>
                                            <MenuItem value="2">Semester 2</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={2}>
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
                </>
            )}

            {loading ? (
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '60vh',
                    gap: 2
                }}>
                    <CircularProgress size={48} thickness={4} color="primary" />
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        Curating your notes...
                    </Typography>
                </Box>
            ) : (
                <Box>
                    {documents.length > 0 ? (
                        activeTab === 1 ? (
                            <Grid container spacing={3}>
                                {documents.map(doc => (
                                    <Grid item xs={12} sm={6} md={4} key={doc.id}>
                                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 4, transition: '0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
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
                                                    Uploaded by <strong>{doc.uploadedByName || 'Anonymous'}</strong>
                                                </Typography>
                                            </CardContent>
                                            <Box sx={{ p: 2, pt: 0 }}>
                                                <Button
                                                    fullWidth
                                                    variant="outlined"
                                                    startIcon={<DownloadIcon />}
                                                    onClick={() => handleDownload(doc)}
                                                    sx={{ borderRadius: 2 }}
                                                >
                                                    Download {doc.fileName.split('.').pop().toUpperCase()}
                                                </Button>
                                            </Box>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        ) : (
                            <TableContainer component={Paper} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                                <Table>
                                    <TableHead sx={{ bgcolor: 'secondary.light' }}>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>School</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Course</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Details</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {documents.map(doc => (
                                            <TableRow key={doc.id} hover>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={600}>{doc.title}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{doc.fileName}</Typography>
                                                </TableCell>
                                                <TableCell>{doc.schoolName || '-'}</TableCell>
                                                <TableCell>{doc.courseName || '-'}</TableCell>
                                                <TableCell>
                                                    <Stack direction="row" spacing={0.5}>
                                                        <Chip label={`Y${doc.academicYear}`} size="small" variant="outlined" />
                                                        {doc.semester && <Chip label={`S${doc.semester}`} size="small" variant="outlined" />}
                                                        {doc.noteType && <Chip label={doc.noteType} size="small" color="info" variant="soft" />}
                                                    </Stack>
                                                </TableCell>
                                                <TableCell>{new Date(doc.uploadedAt).toLocaleDateString()}</TableCell>
                                                <TableCell align="right">
                                                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                        <IconButton color="primary" onClick={() => handleDownload(doc)} size="small">
                                                            <DownloadIcon />
                                                        </IconButton>
                                                        <IconButton color="error" onClick={() => handleDeleteClick(doc)} size="small">
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )
                    ) : (
                        <Paper sx={{ textAlign: 'center', py: 10, px: 2, borderRadius: 4, border: '2px dashed', borderColor: 'divider', bgcolor: 'transparent' }}>
                            <Typography color="text.secondary" gutterBottom>
                                {activeTab === 0 ? "You haven't uploaded any notes yet." : "No notes found matching your filters."}
                            </Typography>
                            {activeTab === 0 && !showUpload && (
                                <Button variant="contained" sx={{ mt: 2 }} onClick={() => setShowUpload(true)}>
                                    Upload Your First Note
                                </Button>
                            )}
                        </Paper>
                    )}
                </Box>
            )}

            {activeTab === 1 && totalPages > 1 && (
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
    );
};

export default StudentDocuments;
