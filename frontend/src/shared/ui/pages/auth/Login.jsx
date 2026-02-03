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
    IconButton,
    CircularProgress,
    alpha,
    Tabs,
    Tab,
    Divider
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import LoginIcon from '@mui/icons-material/Login';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';

import { useAuth } from '../../../contexts/AuthContext';
import ErrorMessage from '../../../ui/components/ErrorMessage';
import { extractErrorMessage } from '../../../utils/errorUtils';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Student');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsSubmitting(true);
        try {
            const result = await login(email, password, role);
            setSuccess(result?.Message || 'OTP sent to your email!');
            setTimeout(() => {
                navigate('/verify-otp', { state: { email, purpose: 'Login', role } });
            }, 1500);
        } catch (err) {
            setError(extractErrorMessage(err, 'Invalid email or password. Please try again.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRoleChange = (event, newRole) => {
        if (newRole !== null) {
            setRole(newRole);
        }
    };

    const handleClickShowPassword = () => setShowPassword((show) => !show);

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
                        Welcome Back
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Sign in to access your lecture notes and library.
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

                        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 1 }}>
                            <Tabs
                                value={role}
                                onChange={handleRoleChange}
                                variant="fullWidth"
                                textColor="primary"
                                indicatorColor="primary"
                            >
                                <Tab
                                    label="Student"
                                    value="Student"
                                    sx={{ fontWeight: 700, textTransform: 'none' }}
                                />
                                <Tab
                                    label="Administrator"
                                    value="Admin"
                                    sx={{ fontWeight: 700, textTransform: 'none' }}
                                />
                            </Tabs>
                        </Box>

                        <Stack spacing={3}>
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
                            <Box>
                                <TextField
                                    fullWidth
                                    label="Password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={!!success}
                                    variant="outlined"
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LockIcon color="action" />
                                            </InputAdornment>
                                        ),
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label="toggle password visibility"
                                                    onClick={handleClickShowPassword}
                                                    edge="end"
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <Box sx={{ mt: 1, textAlign: 'right' }}>
                                    <MuiLink
                                        component={RouterLink}
                                        to="/forgot-password"
                                        variant="caption"
                                        fontWeight={700}
                                        sx={{
                                            color: 'primary.main',
                                            textDecoration: 'none',
                                            '&:hover': { textDecoration: 'underline' }
                                        }}
                                    >
                                        Forgot Password?
                                    </MuiLink>
                                </Box>
                            </Box>
                        </Stack>

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={isSubmitting || !!success}
                            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : success ? null : <LoginIcon />}
                            sx={{
                                py: 1.5,
                                borderRadius: 3,
                                fontWeight: 700,
                                textTransform: 'none',
                                fontSize: '1rem',
                                boxShadow: '0 8px 16px rgba(99, 102, 241, 0.2)'
                            }}
                        >
                            {isSubmitting ? 'Authenticating...' : success ? 'Preparing OTP Verification...' : 'Sign In'}
                        </Button>

                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                New to LectureNotes?{' '}
                                <MuiLink
                                    component={RouterLink}
                                    to="/register"
                                    fontWeight={700}
                                    sx={{
                                        textDecoration: 'none',
                                        '&:hover': { textDecoration: 'underline' }
                                    }}
                                >
                                    Create an Account
                                </MuiLink>
                            </Typography>
                        </Box>
                    </Stack>
                </Paper>
            </Container>
        </Box>
    );
};

export default Login;

