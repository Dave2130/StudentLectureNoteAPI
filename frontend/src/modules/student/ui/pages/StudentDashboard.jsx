import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Container,
    Grid,
    Card,
    CardContent,
    CardActionArea,
    Button,
    Stack,
    Avatar,
    Paper,
    IconButton,
    CircularProgress,
    Chip,
    Divider,
    alpha,
    useTheme
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/GetApp';
import SchoolIcon from '@mui/icons-material/School';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import ArticleIcon from '@mui/icons-material/Article';
import SearchIcon from '@mui/icons-material/Search';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FolderIcon from '@mui/icons-material/Folder';
import CampaignIcon from '@mui/icons-material/Campaign';
import EastIcon from '@mui/icons-material/East';

import { profileService, documentService } from '../../../../services/api';
import AnnouncementList from '../../../../shared/ui/components/AnnouncementList';
import StatCard from '../../../../shared/ui/components/StatCard';

const RecommendedNote = ({ note, onDownload }) => (
    <Card variant="outlined" sx={{
        borderRadius: 4,
        transition: 'all 0.2s',
        border: '1px solid',
        borderColor: 'divider',
        '&:hover': {
            borderColor: 'primary.main',
            boxShadow: '0 8px 30px rgba(99, 102, 241, 0.08)',
            transform: 'scale(1.01)'
        }
    }}>
        <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}>
            <Box sx={{ overflow: 'hidden', flex: 1, mr: 2 }}>
                <Typography variant="subtitle1" fontWeight={800} noWrap sx={{ color: 'text.primary', mb: 0.5 }}>{note.title}</Typography>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ fontWeight: 600 }}>{note.courseName}</Typography>
                    <Divider orientation="vertical" flexItem sx={{ height: 12, my: 'auto' }} />
                    {note.noteType ? (
                        <Chip label={note.noteType} size="small" variant="soft" color="primary" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800, borderRadius: 1.5 }} />
                    ) : (
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Note</Typography>
                    )}
                </Stack>
            </Box>
            <IconButton
                size="large"
                color="primary"
                onClick={() => onDownload(note)}
                sx={{
                    bgcolor: 'primary.fafafa',
                    borderRadius: 3,
                    '&:hover': { bgcolor: 'primary.main', color: 'white' }
                }}
            >
                <DownloadIcon />
            </IconButton>
        </CardContent>
    </Card>
);

