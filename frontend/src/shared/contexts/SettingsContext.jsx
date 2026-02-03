import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import getAppTheme from '../../theme';
import { useAuth } from './AuthContext';
import { profileService } from '../../services/api';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const [settings, setSettings] = useState({
        isDarkMode: false,
        emailNotificationsEnabled: true,
        noteRecommendationsEnabled: true
    });
    const [loading, setLoading] = useState(true);

    // Load settings from backend when authenticated
    useEffect(() => {
        const loadSettings = async () => {
            if (isAuthenticated) {
                try {
                    const profile = await profileService.get();
                    setSettings({
                        isDarkMode: profile.isDarkMode,
                        emailNotificationsEnabled: profile.emailNotificationsEnabled,
                        noteRecommendationsEnabled: profile.noteRecommendationsEnabled
                    });
                } catch (error) {
                    console.error('Failed to load settings:', error);
                }
            } else {
                // Reset to defaults or load from local storage if needed
                const localDark = localStorage.getItem('isDarkMode') === 'true';
                setSettings(prev => ({ ...prev, isDarkMode: localDark }));
            }
            setLoading(false);
        };
        loadSettings();
    }, [isAuthenticated]);

    // Update settings in backend and locally
    const updateSettings = async (newSettings) => {
        const updated = { ...settings, ...newSettings };
        setSettings(updated);

        // Persist dark mode locally for pre-login
        if (newSettings.isDarkMode !== undefined) {
            localStorage.setItem('isDarkMode', newSettings.isDarkMode);
        }

        if (isAuthenticated) {
            try {
                // We use the profile update endpoint
                await profileService.update(newSettings);
            } catch (error) {
                console.error('Failed to persist settings:', error);
                // Optionally rollback or show error
            }
        }
    };

    const theme = useMemo(() =>
        getAppTheme(settings.isDarkMode ? 'dark' : 'light'),
        [settings.isDarkMode]);

    return (
        <SettingsContext.Provider value={{ ...settings, updateSettings, loading }}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </SettingsContext.Provider>
    );
};

export const useSettings = () => useContext(SettingsContext);
