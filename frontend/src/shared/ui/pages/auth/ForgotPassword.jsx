import { useState } from 'react';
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
    InputAdornment,
    CircularProgress
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import EmailIcon from '@mui/icons-material/Email';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { useAuth } from '../../../contexts/AuthContext';
import ErrorMessage from '../../../ui/components/ErrorMessage';
import { extractErrorMessage } from '../../../utils/errorUtils';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { forgotPassword } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsSubmitting(true);
        try {
            await forgotPassword(email);
            setSuccess('Recovery OTP sent to your email!');
            setTimeout(() => {
                navigate('/verify-otp', { state: { email, purpose: 'forgot-password' } });
            }, 1500);
        } catch (err) {
            setError(extractErrorMessage(err, 'Could not send recovery code. Please try again.'));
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
                        Reset Password
                    </Typography>
                    <Typography variant="body1" color="text.secondary" textAlign="center">
                        Enter your email address and we'll send you a 6-digit code to reset your password.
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
                        <ErrorMessage message={success} type="success" dismissible={false} />

                        <TextField
                            fullWidth
                            label="Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={!!success}
                            variant="outlined"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={isSubmitting || !!success}
                            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : null}
                            sx={{
                                py: 1.5,
                                borderRadius: 3,
                                fontWeight: 700,
                                textTransform: 'none',
                                fontSize: '1rem',
                                boxShadow: '0 8px 16px rgba(99, 102, 241, 0.2)'
                            }}
                        >
                            {isSubmitting ? 'Sending Code...' : success ? 'Redirecting...' : 'Send Recovery Code'}
                        </Button>

                        <Box sx={{ textAlign: 'center' }}>
                            <MuiLink
                                component={RouterLink}
                                to="/login"
                                sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    textDecoration: 'none',
                                    fontWeight: 700,
                                    color: 'text.secondary',
                                    '&:hover': { color: 'primary.main' }
                                }}
                            >
                                <ArrowBackIcon sx={{ fontSize: 20 }} />
                                Back to Sign In
                            </MuiLink>
                        </Box>
                    </Stack>
                </Paper>
            </Container>
        </Box>
    );
};

export default ForgotPassword;
