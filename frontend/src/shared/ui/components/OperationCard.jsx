import { Box, Typography, Avatar, Paper, Button, Chip, Stack, alpha, useTheme } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

/**
 * Operation card for dashboard control center
 */
const OperationCard = ({
    title,
    icon,
    color = '#6366f1',
    stats = [],
    badges = [],
    primaryAction,
    secondaryAction,
    visualization
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                border: '1px solid',
                borderColor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                '&:hover': {
                    borderColor: alpha(color, 0.3),
                    boxShadow: `0 4px 15px ${alpha(color, 0.08)}`,
                }
            }}
        >
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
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

                <Box sx={{ flex: 1 }}>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            fontWeight: 700,
                            fontSize: '0.95rem',
                            color: 'text.primary',
                            mb: 0.5
                        }}
                    >
                        {title}
                    </Typography>

                    {/* Stats row */}
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        {stats.map((stat, i) => (
                            <Typography
                                key={i}
                                variant="caption"
                                sx={{
                                    color: i === 0 ? 'text.primary' : 'text.secondary',
                                    fontWeight: i === 0 ? 700 : 500,
                                    fontSize: i === 0 ? '0.85rem' : '0.75rem'
                                }}
                            >
                                {stat}
                            </Typography>
                        ))}
                    </Box>

                    {/* Badges */}
                    {badges.length > 0 && (
                        <Stack direction="row" spacing={0.75} sx={{ mt: 1 }}>
                            {badges.map((badge, i) => (
                                <Chip
                                    key={i}
                                    label={badge.label}
                                    size="small"
                                    sx={{
                                        height: 20,
                                        fontSize: '0.65rem',
                                        fontWeight: 600,
                                        bgcolor: alpha(badge.color || color, 0.1),
                                        color: badge.color || color,
                                        '& .MuiChip-label': { px: 1 }
                                    }}
                                />
                            ))}
                        </Stack>
                    )}
                </Box>

                {/* Visualization (if provided) */}
                {visualization && (
                    <Box sx={{ ml: 'auto' }}>
                        {visualization}
                    </Box>
                )}
            </Box>

            {/* Actions */}
            <Box sx={{
                mt: 'auto',
                pt: 2,
                display: 'flex',
                gap: 1.5,
                flexWrap: 'wrap'
            }}>
                {primaryAction && (
                    <Button
                        size="small"
                        onClick={primaryAction.onClick}
                        endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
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
                        {primaryAction.label}
                    </Button>
                )}
                {secondaryAction && (
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={secondaryAction.onClick}
                        sx={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 2,
                            borderColor: isDark ? alpha('#fff', 0.15) : alpha('#000', 0.15),
                            color: 'text.secondary',
                            '&:hover': {
                                bgcolor: alpha(color, 0.05),
                                borderColor: color,
                                color: color,
                            }
                        }}
                    >
                        {secondaryAction.label}
                    </Button>
                )}
            </Box>
        </Paper>
    );
};

export default OperationCard;
