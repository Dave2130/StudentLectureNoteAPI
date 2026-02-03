import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    TextField,
    Button,
    Stack,
    Card,
    CardContent,
    CircularProgress,
    IconButton,
    useTheme,
    useMediaQuery,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import BookIcon from '@mui/icons-material/Book';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';

import { schoolService, courseService } from '../../../../services/api';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import ConfirmDialog from '../../../../shared/ui/components/ConfirmDialog';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

import SchoolCard from '../components/SchoolCard';
import AddSchoolCard from '../components/AddSchoolCard';

const AdminSchools = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [schools, setSchools] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedSchool, setSelectedSchool] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Filter state
    const [searchQuery, setSearchQuery] = useState('');

    // Editing State
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingSchool, setEditingSchool] = useState(null);
    const [editName, setEditName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Course Creation State
    const [newCourse, setNewCourse] = useState({ title: '', description: '' });
    const [isCreatingCourse, setIsCreatingCourse] = useState(false);

    // Confirmation Dialog State
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'school'|'course', id: ..., name: ... }

    useEffect(() => {
        loadSchools();
    }, []);

    useEffect(() => {
        if (selectedSchool) {
            loadCoursesBySchool(selectedSchool.id);
        } else {
            setCourses([]);
        }
    }, [selectedSchool]);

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

    const loadCoursesBySchool = async (schoolId) => {
        try {
            const data = await courseService.getBySchool(schoolId);
            setCourses(data);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load courses'));
        }
    };

    const handleCreateSchool = async (name) => {
        if (!name.trim()) return false;
        setIsSubmitting(true);
        try {
            setError('');
            await schoolService.create(name.trim());
            await loadSchools();
            setSuccessMessage(`School "${name}" created successfully.`);
            return true;
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to create school'));
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const openEditDialog = (school) => {
        setEditingSchool(school);
        setEditName(school.name);
        setEditDialogOpen(true);
    };

    const handleUpdateSchool = async () => {
        if (!editingSchool || !editName.trim()) return;
        setIsSubmitting(true);
        try {
            setError('');
            await schoolService.update(editingSchool.id, editName.trim());
            setEditDialogOpen(false);
            setEditingSchool(null);
            await loadSchools();

            // If the updated school was selected, update the selection info
            if (selectedSchool?.id === editingSchool.id) {
                setSelectedSchool(prev => ({ ...prev, name: editName.trim() }));
            }
            setSuccessMessage('School updated successfully.');
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to update school'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteSchoolClick = (school) => {
        setDeleteTarget({ type: 'school', id: school.id, name: school.name });
        setConfirmOpen(true);
    };

    const handleDeleteCourseClick = (course) => {
        setDeleteTarget({ type: 'course', id: course.id, name: course.title });
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setError('');
            if (deleteTarget.type === 'school') {
                await schoolService.delete(deleteTarget.id);
                if (selectedSchool?.id === deleteTarget.id) setSelectedSchool(null);
                await loadSchools();
                setSuccessMessage('School deleted successfully.');
            } else if (deleteTarget.type === 'course') {
                await courseService.delete(deleteTarget.id);
                loadCoursesBySchool(selectedSchool.id);
                setSuccessMessage('Course deleted successfully.');
            }
        } catch (err) {
            const msg = deleteTarget.type === 'school'
                ? 'Cannot delete school. It may have courses or documents assigned.'
                : 'Failed to delete course.';
            setError(extractErrorMessage(err, msg));
        } finally {
            setConfirmOpen(false);
            setDeleteTarget(null);
        }
    };

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        if (!selectedSchool || !newCourse.title.trim()) return;
        setIsCreatingCourse(true);
        try {
            setError('');
            await courseService.create(newCourse.title.trim(), newCourse.description.trim(), selectedSchool.id);
            setNewCourse({ title: '', description: '' });
            await loadCoursesBySchool(selectedSchool.id);
            setSuccessMessage('Course added successfully.');
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to create course'));
        } finally {
            setIsCreatingCourse(false);
        }
    };

    const clearError = () => setError('');
    const clearSuccess = () => setSuccessMessage('');

    const filteredSchools = schools.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading && schools.length === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ pb: 4 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={800} gutterBottom>
                    Academic Structure
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Manage schools and their associated courses.
                </Typography>
            </Box>

            <ErrorMessage message={error} onDismiss={clearError} />
            {successMessage && (
                <Card sx={{ mb: 3, bgcolor: 'success.light', color: 'success.dark' }}>
                    <CardContent sx={{ py: 2, '&:last-child': { pb: 2 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography fontWeight={500}>{successMessage}</Typography>
                        <IconButton size="small" onClick={clearSuccess} color="inherit"><DeleteIcon /></IconButton>
                    </CardContent>
                </Card>
            )}

            <ConfirmDialog
                open={confirmOpen}
                title={`Delete ${deleteTarget?.type === 'school' ? 'School' : 'Course'}`}
                content={
                    deleteTarget?.type === 'school'
                        ? `Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone and will fail if the school has associated courses or students.`
                        : `Are you sure you want to delete "${deleteTarget?.name}"?`
                }
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                confirmText="Delete"
                confirmColor="error"
            />

            {/* Edit School Dialog */}
            <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)}>
                <DialogTitle>Edit School</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="School Name"
                        fullWidth
                        variant="outlined"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleUpdateSchool} variant="contained" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Grid container spacing={4}>
                {/* Left Panel: Schools Grid */}
                <Grid item xs={12} md={selectedSchool ? 5 : 12} sx={{ transition: 'all 0.3s ease' }}>

                    <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
                        <Box sx={{ position: 'relative', flexGrow: 1 }}>
                            <SearchIcon sx={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'text.secondary' }} />
                            <TextField
                                fullWidth
                                variant="outlined"
                                placeholder="Search schools..."
                                size="small"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                sx={{ '& .MuiOutlinedInput-input': { pl: 5 } }}
                            />
                        </Box>
                        {selectedSchool && (
                            <Button
                                variant="outlined"
                                onClick={() => setSelectedSchool(null)}
                                sx={{ whiteSpace: 'nowrap' }}
                            >
                                Close View
                            </Button>
                        )}
                    </Box>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={selectedSchool ? 12 : 6} md={selectedSchool ? 12 : 4} lg={selectedSchool ? 12 : 3}>
                            <AddSchoolCard onAdd={handleCreateSchool} isSubmitting={isSubmitting} />
                        </Grid>
                        {filteredSchools.map((school) => (
                            <Grid item xs={12} sm={selectedSchool ? 12 : 6} md={selectedSchool ? 12 : 4} lg={selectedSchool ? 12 : 3} key={school.id}>
                                <SchoolCard
                                    school={school}
                                    isSelected={selectedSchool?.id === school.id}
                                    onSelect={setSelectedSchool}
                                    onEdit={openEditDialog}
                                    onDelete={handleDeleteSchoolClick}
                                />
                            </Grid>
                        ))}
                    </Grid>
                </Grid>

                {/* Right Panel: Courses (Only visible when a school is selected) */}
                {selectedSchool && (
                    <Grid item xs={12} md={7}>
                        <Paper
                            elevation={0}
                            variant="outlined"
                            sx={{
                                height: 'fit-content',
                                minHeight: '600px',
                                borderRadius: 4,
                                overflow: 'hidden',
                                position: 'sticky',
                                top: 24,
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                        >
                            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'grey.50' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                    <SchoolIcon color="primary" sx={{ fontSize: 32 }} />
                                    <Typography variant="h5" fontWeight={700}>
                                        {selectedSchool.name}
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary">
                                    Managing courses for this school
                                </Typography>
                            </Box>

                            <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto' }}>
                                {/* Add Course Form */}
                                <Card sx={{ mb: 4, borderRadius: 3, bgcolor: 'secondary.light' }} elevation={0}>
                                    <CardContent>
                                        <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <AddIcon fontSize="small" /> Add New Course
                                        </Typography>
                                        <Box component="form" onSubmit={handleCreateCourse}>
                                            <Grid container spacing={2}>
                                                <Grid item xs={12} sm={5}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="Title"
                                                        placeholder="e.g. CS101"
                                                        value={newCourse.title}
                                                        onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                                                        required
                                                    />
                                                </Grid>
                                                <Grid item xs={12} sm={5}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="Description"
                                                        placeholder="Intro to CS"
                                                        value={newCourse.description}
                                                        onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} sm={2}>
                                                    <Button
                                                        fullWidth
                                                        type="submit"
                                                        variant="contained"
                                                        sx={{ height: '100%' }}
                                                        disabled={isCreatingCourse}
                                                    >
                                                        {isCreatingCourse ? '...' : 'Add'}
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Course List */}
                                <Typography variant="h6" sx={{ mb: 2, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 1, color: 'text.secondary' }}>
                                    Existing Courses ({courses.length})
                                </Typography>

                                {courses.length > 0 ? (
                                    <Stack spacing={2}>
                                        {courses.map(course => (
                                            <Card key={course.id} sx={{ borderRadius: 2, transition: 'background-color 0.2s', '&:hover': { bgcolor: 'action.hover' } }} variant="outlined">
                                                <CardContent sx={{ py: 2, '&:last-child': { pb: 2 }, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Box>
                                                        <Typography variant="subtitle1" fontWeight={600}>{course.title}</Typography>
                                                        <Typography variant="body2" color="text.secondary">{course.description || 'No description provided.'}</Typography>
                                                    </Box>
                                                    <IconButton color="error" size="small" onClick={() => handleDeleteCourseClick(course)}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </Stack>
                                ) : (
                                    <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
                                        <BookIcon sx={{ fontSize: 48, opacity: 0.2, mb: 1 }} />
                                        <Typography>No courses found for this school.</Typography>
                                        <Typography variant="caption">Start by adding one above.</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Paper>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
};

export default AdminSchools;
