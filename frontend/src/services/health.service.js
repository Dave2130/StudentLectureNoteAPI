import api from '../shared/services/api-client';

export const healthService = {
    checkHealth: async () => {
        try {
            const res = await api.get('/health', { timeout: 3000 });
            return res.status === 200;
        } catch {
            return false;
        }
    }
};
