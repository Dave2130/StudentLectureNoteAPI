import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    InputAdornment,
    CircularProgress,
    Paper
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

import { courseService } from '../../services/student.service';
import CourseCard from '../components/CourseCard';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

const StudentCourses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        loadCourses();
    }, []);

    const loadCourses = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await courseService.getAll();
            setCourses(data);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to load courses'));
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) {
            return loadCourses();
        }

        try {
            setLoading(true);
            setError('');
            const data = await courseService.search(searchTerm);
            setCourses(data);
        } catch (err) {
            setError(extractErrorMessage(err, 'Search failed'));
        } finally {
            setLoading(false);
        }
    };

    const clearError = () => setError('');

    return (
        <Box>
            <Box sx={{ mb: 4, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 2 }}>
                <Typography variant="h4" fontWeight={700}>
                    Explore Courses
                </Typography>

                <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', gap: 1, minWidth: { md: 400 } }}>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Search by title or code..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon color="action" />
                                </InputAdornment>
                            ),
                        }}
                    />
                    <Button type="submit" variant="contained" sx={{ px: 3 }}>
                        Search
                    </Button>
                </Box>
            </Box>

            <ErrorMessage message={error} onDismiss={clearError} />

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Box>
                    {courses.length > 0 ? (
                        <Grid container spacing={3}>
                            {courses.map(course => (
                                <Grid item xs={12} sm={6} md={4} key={course.id}>
                                    <CourseCard course={course} />
                                </Grid>
                            ))}
                        </Grid>
                    ) : (
                        <Paper sx={{ textAlign: 'center', py: 8, borderRadius: 4, bgcolor: 'secondary.light', border: '1px dashed', borderColor: 'divider' }}>
                            <Typography color="text.secondary">
                                No courses found. Try a different search term.
                            </Typography>
                        </Paper>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default StudentCourses;
