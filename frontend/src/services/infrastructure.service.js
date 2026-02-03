import api from '../shared/services/api-client';

export const infrastructureService = {
    triggerBackup: async () => {
        const response = await api.post('/admin/Infrastructure/backup');
        return response.data;
    },
    getLatestBackup: async () => {
        const response = await api.get('/admin/Infrastructure/backup/latest');
        return response.data;
    }
};
