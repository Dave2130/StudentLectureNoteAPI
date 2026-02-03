import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActionArea,
    Breadcrumbs,
    Link,
    Button,
    Chip,
    Stack,
    CircularProgress,
    Paper,
    Avatar,
    IconButton,
    Divider,
    Tooltip
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import BookIcon from '@mui/icons-material/Book';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ArticleIcon from '@mui/icons-material/Article';
import DownloadIcon from '@mui/icons-material/Download';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { schoolService, courseService, documentService } from '../../../services/api';
import ErrorMessage from '../components/ErrorMessage';
import DocumentViewer from '../components/DocumentViewer';
import { extractErrorMessage } from '../../utils/errorUtils';
import { useAuth } from '../../../shared/contexts/AuthContext';

// Navigation levels
const LEVELS = {
    SCHOOLS: 'schools',
    COURSES: 'courses',
    YEARS: 'years',
    SEMESTERS: 'semesters',
    NOTES: 'notes'
};

const Explore = () => {
    const { user } = useAuth();
    // Navigation state
    const [level, setLevel] = useState(LEVELS.SCHOOLS);
    const [breadcrumb, setBreadcrumb] = useState([]);

    // Data state
    const [schools, setSchools] = useState([]);
    const [courses, setCourses] = useState([]);
    const [years, setYears] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [notes, setNotes] = useState([]);

    // Selected items
    const [selectedSchool, setSelectedSchool] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedYear, setSelectedYear] = useState(null);
    const [selectedSemester, setSelectedSemester] = useState(null);

    // UI state
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Document Viewer state
    const [viewerOpen, setViewerOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);

    // Load schools on mount
    useEffect(() => {
        loadSchools();
    }, []);

    const loadSchools = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await schoolService.getAll();
            setSchools(data);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load schools'));
        } finally {
            setLoading(false);
        }
    };

    const handleSelectSchool = async (school) => {
        try {
            setLoading(true);
            setError('');
            setSelectedSchool(school);
            const data = await courseService.getBySchool(school.id);
            setCourses(data);
            setLevel(LEVELS.COURSES);
            setBreadcrumb([{ label: school.name, level: LEVELS.SCHOOLS, data: school }]);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load courses'));
        } finally {
            setLoading(false);
        }
    };

    const handleSelectCourse = async (course) => {
        try {
            setLoading(true);
            setError('');
            setSelectedCourse(course);
            // Get all documents for this course to extract unique years
            const result = await documentService.browse(selectedSchool.id, course.id, null, null, null, null);
            const docs = result.items || [];
            const uniqueYears = [...new Set(docs.map(d => d.academicYear).filter(Boolean))].sort((a, b) => a - b);
            setYears(uniqueYears.length > 0 ? uniqueYears : [1, 2, 3, 4]); // Default years if none found
            setLevel(LEVELS.YEARS);
            setBreadcrumb(prev => [...prev, { label: course.title, level: LEVELS.COURSES, data: course }]);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load years'));
        } finally {
            setLoading(false);
        }
    };

    const handleSelectYear = async (year) => {
        try {
            setLoading(true);
            setError('');
            setSelectedYear(year);
            // Get documents to find available semesters
            const result = await documentService.browse(selectedSchool.id, selectedCourse.id, year, null, null, null);
            const docs = result.items || [];
            const uniqueSemesters = [...new Set(docs.map(d => d.semester).filter(Boolean))].sort((a, b) => a - b);
            setSemesters(uniqueSemesters.length > 0 ? uniqueSemesters : [1, 2]);
            setLevel(LEVELS.SEMESTERS);
            setBreadcrumb(prev => [...prev, { label: `Year ${year}`, level: LEVELS.YEARS, data: year }]);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load semesters'));
        } finally {
            setLoading(false);
        }
    };

    const handleSelectSemester = async (semester) => {
        try {
            setLoading(true);
            setError('');
            setSelectedSemester(semester);
            const result = await documentService.browse(
                selectedSchool.id,
                selectedCourse.id,
                selectedYear,
                semester,
                null,
                null
            );

            setNotes(result.items || []);
            setLevel(LEVELS.NOTES);
            setBreadcrumb(prev => [...prev, { label: `Semester ${semester}`, level: LEVELS.SEMESTERS, data: semester }]);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load notes'));
        } finally {
            setLoading(false);
        }
    };

    const handleBreadcrumbClick = (index) => {
        if (index === -1) {
            // Home click
            setLevel(LEVELS.SCHOOLS);
            setBreadcrumb([]);
            setSelectedSchool(null);
            setSelectedCourse(null);
            setSelectedYear(null);
            setSelectedSemester(null);
            return;
        }

        const clickedCrumb = breadcrumb[index];
        const newBreadcrumb = breadcrumb.slice(0, index);

        switch (clickedCrumb.level) {
            case LEVELS.SCHOOLS:
                setLevel(LEVELS.COURSES);
                setSelectedCourse(null);
                setSelectedYear(null);
                setSelectedSemester(null);
                break;
            case LEVELS.COURSES:
                setLevel(LEVELS.YEARS);
                setSelectedYear(null);
                setSelectedSemester(null);
                break;
            case LEVELS.YEARS:
                setLevel(LEVELS.SEMESTERS);
                setSelectedSemester(null);
                break;
            default:
                break;
        }

        setBreadcrumb(newBreadcrumb.concat(clickedCrumb));
    };

    const handleBack = () => {
        if (breadcrumb.length === 0) return;

        const newBreadcrumb = breadcrumb.slice(0, -1);
        setBreadcrumb(newBreadcrumb);

        if (newBreadcrumb.length === 0) {
            setLevel(LEVELS.SCHOOLS);
            setSelectedSchool(null);
        } else {
            const lastCrumb = newBreadcrumb[newBreadcrumb.length - 1];
            switch (lastCrumb.level) {
                case LEVELS.SCHOOLS:
                    setLevel(LEVELS.COURSES);
                    setSelectedCourse(null);
                    setSelectedYear(null);
                    setSelectedSemester(null);
                    break;
                case LEVELS.COURSES:
                    setLevel(LEVELS.YEARS);
                    setSelectedYear(null);
                    setSelectedSemester(null);
                    break;
                case LEVELS.YEARS:
                    setLevel(LEVELS.SEMESTERS);
                    setSelectedSemester(null);
                    break;
                default:
                    break;
            }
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
            setSuccess('Download started!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to download file'));
        }
    };

    const getLevelTitle = () => {
        switch (level) {
            case LEVELS.SCHOOLS:
                return 'Select a School';
            case LEVELS.COURSES:
                return `Courses at ${selectedSchool?.name}`;
            case LEVELS.YEARS:
                return `Academic Years for ${selectedCourse?.title}`;
            case LEVELS.SEMESTERS:
                return `Semesters in Year ${selectedYear}`;
            case LEVELS.NOTES:
                return `Notes for Semester ${selectedSemester}`;
            default:
                return 'Explore';
        }
    };

    const getLevelIcon = () => {
        switch (level) {
            case LEVELS.SCHOOLS:
                return <SchoolIcon />;
            case LEVELS.COURSES:
                return <BookIcon />;
            case LEVELS.YEARS:
                return <CalendarTodayIcon />;
            case LEVELS.SEMESTERS:
                return <ViewModuleIcon />;
            case LEVELS.NOTES:
                return <ArticleIcon />;
            default:
                return <SchoolIcon />;
        }
    };

    const clearError = () => setError('');
    const clearSuccess = () => setSuccess('');

    if (loading && level === LEVELS.SCHOOLS && schools.length === 0) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: 2 }}>
                <CircularProgress size={48} thickness={4} />
                <Typography variant="body2" color="text.secondary">Loading schools...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ py: 2 }}>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {getLevelIcon()} Explore
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Navigate through schools, courses, and semesters to find lecture notes.
                </Typography>
            </Box>

            {/* Breadcrumb Navigation */}
            <Paper sx={{ p: 2, mb: 3, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                {breadcrumb.length > 0 && (
                    <IconButton size="small" onClick={handleBack} sx={{ mr: 1 }}>
                        <ArrowBackIcon />
                    </IconButton>
                )}
                <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ flex: 1 }}>
                    <Link
                        component="button"
                        underline="hover"
                        color={level === LEVELS.SCHOOLS ? 'text.primary' : 'inherit'}
                        onClick={() => handleBreadcrumbClick(-1)}
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: level === LEVELS.SCHOOLS ? 700 : 500 }}
                    >
                        <HomeIcon fontSize="small" /> Home
                    </Link>
                    {breadcrumb.map((crumb, index) => (
                        <Link
                            key={index}
                            component="button"
                            underline="hover"
                            color={index === breadcrumb.length - 1 ? 'text.primary' : 'inherit'}
                            onClick={() => handleBreadcrumbClick(index)}
                            sx={{ fontWeight: index === breadcrumb.length - 1 ? 700 : 500 }}
                        >
                            {crumb.label}
                        </Link>
                    ))}
                </Breadcrumbs>
            </Paper>

            <ErrorMessage message={error} type="error" onDismiss={clearError} />
            <ErrorMessage message={success} type="success" onDismiss={clearSuccess} />

            {/* Current Level Title */}
            <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                {getLevelTitle()}
            </Typography>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    {/* Schools Level */}
                    {level === LEVELS.SCHOOLS && (
                        <Grid container spacing={3}>
                            {schools.length > 0 ? schools.map(school => (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={school.id}>
                                    <Card sx={{ borderRadius: 4, transition: '0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
                                        <CardActionArea onClick={() => handleSelectSchool(school)} sx={{ p: 3 }}>
                                            <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56, mb: 2 }}>
                                                <SchoolIcon sx={{ fontSize: 28 }} />
                                            </Avatar>
                                            <Typography variant="h6" fontWeight={700}>{school.name}</Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Click to explore courses
                                            </Typography>
                                        </CardActionArea>
                                    </Card>
                                </Grid>
                            )) : (
                                <Grid size={12}>
                                    <Paper sx={{ textAlign: 'center', py: 8, borderRadius: 4, border: '2px dashed', borderColor: 'divider' }}>
                                        <Typography color="text.secondary">No schools found.</Typography>
                                    </Paper>
                                </Grid>
                            )}
                        </Grid>
                    )}

                    {/* Courses Level */}
                    {level === LEVELS.COURSES && (
                        <Grid container spacing={3}>
                            {courses.length > 0 ? courses.map(course => (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={course.id}>
                                    <Card sx={{ borderRadius: 4, transition: '0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
                                        <CardActionArea onClick={() => handleSelectCourse(course)} sx={{ p: 3 }}>
                                            <Avatar sx={{ bgcolor: 'secondary.main', width: 48, height: 48, mb: 2 }}>
                                                <BookIcon />
                                            </Avatar>
                                            <Typography variant="h6" fontWeight={700} noWrap>{course.title}</Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                                minHeight: '2.5em'
                                            }}>
                                                {course.description || 'Explore notes for this course'}
                                            </Typography>
                                        </CardActionArea>
                                    </Card>
                                </Grid>
                            )) : (
                                <Grid size={12}>
                                    <Paper sx={{ textAlign: 'center', py: 8, borderRadius: 4, border: '2px dashed', borderColor: 'divider' }}>
                                        <Typography color="text.secondary">No courses found for this school.</Typography>
                                    </Paper>
                                </Grid>
                            )}
                        </Grid>
                    )}

                    {/* Years Level */}
                    {level === LEVELS.YEARS && (
                        <Grid container spacing={2}>
                            {years.map(year => (
                                <Grid size={{ xs: 6, sm: 4, md: 2 }} key={year}>
                                    <Card sx={{ borderRadius: 3, transition: '0.2s', '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 } }}>
                                        <CardActionArea onClick={() => handleSelectYear(year)} sx={{ p: 3, textAlign: 'center' }}>
                                            <CalendarTodayIcon color="primary" sx={{ fontSize: 32, mb: 1 }} />
                                            <Typography variant="h6" fontWeight={700}>Year {year}</Typography>
                                        </CardActionArea>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}

                    {/* Semesters Level */}
                    {level === LEVELS.SEMESTERS && (
                        <Grid container spacing={2}>
                            {semesters.map(semester => (
                                <Grid size={{ xs: 6, sm: 4, md: 3 }} key={semester}>
                                    <Card sx={{ borderRadius: 3, transition: '0.2s', '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 } }}>
                                        <CardActionArea onClick={() => handleSelectSemester(semester)} sx={{ p: 3, textAlign: 'center' }}>
                                            <ViewModuleIcon color="secondary" sx={{ fontSize: 32, mb: 1 }} />
                                            <Typography variant="h6" fontWeight={700}>Semester {semester}</Typography>
                                        </CardActionArea>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}

                    {/* Notes Level */}
                    {level === LEVELS.NOTES && (
                        <Grid container spacing={3}>
                            {notes.length > 0 ? notes.map(note => (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={note.id}>
                                    <Card sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderRadius: 4,
                                        transition: '0.2s',
                                        '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 },
                                        ...(note.uploadedById === user?.id && {
                                            border: '1px solid',
                                            borderColor: 'info.main',
                                            bgcolor: 'info.50'
                                        })
                                    }}>
                                        <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                                                <Chip label={note.noteType || 'Note'} size="small" color="primary" />
                                                <Typography variant="caption" color="text.secondary">
                                                    {new Date(note.uploadedAt).toLocaleDateString()}
                                                </Typography>
                                            </Stack>
                                            <Typography variant="h6" fontWeight={700} gutterBottom sx={{
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                                minHeight: '3.6em'
                                            }}>
                                                {note.title}
                                            </Typography>
                                            <Divider sx={{ my: 1.5 }} />
                                            <Typography variant="caption" color="text.secondary">
                                                by <strong>{note.uploadedById === user?.id ? 'You' : (note.uploadedByName || 'Anonymous')}</strong>
                                                {note.uploadedById === user?.id && (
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
                                                onClick={() => handleView(note)}
                                                sx={{ borderRadius: 2 }}
                                            >
                                                View
                                            </Button>
                                            <Tooltip title="Download">
                                                <IconButton
                                                    onClick={() => handleDownload(note)}
                                                    sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                                                >
                                                    <DownloadIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Card>
                                </Grid>
                            )) : (
                                <Grid size={12}>
                                    <Paper sx={{ textAlign: 'center', py: 8, borderRadius: 4, border: '2px dashed', borderColor: 'divider' }}>
                                        <ArticleIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                                        <Typography color="text.secondary" gutterBottom>
                                            No notes found for this semester.
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Be the first to upload notes for {selectedCourse?.title} - Year {selectedYear}, Semester {selectedSemester}!
                                        </Typography>
                                    </Paper>
                                </Grid>
                            )}
                        </Grid>
                    )}
                </>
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

export default Explore;
