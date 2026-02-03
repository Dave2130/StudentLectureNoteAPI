import { Card, CardContent, Box, Typography, Avatar, Skeleton, alpha, useTheme } from '@mui/material';

const StatCard = ({ title, value, icon, color = 'primary.main', subtitle, loading }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    // Helper to resolve color from theme or hex
    const resolveColor = (c) => {
        if (c.startsWith('#') || c.startsWith('rgb')) return c;
        const parts = c.split('.');
        return parts.length === 2 ? theme.palette[parts[0]][parts[1]] : c;
    }
    const finalColor = resolveColor(color);

    return (
        <Card sx={{
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            bgcolor: isDark ? alpha(finalColor, 0.12) : alpha(finalColor, 0.04),
            borderColor: isDark ? alpha(finalColor, 0.3) : alpha(finalColor, 0.2),
            '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: `0 12px 24px ${alpha(finalColor, 0.2)}`,
                borderColor: finalColor,
                bgcolor: isDark ? alpha(finalColor, 0.15) : alpha(finalColor, 0.06)
            }
        }}>
            <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                        <Typography
                            variant="overline"
                            sx={{
                                fontWeight: 900,
                                letterSpacing: 1.2,
                                color: isDark ? alpha('#fff', 0.9) : 'text.secondary',
                                fontSize: '0.75rem'
                            }}
                        >
                            {title}
                        </Typography>
                        {loading ? (
                            <Skeleton variant="text" width={60} height={48} />
                        ) : (
                            <Typography
                                variant="h3"
                                fontWeight={900}
                                sx={{
                                    color: isDark ? '#fff' : 'text.primary',
                                    lineHeight: 1.2,
                                    mt: 0.5,
                                    letterSpacing: '-0.02em'
                                }}
                            >
                                {String(value || 0)}
                            </Typography>
                        )}
                        {subtitle && (
                            <Typography
                                variant="caption"
                                sx={{
                                    mt: 1,
                                    display: 'block',
                                    fontWeight: 600,
                                    color: isDark ? alpha('#fff', 0.7) : 'text.secondary',
                                    fontSize: '0.8rem'
                                }}
                            >
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Avatar sx={{
                        bgcolor: isDark ? alpha(finalColor, 0.2) : alpha(finalColor, 0.15),
                        color: isDark ? finalColor : finalColor,
                        width: 48,
                        height: 48,
                        borderRadius: 2.5,
                        boxShadow: `0 4px 10px ${alpha(finalColor, 0.15)}`
                    }}>
                        {icon}
                    </Avatar>
                </Box>
            </CardContent>
        </Card>
    );
};

export default StatCard;
