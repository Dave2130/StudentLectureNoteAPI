import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import { setAccessToken, refreshAccessToken, onAuthStateChanged } from '../services/api-client';

const AuthContext = createContext(null);

// Session tracking key
const SESSION_FLAG_KEY = 'hasActiveSession';

// Broadcast Channel for cross-tab communication
const authChannel = new BroadcastChannel('auth_sync_channel');

const decodeToken = (token) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const updateUserDataFromToken = (token) => {
        if (!token) {
            setUser(null);
            return;
        }
        const decoded = decodeToken(token);
        if (decoded) {
            const roleClaim = decoded.role || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
            const roles = Array.isArray(roleClaim) ? roleClaim : (roleClaim ? [roleClaim] : []);

            setUser({
                id: decoded.sub || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
                email: decoded.email || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
                roles: roles,
                role: roles[0] || null,
                profilePictureUrl: decoded.profilePictureUrl || null
            });
        } else {
            setUser(null);
        }
    };

    useEffect(() => {
        // 1. Restore session on initial load
        const restoreSession = async () => {
            const hadSession = localStorage.getItem(SESSION_FLAG_KEY) === 'true';
            if (!hadSession) {
                setLoading(false);
                return;
            }

            try {
                const token = await refreshAccessToken();
                updateUserDataFromToken(token);
            } catch (error) {
                localStorage.removeItem(SESSION_FLAG_KEY);
            } finally {
                setLoading(false);
            }
        };
        restoreSession();

        // 2. Listen to api-client auth changes (e.g. silent refresh in this tab)
        const unsubscribe = onAuthStateChanged((token) => {
            updateUserDataFromToken(token);
            if (token) {
                localStorage.setItem(SESSION_FLAG_KEY, 'true');
            } else {
                localStorage.removeItem(SESSION_FLAG_KEY);
            }
        });

        // 3. Listen to cross-tab events
        const handleChannelMessage = (event) => {
            const { type, email } = event.data;

            if (type === 'LOGIN' || type === 'REFRESHED') {
                // Another tab logged in or refreshed - sync our state
                // We don't have the token in the message (security), so we trigger our own refresh
                refreshAccessToken().catch(() => { });
            } else if (type === 'LOGOUT') {
                // Another tab logged out
                setUser(null);
                setAccessToken(null);
                localStorage.removeItem(SESSION_FLAG_KEY);
            }
        };

        authChannel.addEventListener('message', handleChannelMessage);

        return () => {
            unsubscribe();
            authChannel.removeEventListener('message', handleChannelMessage);
        };
    }, []);

    const login = async (email, password, role) => {
        return authService.login(email.trim(), password, role);
    };

    const verifyOtp = async (email, otp) => {
        const trimmedEmail = email.trim();
        const data = await authService.verifyOtp(trimmedEmail, otp);
        setAccessToken(data.token);

        const decoded = decodeToken(data.token);
        const authenticatedEmail = decoded?.email || decoded?.sub || decoded?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'];

        // Use role from response if available, else from token
        const userRole = data.role || decoded?.role || decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

        updateUserDataFromToken(data.token);
        localStorage.setItem(SESSION_FLAG_KEY, 'true');

        // Notify other tabs
        authChannel.postMessage({ type: 'LOGIN', email: authenticatedEmail });

        return { ...data, role: Array.isArray(userRole) ? userRole[0] : userRole };
    };

    const logout = async () => {
        try {
            await authService.logout();
        } catch (e) { /* ignore */ }

        localStorage.removeItem(SESSION_FLAG_KEY);
        setUser(null);
        setAccessToken(null);

        // Notify other tabs
        authChannel.postMessage({ type: 'LOGOUT' });
    };

    const register = async (email, password) => {
        return authService.register(email.trim(), password);
    };

    const resendOtp = async (email, purpose) => {
        return authService.resendOtp(email.trim(), purpose);
    };

    const forgotPassword = async (email) => {
        return authService.forgotPassword(email.trim());
    };

    const verifyOtpForReset = async (email, otp) => {
        return authService.verifyOtpForReset(email.trim(), otp);
    };

    const resetPassword = async (email, token, newPassword) => {
        return authService.resetPassword(email.trim(), token, newPassword);
    };

    const updateProfilePicture = (url) => {
        setUser(prev => prev ? { ...prev, profilePictureUrl: url } : null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            verifyOtp,
            logout,
            register,
            resendOtp,
            forgotPassword,
            verifyOtpForReset,
            resetPassword,
            updateProfilePicture,
            isAuthenticated: !!user,
            loading
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