const ActivityItem = ({ doc, onDownload }) => (
    <Box
        sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 2,
            borderRadius: 3,
            transition: 'background 0.2s',
            '&:hover': { bgcolor: 'action.hover' }
        }}
    >
        <Avatar sx={{ bgcolor: alpha('#6366f1', 0.1), color: 'primary.main', width: 44, height: 44, borderRadius: 2 }}>
            <ArticleIcon sx={{ fontSize: 22 }} />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" fontWeight={800} noWrap sx={{ color: 'text.primary' }}>
                {doc.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block" sx={{ fontWeight: 500 }}>
                {doc.courseName || 'General'} • {new Date(doc.uploadedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </Typography>
        </Box>
        <IconButton size="small" color="primary" onClick={() => onDownload(doc)} sx={{ opacity: 0.6, '&:hover': { opacity: 1 } }}>
            <DownloadIcon fontSize="small" />
        </IconButton>
    </Box>
);

const StudentDashboard = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const [loading, setLoading] = useState(true);
    const [userProfile, setUserProfile] = useState(null);
    const [recommendedNotes, setRecommendedNotes] = useState([]);
    const [recentNotes, setRecentNotes] = useState([]);
    const [stats, setStats] = useState({ myNotes: 0, schoolNotes: 0 });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [profile, myDocsRes] = await Promise.all([
                    profileService.get(),
                    documentService.getMy()
                ]);

                setUserProfile(profile);
                const myDocs = myDocsRes?.items || myDocsRes || [];
                setStats(prev => ({ ...prev, myNotes: myDocs.length }));

                if (profile.schoolId) {
                    const schoolDocsData = await documentService.browse(profile.schoolId);
                    const items = schoolDocsData.items || (Array.isArray(schoolDocsData) ? schoolDocsData : []);
                    setRecommendedNotes(items.slice(0, 4));
                    setRecentNotes(items.slice(0, 5));
                    setStats(prev => ({ ...prev, schoolNotes: schoolDocsData.totalCount || schoolDocsData.totalItems || items.length }));
                }
            } catch (err) {
                console.error('Dashboard load error:', err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const handleDownload = async (doc) => {
        let url = null;
        try {
            const blob = await documentService.download(doc.id);
            url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', doc.fileName || 'document.pdf');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (err) {
            console.error('Download failed:', err);
        } finally {
            if (url) {
                window.URL.revokeObjectURL(url);
            }
        }
    };

    if (loading) {
        return (
            <Container maxWidth="xl" sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', gap: 2 }}>
                <CircularProgress size={50} thickness={4} />
                <Typography variant="body1" color="text.secondary" fontWeight={600}>Crafting your workspace...</Typography>
            </Container>
        );
    }

    const isProfileIncomplete = !userProfile?.schoolId || !userProfile?.courseId;

    return (
        <Container maxWidth="xl" sx={{ py: 6 }}>
            {/* Elegant Hero Section */}
            <Box sx={{
                mb: 8,
                p: { xs: 4, md: 6 },
                borderRadius: 6,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                color: 'white',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 20px 40px rgba(99, 102, 241, 0.15)'
            }}>
                <Box sx={{ position: 'relative', zIndex: 2 }}>
                    <Typography variant="h1" gutterBottom>
                        Welcome back, {userProfile?.fullName?.split(' ')[0] || 'Scholar'}
                    </Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                        <Chip
                            icon={<SchoolIcon sx={{ color: 'white !important', fontSize: '1rem' }} />}
                            label={userProfile?.schoolName || 'University Not Set'}
                            sx={{
                                bgcolor: 'rgba(255,255,255,0.15)',
                                color: 'white',
                                fontWeight: 800,
                                backdropFilter: 'blur(10px)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                px: 1
                            }}
                        />
                        <Typography variant="h6" sx={{ opacity: 0.9, letterSpacing: '0.01em' }}>
                            Ready to dive into your next lecture?
                        </Typography>
                    </Stack>
                </Box>
                {/* Decorative Elements */}
                <Box sx={{ position: 'absolute', right: -40, top: -40, opacity: 0.1 }}>
                    <LibraryBooksIcon sx={{ fontSize: 300 }} />
                </Box>
                <Box sx={{ position: 'absolute', left: '20%', bottom: -20, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', filter: 'blur(20px)' }} />
            </Box>

            {/* Incomplete Profile Alert */}
            {isProfileIncomplete && (
                <Paper sx={{
                    mb: 6,
                    p: 4,
                    borderRadius: 4,
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 3,
                    bgcolor: alpha(theme.palette.warning.main, 0.05),
                    border: '2px dashed',
                    borderColor: alpha(theme.palette.warning.main, 0.3)
                }}>
                    <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                        <Avatar sx={{ bgcolor: 'warning.main', width: 64, height: 64 }}>
                            <CampaignIcon sx={{ fontSize: 32 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h5" fontWeight={900} color="warning.dark">Complete Your Setup</Typography>
                            <Typography variant="body1" color="text.secondary" fontWeight={500}>
                                Assign your school and course to unlock personalized recommendations and community notes.
                            </Typography>
                        </Box>
                    </Box>
                    <Button
                        variant="contained"
                        color="warning"
                        size="large"
                        endIcon={<EastIcon />}
                        onClick={() => navigate('/profile')}
                        sx={{ borderRadius: 3, px: 4, fontWeight: 800, py: 1.5 }}
                    >
                        Head to Profile
                    </Button>
                </Paper>
            )}

            <Grid container spacing={4}>
                {/* Metrics & Actions */}
                <Grid item xs={12}>
                    <Grid container spacing={4}>
                        <Grid item xs={12} sm={6} md={3}>
                            <StatCard
                                title="My Knowledge Base"
                                value={stats.myNotes}
                                icon={<FolderIcon />}
                                color="primary.main"
                                subtitle="Uploaded materials"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <StatCard
                                title="Community Vault"
                                value={stats.schoolNotes}
                                icon={<LibraryBooksIcon />}
                                color="success.main"
                                subtitle="Available in your school"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{
                                height: '100%',
                                borderRadius: 4,
                                bgcolor: 'primary.main',
                                color: 'white',
                                transition: 'all 0.3s',
                                '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 10px 30px rgba(99, 102, 241, 0.3)' }
                            }}>
                                <CardActionArea sx={{ height: '100%', p: 3.5 }} onClick={() => navigate('/documents')}>
                                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mb: 2, borderRadius: 2 }}>
                                        <CloudUploadIcon />
                                    </Avatar>
                                    <Typography variant="h5" fontWeight={900}>Share Notes</Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.8, fontWeight: 500 }}>Upload to the shared archive</Typography>
                                </CardActionArea>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card variant="outlined" sx={{
                                height: '100%',
                                borderRadius: 4,
                                border: '1px solid',
                                borderColor: 'divider',
                                transition: 'all 0.3s',
                                '&:hover': { bgcolor: 'action.hover', transform: 'translateY(-4px)' }
                            }}>
                                <CardActionArea sx={{ height: '100%', p: 3.5 }} onClick={() => navigate('/browse-notes')}>
                                    <Avatar sx={{ bgcolor: alpha('#6366f1', 0.1), color: 'primary.main', mb: 2, borderRadius: 2 }}>
                                        <SearchIcon />
                                    </Avatar>
                                    <Typography variant="h5" fontWeight={900}>Discover</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>Browse all available content</Typography>
                                </CardActionArea>
                            </Card>
                        </Grid>
                    </Grid>
                </Grid>

                {/* Discovery & Announcements */}
                <Grid item xs={12} lg={8}>
                    <Box sx={{ mb: 6 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ mb: 4 }}>
                            <Box>
                                <Typography variant="h3">For You</Typography>
                                <Typography variant="body1" color="text.secondary" sx={{ opacity: 0.9, mt: 0.5 }}>Personalized matches based on your curriculum.</Typography>
                            </Box>
                            <Button
                                variant="text"
                                endIcon={<EastIcon fontSize="small" />}
                                onClick={() => navigate('/browse-notes')}
                                sx={{ fontWeight: 800, borderRadius: 2 }}
                            >
                                View All
                            </Button>
                        </Stack>

                        {recommendedNotes.length > 0 ? (
                            <Grid container spacing={3}>
                                {recommendedNotes.map(note => (
                                    <Grid item xs={12} sm={6} key={note.id}>
                                        <RecommendedNote note={note} onDownload={handleDownload} />
                                    </Grid>
                                ))}
                            </Grid>
                        ) : (
                            <Paper variant="soft" sx={{ p: 8, textAlign: 'center', borderRadius: 4, border: '2px dashed', borderColor: 'divider' }}>
                                <Avatar sx={{ mx: 'auto', mb: 3, bgcolor: alpha('#6366f1', 0.05), color: 'primary.main', width: 80, height: 80 }}>
                                    <ArticleIcon sx={{ fontSize: 40 }} />
                                </Avatar>
                                <Typography variant="h5" fontWeight={900} gutterBottom>Ready for New Knowledge?</Typography>
                                <Typography color="text.secondary" sx={{ maxWidth: 400, mx: 'auto', mb: 4 }}>
                                    Start contributing to your school's vault or complete your profile to see relevant notes here.
                                </Typography>
                                <Button variant="contained" size="large" sx={{ borderRadius: 3, px: 5, fontWeight: 800 }} onClick={() => navigate('/documents')}>Upload First Note</Button>
                            </Paper>
                        )}
                    </Box>

                    {/* Announcements list */}
                    <Paper variant="outlined" sx={{ p: 4, borderRadius: 5, border: '1px solid', borderColor: 'divider' }}>
                        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 4 }}>
                            <Avatar sx={{ bgcolor: alpha('#f59e0b', 0.1), color: '#f59e0b', borderRadius: 2 }}>
                                <CampaignIcon />
                            </Avatar>
                            <Box>
                                <Typography variant="h6" fontWeight={900}>Bulletin Board</Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>Important updates from your institution</Typography>
                            </Box>
                        </Stack>
                        <AnnouncementList schoolId={userProfile?.schoolId} courseId={userProfile?.courseId} />
                    </Paper>
                </Grid>

                {/* Activity Feed Sidebar */}
                <Grid item xs={12} lg={4}>
                    <Paper sx={{ p: 0, borderRadius: 5, height: '100%', overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ p: 4, bgcolor: alpha(theme.palette.primary.main, 0.02), borderBottom: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                                <AccessTimeIcon color="primary" />
                                <Typography variant="h6" fontWeight={900}>Live Stream</Typography>
                            </Stack>
                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                                Recent contributions to your community library
                            </Typography>
                        </Box>

                        <Box sx={{ p: 2 }}>
                            {recentNotes.length > 0 ? (
                                <Stack spacing={0.5}>
                                    {recentNotes.map(doc => (
                                        <ActivityItem key={doc.id} doc={doc} onDownload={handleDownload} />
                                    ))}

                                </Stack>
                            ) : (
                                <Box sx={{ py: 10, textAlign: 'center', opacity: 0.5 }}>
                                    <SearchIcon sx={{ fontSize: 48, mb: 1, color: 'divider' }} />
                                    <Typography variant="body2" fontWeight={800}>No recent activity</Typography>
                                </Box>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};

export default StudentDashboard;
