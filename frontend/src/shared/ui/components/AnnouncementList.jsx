import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Stack,
    Avatar,
    Chip,
    Divider,
    CircularProgress,
    Alert
} from '@mui/material';
import CampaignIcon from '@mui/icons-material/Campaign';
import { announcementService } from '../../../services/api';
import { formatDistanceToNow } from 'date-fns';

const AnnouncementList = ({ schoolId, courseId }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAnnouncements = async () => {
            try {
                setLoading(true);
                const data = await announcementService.getAll(schoolId, courseId);
                setAnnouncements(data);
                setError(null);
            } catch (err) {
                console.error('Failed to load announcements:', err);
                setError('Could not load announcements.');
            } finally {
                setLoading(false);
            }
        };

        fetchAnnouncements();
    }, [schoolId, courseId]);

    if (loading) {
        return (
            <Box sx={{ p: 2, textAlign: 'center' }}>
                <CircularProgress size={24} />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    if (announcements.length === 0) {
        return (
            <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    No recent announcements.
                </Typography>
            </Box>
        );
    }

    return (
        <Stack spacing={2}>
            {announcements.map((announcement) => (
                <Card
                    key={announcement.id}
                    variant="outlined"
                    sx={{
                        borderRadius: 3,
                        borderLeft: '4px solid',
                        borderColor: 'primary.main',
                        '&:hover': { boxShadow: 1 }
                    }}
                >
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Avatar sx={{ bgcolor: 'secondary.light', color: 'primary.main', width: 32, height: 32 }}>
                                    <CampaignIcon fontSize="small" />
                                </Avatar>
                                <Typography variant="subtitle2" fontWeight={700}>
                                    {announcement.title}
                                </Typography>
                            </Box>
                            <Chip
                                label={announcement.courseName || 'General'}
                                size="small"
                                color={announcement.courseId ? 'primary' : 'secondary'}
                                variant="outlined"
                                sx={{ height: 20, fontSize: '0.65rem' }}
                            />
                        </Box>
                        <Typography variant="body2" color="text.primary" sx={{ mb: 1.5, whiteSpace: 'pre-wrap' }}>
                            {announcement.content}
                        </Typography>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" color="text.secondary">
                                Posted by {announcement.postedByName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                            </Typography>
                        </Box>
                    </CardContent>
                </Card>
            ))}
        </Stack>
    );
};

export default AnnouncementList;
