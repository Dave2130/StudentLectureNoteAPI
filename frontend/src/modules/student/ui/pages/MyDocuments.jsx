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
    Tooltip,
    Divider
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { documentService, schoolService, courseService } from '../../../../services/api';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import ConfirmDialog from '../../../../shared/ui/components/ConfirmDialog';
import DocumentViewer from '../../../../shared/ui/components/DocumentViewer';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

const MyDocuments = () => {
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

    // Document Viewer state
    const [viewerOpen, setViewerOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);

    // Confirmation Dialog State
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [documentToDelete, setDocumentToDelete] = useState(null);

    useEffect(() => {
        loadSchools();
        loadMyDocuments();
    }, []);

    useEffect(() => {
        if (uploadData.schoolId) {
            loadCoursesForUpload(uploadData.schoolId);
        }
    }, [uploadData.schoolId]);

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
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to download file'));
        }
    };

    const clearError = () => setError('');
    const clearSuccess = () => setSuccess('');

    return (
        <Box sx={{ py: 4 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={800} gutterBottom sx={{ color: 'text.primary', letterSpacing: '-0.02em' }}>
                    My Lecture Notes
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Manage and organize your personal repository of shared academic resources.
                </Typography>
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

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                <Button
                    variant={showUpload ? "outlined" : "contained"}
                    color={showUpload ? "secondary" : "primary"}
                    onClick={() => setShowUpload(!showUpload)}
                    startIcon={showUpload ? null : <AddIcon />}
                    sx={{ borderRadius: 2, px: 3 }}
                >
                    {showUpload ? 'Cancel' : 'Upload New Note'}
                </Button>
            </Box>

            {showUpload && (
                <Card sx={{ mb: 4, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                    <CardContent sx={{ p: 4 }}>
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
                                        sx={{ height: '56px', borderRadius: 2 }}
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
                                        sx={{ borderRadius: 2, px: 4 }}
                                    >
                                        {uploading ? 'Uploading...' : 'Upload Document'}
                                    </Button>
                                </Grid>
                            </Grid>
                        </form>
                    </CardContent>
                </Card>
            )}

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
                        Loading your notes...
                    </Typography>
                </Box>
            ) : (
                <Box>
                    {documents.length > 0 ? (
                        <TableContainer component={Paper} sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
                            <Table>
                                <TableHead sx={{ bgcolor: 'background.default' }}>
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
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{doc.fileName}</Typography>
                                            </TableCell>
                                            <TableCell>{doc.schoolName || '-'}</TableCell>
                                            <TableCell>{doc.courseName || '-'}</TableCell>
                                            <TableCell>
                                                <Stack direction="row" spacing={0.5}>
                                                    <Chip label={`Y${doc.academicYear}`} size="small" variant="outlined" />
                                                    {doc.semester && <Chip label={`S${doc.semester}`} size="small" variant="outlined" />}
                                                    {doc.noteType && <Chip label={doc.noteType} size="small" color="primary" variant="soft" sx={{ fontWeight: 600 }} />}
                                                </Stack>
                                            </TableCell>
                                            <TableCell>{new Date(doc.uploadedAt).toLocaleDateString()}</TableCell>
                                            <TableCell align="right">
                                                <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                    <Tooltip title="View Document">
                                                        <IconButton
                                                            color="info"
                                                            onClick={() => handleView(doc)}
                                                            size="small"
                                                        >
                                                            <VisibilityIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Download">
                                                        <IconButton color="primary" onClick={() => handleDownload(doc)} size="small">
                                                            <DownloadIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete">
                                                        <IconButton color="error" onClick={() => handleDeleteClick(doc)} size="small">
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ) : (
                        <Paper sx={{ textAlign: 'center', py: 10, px: 2, borderRadius: 4, border: '2px dashed', borderColor: 'divider', bgcolor: 'transparent' }}>
                            <Typography color="text.secondary" gutterBottom>
                                You haven't uploaded any notes yet.
                            </Typography>
                            {!showUpload && (
                                <Button variant="contained" sx={{ mt: 2, borderRadius: 2 }} onClick={() => setShowUpload(true)}>
                                    Upload Your First Note
                                </Button>
                            )}
                        </Paper>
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

export default MyDocuments;
