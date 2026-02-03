import { Button, alpha } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

/**
 * Gradient quick action button for sidebar panels
 */
const QuickActionButton = ({
    label,
    icon,
    gradient = 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    color = '#fff',
    onClick,
    variant = 'gradient',
    fullWidth = true
}) => {
    if (variant === 'danger') {
        return (
            <Button
                fullWidth={fullWidth}
                onClick={onClick}
                startIcon={icon}
                sx={{
                    py: 1.25,
                    px: 2,
                    borderRadius: 2,
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    textTransform: 'none',
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: '#fff',
                    justifyContent: 'flex-start',
                    '&:hover': {
                        background: 'linear-gradient(135deg, #f87171 0%, #ef4444 100%)',
                    }
                }}
                endIcon={<ArrowForwardIcon sx={{ fontSize: 16, ml: 'auto' }} />}
            >
                {label}
            </Button>
        );
    }

    return (
        <Button
            fullWidth={fullWidth}
            onClick={onClick}
            startIcon={icon}
            sx={{
                py: 1.25,
                px: 2,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: '0.8rem',
                textTransform: 'none',
                background: gradient,
                color: color,
                justifyContent: 'flex-start',
                boxShadow: `0 4px 14px ${alpha('#6366f1', 0.25)}`,
                transition: 'all 0.2s ease',
                '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 6px 20px ${alpha('#6366f1', 0.35)}`,
                }
            }}
            endIcon={<ArrowForwardIcon sx={{ fontSize: 16, ml: 'auto' }} />}
        >
            {label}
        </Button>
    );
};

export default QuickActionButton;
