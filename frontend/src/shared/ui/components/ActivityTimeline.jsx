import { Box, Typography, Avatar, Paper, Button, alpha, useTheme } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import ErrorIcon from '@mui/icons-material/Error';
import SchoolIcon from '@mui/icons-material/School';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

/**
 * Activity timeline component for recent activity display
 */
const ActivityTimeline = ({
    activities = [],
    onViewAll,
    compact = false
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const getActivityIcon = (type) => {
        switch (type) {
            case 'approved':
                return { icon: <CheckCircleIcon sx={{ fontSize: 16 }} />, color: '#10b981' };
            case 'warning':
                return { icon: <WarningIcon sx={{ fontSize: 16 }} />, color: '#f59e0b' };
            case 'error':
                return { icon: <ErrorIcon sx={{ fontSize: 16 }} />, color: '#ef4444' };
            case 'school':
                return { icon: <SchoolIcon sx={{ fontSize: 16 }} />, color: '#3b82f6' };
            case 'user':
                return { icon: <PersonAddIcon sx={{ fontSize: 16 }} />, color: '#8b5cf6' };
            default:
                return { icon: <InfoIcon sx={{ fontSize: 16 }} />, color: '#64748b' };
        }
    };

    const formatTimeAgo = (date) => {
        if (!date) return '';
        const now = new Date();
        const past = new Date(date);
        const diffMs = now - past;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    };

    return (
        <Box>
            {activities.length > 0 ? (
                <>
                    {activities.map((activity, index) => {
                        const { icon, color } = getActivityIcon(activity.type);

                        return (
                            <Box
                                key={activity.id || index}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 1.5,
                                    py: compact ? 1 : 1.5,
                                    px: compact ? 0 : 1,
                                    borderRadius: 2,
                                    transition: 'background 0.2s',
                                    '&:hover': {
                                        bgcolor: alpha(theme.palette.primary.main, 0.03)
                                    }
                                }}
                            >
                                {/* Timeline dot */}
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: alpha(color, 0.1),
                                            color: color,
                                        }}
                                    >
                                        {icon}
                                    </Avatar>
                                    {index < activities.length - 1 && (
                                        <Box sx={{
                                            width: 2,
                                            flex: 1,
                                            minHeight: 20,
                                            bgcolor: alpha(theme.palette.divider, 0.5),
                                            mt: 0.5
                                        }} />
                                    )}
                                </Box>

                                {/* Content */}
                                <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: compact ? '0.8rem' : '0.85rem',
                                            color: 'text.primary',
                                            lineHeight: 1.3
                                        }}
                                    >
                                        {activity.title}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: 'text.secondary',
                                            fontSize: '0.7rem',
                                            display: 'block',
                                            mt: 0.25
                                        }}
                                    >
                                        {activity.user}
                                    </Typography>
                                </Box>

                                {/* Timestamp */}
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: 'text.secondary',
                                        fontSize: '0.7rem',
                                        whiteSpace: 'nowrap',
                                        pt: 0.25
                                    }}
                                >
                                    {formatTimeAgo(activity.timestamp)}
                                </Typography>
                            </Box>
                        );
                    })}

                    {/* View All button */}
                    {onViewAll && (
                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                            <Button
                                size="small"
                                onClick={onViewAll}
                                sx={{
                                    color: 'primary.main',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                }}
                            >
                                View All
                            </Button>
                        </Box>
                    )}
                </>
            ) : (
                <Box sx={{
                    py: 4,
                    textAlign: 'center',
                    color: 'text.secondary'
                }}>
                    <InfoIcon sx={{ fontSize: 32, mb: 1, opacity: 0.5 }} />
                    <Typography variant="body2" fontWeight={500}>
                        No recent activity
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default ActivityTimeline;
