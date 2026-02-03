import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Container,
    Paper,
    Button,
    TextField,
    Grid,
    Card,
    CardContent,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Alert,
    CircularProgress,
    Stack,
    Divider
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CampaignIcon from '@mui/icons-material/Campaign';
import { announcementService, courseService, schoolService } from '../../../../services/api';
import { formatDistanceToNow } from 'date-fns';

const AdminAnnouncements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const [newAnnouncement, setNewAnnouncement] = useState({
        title: '',
        content: '',
        courseId: '',
        schoolId: ''
    });

    const [schools, setSchools] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [annRes, coursesRes, schoolsRes] = await Promise.all([
                announcementService.getAll(),
                courseService.getAllAdmin(),
                schoolService.getAll()
            ]);
            setAnnouncements(annRes);
            setCourses(coursesRes);
            setSchools(schoolsRes);

            // Pre-select School of Technology if found
            const techSchool = schoolsRes.find(s => s.name === 'School of Technology');
            if (techSchool) {
                setNewAnnouncement(prev => ({ ...prev, schoolId: techSchool.id }));
            }
        } catch (err) {
            console.error('Failed to load data:', err);
            setError('Failed to load announcements, courses, or schools.');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!newAnnouncement.title || !newAnnouncement.content) {
            setError('Title and Content are required.');
            return;
        }

        try {
            await announcementService.create({
                ...newAnnouncement,
                courseId: newAnnouncement.courseId || null,
                schoolId: newAnnouncement.schoolId || null
            });
            setSuccess('Announcement created successfully!');
            setIsDialogOpen(false);
            setNewAnnouncement({ title: '', content: '', courseId: '', schoolId: '' });
            loadData();
        } catch (err) {
            console.error('Failed to create announcement:', err);
            setError('Failed to create announcement.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this announcement?')) return;

        try {
            await announcementService.delete(id);
            setSuccess('Announcement deleted.');
            loadData();
        } catch (err) {
            console.error('Failed to delete announcement:', err);
            setError('Failed to delete announcement.');
        }
    };

    if (loading && announcements.length === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Typography variant="h4" fontWeight={800} gutterBottom>
                        Announcements Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Post updates and news for students across the platform.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setIsDialogOpen(true)}
                    sx={{ borderRadius: 2 }}
                >
                    New Announcement
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>{success}</Alert>}

            <Grid container spacing={3}>
                {announcements.length > 0 ? (
                    announcements.map((ann) => (
                        <Grid size={12} key={ann.id}>
                            <Card sx={{ borderRadius: 3 }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                <CampaignIcon color="primary" />
                                                <Typography variant="h6" fontWeight={700}>
                                                    {ann.title}
                                                </Typography>
                                                <Typography variant="caption" sx={{ bgcolor: 'action.selected', px: 1, py: 0.5, borderRadius: 1 }}>
                                                    {ann.courseName ? `Course: ${ann.courseName}` : (ann.schoolName ? `School: ${ann.schoolName}` : 'General')}
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.primary" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
                                                {ann.content}
                                            </Typography>
                                            <Stack direction="row" spacing={2} divider={<Divider orientation="vertical" flexItem sx={{ height: 12, my: 'auto' }} />}>
                                                By: {ann.postedByName}
                                                <Typography variant="caption" color="text.secondary">
                                                    {formatDistanceToNow(new Date(ann.createdAt), { addSuffix: true })}
                                                </Typography>
                                            </Stack>
                                        </Box>
                                        <IconButton color="error" onClick={() => handleDelete(ann.id)}>
                                            <DeleteIcon />
                                        </IconButton>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))
                ) : (
                    <Grid size={12}>
                        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 4, bgcolor: 'transparent', border: '1px dashed', borderColor: 'divider' }}>
                            <Typography color="text.secondary">No announcements found. Create your first one!</Typography>
                        </Paper>
                    </Grid>
                )}
            </Grid>

            {/* Create Dialog */}
            <Dialog
                open={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                fullWidth
                maxWidth="sm"
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                <DialogTitle sx={{ fontWeight: 700 }}>New Announcement</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                        <TextField
                            label="Title"
                            fullWidth
                            value={newAnnouncement.title}
                            onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                        />
                        <TextField
                            label="Content"
                            fullWidth
                            multiline
                            rows={4}
                            value={newAnnouncement.content}
                            onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                        />
                        <TextField
                            select
                            label="Target School (Optional/School-wide)"
                            fullWidth
                            value={newAnnouncement.schoolId}
                            onChange={(e) => {
                                const sId = e.target.value;
                                setNewAnnouncement({
                                    ...newAnnouncement,
                                    schoolId: sId,
                                    courseId: '' // Clear course if school changes to ensure consistency
                                });
                            }}
                            helperText="If specified, only students of this school will be notified."
                        >
                            <MenuItem value="">
                                <em>All Schools (General)</em>
                            </MenuItem>
                            {schools.map((school) => (
                                <MenuItem key={school.id} value={school.id}>
                                    {school.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            label="Target Course (Optional/Course-wide)"
                            fullWidth
                            value={newAnnouncement.courseId}
                            onChange={(e) => {
                                const cId = e.target.value;
                                const course = courses.find(c => c.id === cId);
                                setNewAnnouncement({
                                    ...newAnnouncement,
                                    courseId: cId,
                                    schoolId: course ? course.schoolId : newAnnouncement.schoolId
                                });
                            }}
                            helperText="If specified, only students of this course will be notified."
                            disabled={!newAnnouncement.schoolId}
                        >
                            <MenuItem value="">
                                <em>School-wide (All courses in select school)</em>
                            </MenuItem>
                            {courses
                                .filter(c => !newAnnouncement.schoolId || c.schoolId === newAnnouncement.schoolId)
                                .map((course) => (
                                    <MenuItem key={course.id} value={course.id}>
                                        {course.title}
                                    </MenuItem>
                                ))}
                        </TextField>
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleCreate}>Create</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default AdminAnnouncements;
