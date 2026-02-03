import { createTheme, alpha } from '@mui/material/styles';

const getAppTheme = (mode) => createTheme({
    palette: {
        mode,
        primary: {
            light: '#818cf8',
            main: '#6366f1',
            dark: '#4f46e5',
            contrastText: '#ffffff',
        },
        secondary: {
            light: mode === 'dark' ? '#1e293b' : '#f1f5f9',
            main: '#64748b',
            dark: mode === 'dark' ? '#0f172a' : '#334155',
            contrastText: '#ffffff',
        },
        success: {
            light: '#34d399',
            main: '#10b981',
            dark: '#059669',
        },
        warning: {
            light: '#fbbf24',
            main: '#f59e0b',
            dark: '#d97706',
        },
        error: {
            light: '#f87171',
            main: '#ef4444',
            dark: '#dc2626',
        },
        info: {
            light: '#60a5fa',
            main: '#3b82f6',
            dark: '#2563eb',
        },
        background: {
            default: mode === 'dark' ? '#0f172a' : '#f8fafc',
            paper: mode === 'dark' ? '#1e293b' : '#ffffff',
        },
        text: {
            primary: mode === 'dark' ? '#f1f5f9' : '#1e293b',
            secondary: '#64748b',
        },
        divider: mode === 'dark' ? '#334155' : '#e2e8f0',
        // Custom colors for the new design
        sidebar: {
            main: '#1a1f37',
            dark: '#151929',
            light: '#252b48',
            active: '#6366f1',
            hover: 'rgba(99, 102, 241, 0.1)',
        },
        gradients: {
            blue: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            green: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            purple: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
            orange: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            red: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
        },
    },
    typography: {
        fontFamily: "'Inter', 'system-ui', '-apple-system', 'sans-serif'",
        h1: {
            fontSize: '2.25rem',
            fontWeight: 900,
            letterSpacing: '-0.04em',
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
        },
        h2: {
            fontSize: '1.75rem',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
        },
        h3: {
            fontSize: '1.5rem',
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
        },
        h4: {
            fontSize: '1.25rem',
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
        },
        h5: {
            fontSize: '1.125rem',
            fontWeight: 600,
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
        },
        h6: {
            fontSize: '1rem',
            fontWeight: 600,
            color: mode === 'dark' ? '#f1f5f9' : '#0f172a',
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
        overline: {
            fontSize: '0.6875rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
        },
    },
    shape: {
        borderRadius: 12,
    },
    shadows: [
        'none',
        '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        ...Array(18).fill('none'), // Fill remaining shadow slots
    ],
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    padding: '0.625rem 1.25rem',
                    borderRadius: 10,
                },
            },
            variants: [
                {
                    props: { variant: 'gradient' },
                    style: {
                        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                        color: '#ffffff',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
                        },
                    },
                },
            ],
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    boxShadow: mode === 'dark'
                        ? '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)'
                        : '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
                    border: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
                    borderRadius: 16,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    backdropFilter: 'blur(10px)',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
            },
            variants: [
                {
                    props: { variant: 'glass' },
                    style: {
                        background: mode === 'dark'
                            ? 'rgba(30, 41, 59, 0.7)'
                            : 'rgba(255, 255, 255, 0.7)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid',
                        borderColor: mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(0, 0, 0, 0.05)',
                    },
                },
            ],
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'dark' ? '#0f172a' : '#ffffff',
                    borderBottom: '1px solid',
                    borderColor: mode === 'dark' ? '#334155' : '#e2e8f0',
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                    borderRadius: 8,
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    '&.Mui-selected': {
                        backgroundColor: '#6366f1',
                        '&:hover': {
                            backgroundColor: '#4f46e5',
                        },
                    },
                },
            },
        },
    },
});

export default getAppTheme;
