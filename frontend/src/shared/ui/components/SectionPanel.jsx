import { Paper, Box, Typography, IconButton, alpha, useTheme } from '@mui/material';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

const SectionPanel = ({ title, action, children, sx = {} }) => {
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
                backdropFilter: 'blur(10px)',
                ...sx
            }}
        >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={700}>{title}</Typography>
                {action || <IconButton size="small"><MoreHorizIcon sx={{ fontSize: 18 }} /></IconButton>}
            </Box>
            {children}
        </Paper>
    );
};

export default SectionPanel;
