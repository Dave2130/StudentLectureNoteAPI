import { Paper, Box, Typography, Avatar, Stack, Chip, Button, alpha, useTheme } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const WorkflowCard = ({ title, icon, color, mainStat, badges = [], primaryAction, secondaryAction, visualization }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Paper
            onClick={primaryAction.onClick}
            elevation={0}
            sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: isDark ? alpha('#fff', 0.025) : '#fff',
                border: '1px solid',
                borderColor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.25s ease',
                '&:hover': {
                    borderColor: alpha(color, 0.4),
                    boxShadow: `0 8px 20px ${alpha(color, 0.1)}`
                }
            }}
        >
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
                <Avatar sx={{
                    width: 42,
                    height: 42,
                    bgcolor: alpha(color, 0.1),
                    color,
                    borderRadius: 2,
                    boxShadow: `inset 0 0 0 1px ${alpha(color, 0.2)}`
                }}>
                    {icon}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.9375rem', lineHeight: 1.3, mb: 0.25 }}>
                        {title}
                    </Typography>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'text.primary' }}>
                        {mainStat}
                    </Typography>
                </Box>
                {visualization}
            </Box>

            {/* Badges */}
            {badges.length > 0 && (
                <Stack direction="row" spacing={0.75} sx={{ mb: 1.5, flexWrap: 'wrap' }}>
                    {badges.map((badge, i) => (
                        <Chip
                            key={i}
                            label={badge.label}
                            size="small"
                            sx={{
                                height: 22,
                                fontSize: '0.6875rem',
                                fontWeight: 600,
                                bgcolor: alpha(badge.color || color, 0.1),
                                color: badge.color || color,
                                border: '1px solid',
                                borderColor: alpha(badge.color || color, 0.2),
                                '& .MuiChip-label': { px: 1 }
                            }}
                        />
                    ))}
                </Stack>
            )}

            {/* Actions */}
            <Box sx={{ mt: 'auto', display: 'flex', gap: 1.5, pt: 1 }}>
                {primaryAction && (
                    <Button
                        size="small"
                        onClick={primaryAction.onClick}
                        endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                        sx={{
                            color,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            p: 0,
                            '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                        }}
                    >
                        {primaryAction.label}
                    </Button>
                )}
                
            </Box>
            
            
        </Paper>
    );
};

export default WorkflowCard;
