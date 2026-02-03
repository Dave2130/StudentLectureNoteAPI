import { useState, useEffect } from 'react';
import {
    Container,
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Link as MuiLink,
    Stack,
    Avatar,
    CircularProgress,
    alpha
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';

import { useAuth } from '../../../contexts/AuthContext';
import ErrorMessage from '../../../ui/components/ErrorMessage';
import { extractErrorMessage } from '../../../utils/errorUtils';

const VerifyOtp = () => {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const { verifyOtp, verifyOtpForReset, resendOtp } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;
    const purpose = location.state?.purpose;

    // Cooldown timer logic
    useEffect(() => {
        if (cooldown > 0) {
            const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [cooldown]);

    const handleResend = async () => {
        if (cooldown > 0) return;
        setError('');
        setSuccess('');
        try {
            // Map location.state purpose to backend enum Purpose string
            let backendPurpose = 'Login';
            if (purpose === 'registration') backendPurpose = 'Registration';
            if (purpose === 'forgot-password' || purpose === 'PasswordReset') backendPurpose = 'PasswordReset';

            await resendOtp(email, backendPurpose);
            setSuccess('A fresh code has been sent to your email.');
            setCooldown(60); // 60 seconds cooldown
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to resend code. Please try again.'));
        }
    };

    // Redirect to login if no email is provided (prevent direct access)
    useEffect(() => {
        if (!email) {
            navigate('/login');
        }
    }, [email, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsSubmitting(true);
        try {
            if (purpose === 'forgot-password') {
                const result = await verifyOtpForReset(email, otp);
                setSuccess('Identity verified! Please set your new password.');
                setTimeout(() => {
                    navigate('/reset-password', { state: { email, token: result.token } });
                }, 2000);
            } else {
                const result = await verifyOtp(email, otp);
                setSuccess('Identity verified! Accessing dashboard...');

                setTimeout(() => {
                    navigate('/dashboard');
                }, 2000);
            }
        } catch (err) {
            setError(extractErrorMessage(err, 'Invalid or expired code. Please try again.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                py: 4
            }}
        >
            <Container maxWidth="sm">
                <Box sx={{ mb: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Avatar sx={{ mb: 2, bgcolor: 'primary.main', width: 56, height: 56 }}>
                        <LibraryBooksIcon sx={{ fontSize: 32 }} />
                    </Avatar>
                    <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em', mb: 1 }}>
                        Secure Access
                    </Typography>
                    <Typography variant="body1" color="text.secondary" textAlign="center">
                        We've sent a 6-digit verification code to <strong>{email}</strong>.
                    </Typography>
                </Box>

                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 4, sm: 6 },
                        borderRadius: 6,
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper'
                    }}
                >
                    <Stack spacing={4} component="form" onSubmit={handleSubmit}>
                        <ErrorMessage message={error} type="error" onDismiss={() => setError('')} />
                        <ErrorMessage message={success} type="success" onDismiss={() => setSuccess('')} />

                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                                One-Time Password
                            </Typography>
                            <TextField
                                fullWidth
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                required
                                placeholder="000000"
                                variant="outlined"
                                inputProps={{
                                    maxLength: 6,
                                    style: {
                                        textAlign: 'center',
                                        fontSize: '2rem',
                                        letterSpacing: '0.4em',
                                        fontWeight: 800,
                                        fontFamily: 'monospace'
                                    }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 4,
                                        bgcolor: alpha('#000', 0.02)
                                    }
                                }}
                            />
                        </Box>

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={isSubmitting || !!success}
                            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : success ? null : <VpnKeyIcon />}
                            sx={{
                                py: 1.5,
                                borderRadius: 3,
                                fontWeight: 700,
                                textTransform: 'none',
                                fontSize: '1rem',
                                boxShadow: '0 8px 16px rgba(99, 102, 241, 0.2)'
                            }}
                        >
                            {isSubmitting ? 'Verifying...' : success ? 'Identity Confirmed' : 'Verify Code'}
                        </Button>

                        <Typography variant="body2" color="text.secondary" textAlign="center">
                            Didn't receive the code?{' '}
                            <MuiLink
                                component="button"
                                type="button"
                                onClick={handleResend}
                                disabled={cooldown > 0}
                                fontWeight={700}
                                sx={{
                                    textDecoration: 'none',
                                    '&:hover': { textDecoration: 'underline' },
                                    '&:disabled': { color: 'text.disabled', cursor: 'not-allowed' }
                                }}
                            >
                                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Email'}
                            </MuiLink>
                        </Typography>
                    </Stack>
                </Paper>
            </Container>
        </Box>
    );
};

export default VerifyOtp;
