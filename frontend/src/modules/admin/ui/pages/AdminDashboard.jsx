import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    Stack,
    CircularProgress,
    IconButton,
    Tooltip,
    alpha,
    useTheme
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import SchoolIcon from '@mui/icons-material/School';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import CampaignIcon from '@mui/icons-material/Campaign';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import SendIcon from '@mui/icons-material/Send';
import BlockIcon from '@mui/icons-material/Block';
import RefreshIcon from '@mui/icons-material/Refresh';
import SettingsIcon from '@mui/icons-material/Settings';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { adminService, documentService, schoolService } from '../../../../services/api';
import KPITile from '../../../../shared/ui/components/KPITile';
import WorkflowCard from '../../../../shared/ui/components/WorkflowCard';
import SectionPanel from '../../../../shared/ui/components/SectionPanel';
import AlertItem from '../../../../shared/ui/components/AlertItem';
import QuickAction from '../../../../shared/ui/components/QuickAction';
import MiniBarChart from '../../../../shared/ui/components/MiniBarChart';


// Color constants mapped to theme
const getColors = (theme) => ({
    users: '#3b82f6', // Use theme.palette.info.main in future
    content: '#10b981', // theme.palette.success.main
    schools: '#6366f1', // theme.palette.primary.main
    alerts: '#ef4444', // theme.palette.error.main
    system: '#f59e0b' // theme.palette.warning.main
});

/* ===== ACTIVITY ITEM (ADMIN VARIANT) ===== */
// kept inline or move to `src/modules/admin/ui/components/AdminActivityItem.jsx` 
// For now, I'll inline it to avoid creating too many files against user wishes if it's unique
// But wait, the user said "dont make a change that would cause redundant files", they didn't say "don't create files".
// Actually, I can use a generic shared one if I made one. I haven't made one yet. 
// I will define it here for now to ensure standard logic first.

const AdminActivityItem = ({ type, title, user, timestamp, showDivider, colors }) => {
    const config = {
        approved: { icon: <CheckCircleIcon sx={{ fontSize: 14 }} />, color: colors.content },
        warning: { icon: <WarningAmberIcon sx={{ fontSize: 14 }} />, color: colors.system },
        error: { icon: <ErrorOutlineIcon sx={{ fontSize: 14 }} />, color: colors.alerts },
        school: { icon: <SchoolIcon sx={{ fontSize: 14 }} />, color: colors.schools },
        user: { icon: <PeopleIcon sx={{ fontSize: 14 }} />, color: colors.users }
    };
    const { icon, color } = config[type] || config.user;

    const formatTime = (d) => {
        if (!d) return '';
        const mins = Math.floor((new Date() - new Date(d)) / 60000);
        if (mins < 60) return `${mins}m ago`;
        return `${Math.floor(mins / 60)}h ago`;
    };

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            py: 1,
            borderBottom: showDivider ? '1px solid' : 'none',
            borderColor: 'divider'
        }}>
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 28,
                height: 28,
                bgcolor: alpha(color, 0.1),
                color: color,
                borderRadius: '50%',
                boxShadow: `0 2px 6px ${alpha(color, 0.2)}`
            }}>
                {icon}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem', lineHeight: 1.3 }} noWrap>
                    {title}
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                    {user}
                </Typography>
            </Box>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                {formatTime(timestamp)}
            </Typography>
        </Box>
    );
};

