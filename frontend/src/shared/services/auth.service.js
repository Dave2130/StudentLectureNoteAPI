import api from './api-client';

export const authService = {
    login: async (email, password, role) => {
        const response = await api.post('/auth/login', { email, password, role });
        return response.data;
    },
    register: async (email, password, role) => {
        const response = await api.post('/auth/register', { email, password, role });
        return response.data;
    },
    verifyOtp: async (email, otp) => {
        const response = await api.post(`/auth/verify-otp`, { email, otp });
        return response.data;
    },
    verifyOtpForReset: async (email, otp) => {
        const response = await api.post('/auth/verify-otp-reset', { email, otp });
        return response.data;
    },
    refreshToken: async () => {
        const response = await api.post('/auth/refresh-token');
        return response.data;
    },
    logout: async () => {
        const response = await api.post('/auth/logout');
        return response.data;
    },
    resendOtp: async (email, purpose) => {
        const response = await api.post('/auth/resend-otp', { email, purpose });
        return response.data;
    },
    forgotPassword: async (email) => {
        const response = await api.post('/auth/forgot-password', { email });
        return response.data;
    },
    resetPassword: async (email, token, newPassword) => {
        const response = await api.post('/auth/reset-password', { email, token, newPassword });
        return response.data;
    },
    // Health check can also reside here or in a strictly 'core' service, 
    // but putting it here for now as it's a general system check often used in auth flows (e.g. startup)
    checkHealth: async () => {
        try {
            const res = await api.get('/health', { timeout: 3000 });
            return res.status === 200;
        } catch (error) {
            return false;
        }
    }
};
