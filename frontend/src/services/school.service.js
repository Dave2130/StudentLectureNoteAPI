import api from '../shared/services/api-client';

export const schoolService = {
    getAll: async () => {
        const response = await api.get('/admin/Schools');
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`/admin/Schools/${id}`);
        return response.data;
    },
    create: async (name) => {
        const response = await api.post('/admin/Schools', { name });
        return response.data;
    },
    update: async (id, name) => {
        const response = await api.put(`/admin/Schools/${id}`, { name });
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/admin/Schools/${id}`);
        return response.data;
    },
};