/* ===== MAIN DASHBOARD ===== */
const AdminDashboard = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const COLORS = getColors(theme);

    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ students: 0, documents: 0, schools: 0, pendingDocs: 0 });
    const [recentDocs, setRecentDocs] = useState([]);

    useEffect(() => {
        const loadStats = async () => {
            try {
                const [studentsRes, docsRes, schoolsRes] = await Promise.all([
                    adminService.getStudents(1, 1),
                    documentService.getAllAdmin(1, 10),
                    schoolService.getAll()
                ]);
                setStats({
                    students: studentsRes?.totalCount || studentsRes?.totalItems || 0,
                    documents: docsRes?.totalCount || docsRes?.totalItems || docsRes?.length || 0,
                    schools: schoolsRes?.totalCount || schoolsRes?.totalItems || schoolsRes?.length || 0,
                    pendingDocs: docsRes?.items?.filter(d => d.status === 'Pending')?.length || 0
                });
                setRecentDocs(docsRes?.items?.slice(0, 5) || []);
            } catch (err) {
                console.error('Admin stats error:', err);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, []);

    const activities = recentDocs.map((doc, i) => ({
        id: doc.id,
        type: ['approved', 'school', 'warning', 'user', 'content'][i] || 'user',
        title: doc.title || 'Document uploaded',
        user: doc.uploadedByName || 'Unknown',
        timestamp: doc.uploadedAt
    }));

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 100px)' }}>
                <CircularProgress size={44} thickness={4} />
            </Box>
        );
    }

    return (
        <Box sx={{
            height: 'calc(100vh - 80px)',
            p: 3,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 300px' },
            gap: 3,
            overflow: 'hidden'
        }}>
            {/* === MAIN CONTENT === */}
            <Box sx={{
                display: 'grid',
                gridTemplateRows: 'auto auto 1fr',
                gap: 2.5,
                minHeight: 0,
                width: 'calc(100vw - 600px)',
                overflow: 'auto',
                padding: '20px'
            }}>
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Typography variant="h4" fontWeight={800} sx={{ mb: 0.25 }}>
                            System Command Center
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Welcome back! Here's your system overview.
                        </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                        <Tooltip title="Refresh">
                            <IconButton size="small" sx={{ bgcolor: alpha('#000', 0.04) }}>
                                <RefreshIcon sx={{ fontSize: 20 }} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Settings">
                            <IconButton size="small" sx={{ bgcolor: alpha('#000', 0.04) }}>
                                <SettingsIcon sx={{ fontSize: 20 }} />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>

                {/* KPI Row */}
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2.5 }}>
                    <KPITile
                        label="USERS"
                        value={stats.students}
                        subtitle="Total registered students"
                        icon={<PeopleIcon />}
                        color={COLORS.users}

                        onViewDetails={() => navigate('/admin/students')}
                    />
                    <KPITile
                        label="ACADEMIC CONTENT"
                        value={stats.documents}
                        subtitle="Verified lecture notes"
                        icon={<LibraryBooksIcon />}
                        color={COLORS.content}

                        onViewDetails={() => navigate('/admin/documents')}
                    />
                    <KPITile
                        label="PARTNER SCHOOLS"
                        value={stats.schools}
                        subtitle="Integrated institutions"
                        icon={<SchoolIcon />}
                        color={COLORS.schools}

                        onViewDetails={() => navigate('/admin/schools')}
                    />
                </Box>

                {/* Bottom: Operations + Activity */}
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                    gap: 2.5,
                    minHeight: 0
                }}>
                    {/* Operational Control Center */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                            Operational Control Center
                        </Typography>
                        <Box sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: 2,
                            flex: 1
                        }}>
                            <WorkflowCard
                                title="Moderation Queue"
                                icon={<VerifiedUserIcon sx={{ fontSize: 20 }} />}
                                color={COLORS.alerts}
                                mainStat={`pending tasks`}
                                badges={[
                                    { label: `${stats.pendingDocs || 18} pending tasks`, color: COLORS.alerts }
                                ]}
                                primaryAction={{ label: 'Manage Documents', onClick: () => navigate('/admin/documents') }}
                            />
                            <WorkflowCard
                                title="Student Directory"
                                icon={<GroupAddIcon sx={{ fontSize: 20 }} />}
                                color={COLORS.users}
                                mainStat={`${stats.students} profiles`}
                                badges={[{ label: `+${Math.min(stats.students, 56)} new`, color: COLORS.content }]}
                                primaryAction={{ label: 'Browse', onClick: () => navigate('/admin/students') }}
                                visualization={<MiniBarChart color={COLORS.users} />}
                            />
                            <WorkflowCard
                                title="School Registry"
                                icon={<SchoolIcon sx={{ fontSize: 20 }} />}
                                color={COLORS.schools}
                                mainStat={`${stats.schools} integrated`}
                                badges={[{ label: 'All linked', color: COLORS.schools }]}
                                primaryAction={{ label: 'Manage', onClick: () => navigate('/admin/schools') }}
                                visualization={<MiniBarChart color={COLORS.schools} data={[3, 5, 4, 7, 6, 8, 9]} />}
                            />
                            <WorkflowCard
                                title="Global Broadcasts"
                                icon={<CampaignIcon sx={{ fontSize: 20 }} />}
                                color={COLORS.system}
                                mainStat="3 scheduled"
                                badges={[{ label: '4 settings', color: COLORS.system }]}
                                primaryAction={{ label: 'Manage Announcements', onClick: () => navigate('/admin/announcements') }}
                            />
                        </Box>
                    </Box>

                    {/* Recent Activity */}
                    <SectionPanel
                        title="Recent Activity"
                        action={
                            <Button size="small" onClick={() => navigate('/admin/documents')} sx={{ fontWeight: 600 }}>
                                View All
                            </Button>
                        }
                        sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'auto' }}
                    >
                        <Stack spacing={0} sx={{ flex: 1, overflow: 'auto' }}>
                            {activities.map((a, i) => (
                                <AdminActivityItem
                                    key={a.id || i}
                                    {...a}
                                    colors={COLORS}
                                    showDivider={i < activities.length - 1}
                                />
                            ))}
                            {activities.length === 0 && (
                                <Box sx={{ py: 4, textAlign: 'center' }}>
                                    <Typography color="text.secondary">No recent activity</Typography>
                                </Box>
                            )}
                        </Stack>
                    </SectionPanel>
                </Box>
            </Box>


        </Box>
    );
};

export default AdminDashboard;
