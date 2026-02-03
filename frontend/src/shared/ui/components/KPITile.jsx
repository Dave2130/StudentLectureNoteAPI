import { Paper, Box, Typography, Avatar, alpha, useTheme } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const KPITile = ({ label, value, subtitle, icon, color, trend, onViewDetails, sparklineData = [35, 50, 40, 70, 55, 80, 65, 90, 75, 95] }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Paper
            elevation={0}
            onClick={onViewDetails}
            sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: isDark ? alpha('#fff', 0.03) : '#fff',
                border: '1px solid',
                borderColor: isDark ? alpha('#fff', 0.08) : alpha('#000', 0.06),
                position: 'relative',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                backdropFilter: 'blur(10px)',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 12px 24px ${alpha(color, 0.15)}`,
                    borderColor: alpha(color, 0.4)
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
                background: `linear-gradient(90deg, ${color} 0%, ${alpha(color, 0.6)} 100%)`
            }} />

            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
                <Typography sx={{
                    color,
                    fontWeight: 700,
                    fontSize: '0.6875rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase'
                }}>
                    {label}
                </Typography>
                <Avatar sx={{
                    width: 44,
                    height: 44,
                    bgcolor: alpha(color, 0.1),
                    color,
                    borderRadius: 2.5,
                    boxShadow: `0 4px 12px ${alpha(color, 0.2)}`
                }}>
                    {icon}
                </Avatar>
            </Box>

            {/* Value */}
            <Typography sx={{
                fontWeight: 800,
                fontSize: '2.25rem',
                lineHeight: 1,
                color: 'text.primary',
                mb: 0.5
            }}>
                {typeof value === 'number' ? value.toLocaleString() : value}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8125rem', mb: 2 }}>
                {subtitle}
            </Typography>

            {/* Footer with sparkline */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                pt: 1.5,
                borderTop: '1px solid',
                borderColor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.06)
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <TrendingUpIcon sx={{ fontSize: 14, color: theme.palette.success.main }} />
                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: theme.palette.success.main }}>
                        {trend}
                    </Typography>
                </Box>

                {/* Sparkline */}
                {sparklineData && (
                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: 20 }}>
                        {sparklineData.map((h, i) => (
                            <Box
                                key={i}
                                sx={{
                                    width: 3,
                                    height: `${h * 0.2}px`,
                                    bgcolor: alpha(color, i === sparklineData.length - 1 ? 1 : 0.35),
                                    borderRadius: 0.5,
                                    transition: 'height 0.3s ease'
                                }}
                            />
                        ))}
                    </Box>
                )}

                <Typography sx={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'text.secondary',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5
                }}>
                    View <ArrowForwardIcon sx={{ fontSize: 12 }} />
                </Typography>
            </Box>
        </Paper>
    );
};

export default KPITile;
