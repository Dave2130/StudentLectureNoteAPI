import { Box, Typography, Avatar, Chip, alpha, keyframes } from '@mui/material';

// Pulse animation for alerts
const pulse = keyframes`
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
`;

const AlertItem = ({ icon, color, title, time, urgent }) => (
    <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.5,
        borderRadius: 2,
        bgcolor: alpha(color, 0.06),
        border: '1px solid',
        borderColor: alpha(color, 0.12),
        animation: urgent ? `${pulse} 2s ease-in-out infinite` : 'none'
    }}>
        <Avatar sx={{
            width: 28,
            height: 28,
            bgcolor: alpha(color, 0.15),
            color,
            boxShadow: `0 2px 6px ${alpha(color, 0.25)}`
        }}>
            {icon}
        </Avatar>
        <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>{title}</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.6875rem' }}>{time}</Typography>
        </Box>
        {urgent && (
            <Chip
                label="!"
                size="small"
                sx={{
                    height: 20,
                    minWidth: 20,
                    bgcolor: color,
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '0.6875rem',
                    boxShadow: `0 2px 8px ${alpha(color, 0.4)}`
                }}
            />
        )}
    </Box>
);

export default AlertItem;
