import api from '../shared/services/api-client';

export const announcementService = {
    getAll: async (schoolId = null, courseId = null) => {
        const params = {};
        if (schoolId) params.schoolId = schoolId;
        if (courseId) params.courseId = courseId;

        const response = await api.get('/Announcements', { params });
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`/Announcements/${id}`);
        return response.data;
    },
    create: async (announcementData) => {
        const response = await api.post('/Announcements', announcementData);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/Announcements/${id}`);
        return response.data;
    },
};
