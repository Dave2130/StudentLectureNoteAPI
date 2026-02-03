import { Button } from '@mui/material';

const QuickAction = ({ label, icon, gradient, variant, onClick }) => (
    <Button
        fullWidth
        onClick={onClick}
        startIcon={icon}
        sx={{
            py: 1.25,
            px: 2,
            borderRadius: 2.5,
            fontWeight: 600,
            fontSize: '0.8125rem',
            textTransform: 'none',
            justifyContent: 'flex-start',
            background: variant === 'danger'
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                : gradient,
            color: '#fff',
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            transition: 'all 0.25s ease',
            '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 6px 20px rgba(0,0,0,0.25)'
            }
        }}
    >
        {label}
    </Button>
);

export default QuickAction;
