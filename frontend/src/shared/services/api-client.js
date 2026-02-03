import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5176/api';

const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true, // Required for cookies (refresh token) to be sent
});

// In-memory token storage
let accessToken = null;
let refreshTokenPromise = null;
const authListeners = new Set();

export const onAuthStateChanged = (callback) => {
    authListeners.add(callback);
    return () => authListeners.delete(callback);
};

export const setAccessToken = (token) => {
    const changed = accessToken !== token;
    accessToken = token;
    if (changed) {
        authListeners.forEach(listener => listener(token));
    }
};

export const getAccessToken = () => accessToken;

/**
 * Shared refresh token logic to prevent parallel refresh requests
 */
const refreshAccessToken = async () => {
    if (refreshTokenPromise) {
        return refreshTokenPromise;
    }

    refreshTokenPromise = (async () => {
        try {
            const response = await api.post('/auth/refresh-token');
            const { token } = response.data;
            setAccessToken(token);
            return token;
        } catch (error) {
            setAccessToken(null);
            localStorage.removeItem('hasActiveSession');
            throw error;
        } finally {
            refreshTokenPromise = null;
        }
    })();

    return refreshTokenPromise;
};

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for silent refresh and error normalization
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If error is 401 AND it's not already a retry AND it's not a refresh token request itself AND it's not a login request
        if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('/auth/refresh-token') && !originalRequest.url.includes('/auth/login')) {
            originalRequest._retry = true;

            try {
                const token = await refreshAccessToken();
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return api(originalRequest);
            } catch (refreshError) {
                // If refresh fails, we can't do anything but reject the original request
                // We also normalize this error
                const normalizedRefreshError = {
                    status: refreshError.response?.status,
                    message: refreshError.response?.data?.message || 'Session expired. Please login again.',
                    isRefreshError: true
                };
                return Promise.reject(normalizedRefreshError);
            }
        }

        // Normalize error shape
        const normalizedError = {
            status: error.response?.status,
            message: error.response?.data?.message || 'An unexpected error occurred',
            originalError: error
        };

        return Promise.reject(normalizedError);
    }
);

// Specifically export the shared refresh logic
export { refreshAccessToken };
export default api;

