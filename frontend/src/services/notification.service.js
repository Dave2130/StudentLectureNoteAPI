import api from '../shared/services/api-client';

export const notificationService = {
    getAll: async () => {
        const response = await api.get('/Notifications');
        return response.data;
    },
    markAsRead: async (id) => {
        const response = await api.post(`/Notifications/${id}/read`);
        return response.data;
    },
    markAllAsRead: async () => {
        const response = await api.post('/Notifications/read-all');
        return response.data;
    },
};
