import { Component } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    Stack,
    Collapse,
    IconButton,
    Avatar
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import RefreshIcon from '@mui/icons-material/Refresh';
import HomeIcon from '@mui/icons-material/Home';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null, showDetails: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });
        // Log to console or error reporting service
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null, errorInfo: null, showDetails: false });
    };

    handleGoHome = () => {
        window.location.href = '/dashboard';
    };

    toggleDetails = () => {
        this.setState(prev => ({ showDetails: !prev.showDetails }));
    };

    render() {
        if (this.state.hasError) {
            return (
                <Box
                    sx={{
                        minHeight: '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'background.default',
                        p: 3
                    }}
                >
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 4, sm: 6 },
                            maxWidth: 500,
                            width: '100%',
                            textAlign: 'center',
                            borderRadius: 4,
                            border: '1px solid',
                            borderColor: 'divider'
                        }}
                    >
                        <Avatar
                            sx={{
                                width: 64,
                                height: 64,
                                bgcolor: 'warning.light',
                                color: 'warning.dark',
                                mx: 'auto',
                                mb: 3
                            }}
                        >
                            <WarningAmberIcon sx={{ fontSize: 32 }} />
                        </Avatar>

                        <Typography variant="h4" fontWeight={800} gutterBottom>
                            Oops! Something went wrong
                        </Typography>

                        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                            We're sorry, but something unexpected happened.
                            Please try again or return to the dashboard.
                        </Typography>

                        {import.meta.env.DEV && this.state.error && (
                            <Box sx={{ mb: 3, textAlign: 'left' }}>
                                <Button
                                    onClick={this.toggleDetails}
                                    endIcon={<ExpandMoreIcon sx={{
                                        transform: this.state.showDetails ? 'rotate(180deg)' : 'none',
                                        transition: 'transform 0.2s'
                                    }} />}
                                    size="small"
                                    color="inherit"
                                    sx={{ mb: 1 }}
                                >
                                    Technical Details
                                </Button>
                                <Collapse in={this.state.showDetails}>
                                    <Box
                                        sx={{
                                            bgcolor: 'grey.100',
                                            p: 2,
                                            borderRadius: 2,
                                            overflow: 'auto',
                                            maxHeight: 200
                                        }}
                                    >
                                        <Typography
                                            component="pre"
                                            variant="caption"
                                            sx={{
                                                fontFamily: 'monospace',
                                                whiteSpace: 'pre-wrap',
                                                wordBreak: 'break-word',
                                                m: 0
                                            }}
                                        >
                                            {this.state.error.toString()}
                                        </Typography>
                                        {this.state.errorInfo && (
                                            <Typography
                                                component="pre"
                                                variant="caption"
                                                sx={{
                                                    fontFamily: 'monospace',
                                                    whiteSpace: 'pre-wrap',
                                                    wordBreak: 'break-word',
                                                    m: 0,
                                                    mt: 1
                                                }}
                                            >
                                                {this.state.errorInfo.componentStack}
                                            </Typography>
                                        )}
                                    </Box>
                                </Collapse>
                            </Box>
                        )}

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                            <Button
                                variant="contained"
                                onClick={this.handleRetry}
                                startIcon={<RefreshIcon />}
                                sx={{ borderRadius: 2, px: 3 }}
                            >
                                Try Again
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={this.handleGoHome}
                                startIcon={<HomeIcon />}
                                sx={{ borderRadius: 2, px: 3 }}
                            >
                                Go to Dashboard
                            </Button>
                        </Stack>
                    </Paper>
                </Box>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
