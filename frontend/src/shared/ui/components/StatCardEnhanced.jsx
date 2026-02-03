import { Box, Typography, Avatar, Paper, Button, alpha, useTheme } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

/**
 * Enhanced stat card with gradient accent, sparkline visualization, and action link
 */
const StatCardEnhanced = ({
    label,
    value,
    subtitle,
    icon,
    color = '#6366f1',
    trend,
    onViewDetails
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    // Generate mock sparkline data
    const sparklineData = [40, 65, 45, 80, 55, 75, 60, 85, 70, 90];

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: isDark ? alpha('#fff', 0.03) : '#fff',
                border: '1px solid',
                borderColor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 25px ${alpha(color, 0.15)}`,
                    borderColor: alpha(color, 0.3),
                }
            }}
        >
            {/* Top accent bar */}
            <Box sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: color,
            }} />

            {/* Header */}
            <Typography
                variant="overline"
                sx={{
                    color: color,
                    fontWeight: 700,
                    fontSize: '0.65rem',
                    letterSpacing: '0.1em',
                    mb: 1,
                    display: 'block'
                }}
            >
                {label}
            </Typography>

            {/* Content row */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
                <Box>
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 800,
                            fontSize: '2rem',
                            lineHeight: 1,
                            color: 'text.primary',
                            mb: 0.5
                        }}
                    >
                        {typeof value === 'number' ? value.toLocaleString() : value}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            color: 'text.secondary',
                            fontSize: '0.75rem',
                            display: 'block'
                        }}
                    >
                        {subtitle}
                    </Typography>
                </Box>

                {/* Icon */}
                <Avatar
                    sx={{
                        width: 44,
                        height: 44,
                        bgcolor: alpha(color, 0.1),
                        color: color,
                        borderRadius: 2,
                    }}
                >
                    {icon}
                </Avatar>
            </Box>

            {/* Action + Sparkline */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mt: 2,
                pt: 1.5,
                borderTop: '1px solid',
                borderColor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05)
            }}>
                <Button
                    size="small"
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                    onClick={onViewDetails}
                    sx={{
                        color: 'text.secondary',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        p: 0,
                        minWidth: 'auto',
                        '&:hover': {
                            bgcolor: 'transparent',
                            color: color,
                        }
                    }}
                >
                    View details
                </Button>

                {/* Sparkline */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '2px',
                    height: 24
                }}>
                    {sparklineData.map((h, i) => (
                        <Box
                            key={i}
                            sx={{
                                width: 3,
                                height: `${h * 0.24}px`,
                                bgcolor: alpha(color, i === sparklineData.length - 1 ? 1 : 0.4),
                                borderRadius: 0.5,
                            }}
                        />
                    ))}
                </Box>

                {/* Trend indicator */}
                {trend && (
                    <Typography
                        sx={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            color: trend.startsWith('+') ? '#10b981' : '#ef4444',
                            ml: 1
                        }}
                    >
                        {trend}
                    </Typography>
                )}
            </Box>
        </Paper>
    );
};

export default StatCardEnhanced;
