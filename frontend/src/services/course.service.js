import api from '../shared/services/api-client';

export const courseService = {
    // Student endpoints (browse)
    getAll: async () => {
        const response = await api.get('/student/Course/browse');
        return response.data;
    },
    search: async (keyword) => {
        const response = await api.get(`/student/Course/search`, {
            params: { keyword }
        });
        return response.data;
    },
    filter: async (keyword) => {
        const response = await api.get(`/student/Course/filter`, {
            params: { keyword }
        });
        return response.data;
    },
    // Admin endpoints
    getAllAdmin: async () => {
        const response = await api.get('/admin/Courses');
        return response.data;
    },
    getBySchool: async (schoolId) => {
        const response = await api.get(`/admin/Courses/by-school/${schoolId}`);
        return response.data;
    },
    create: async (title, description, schoolId) => {
        const response = await api.post('/admin/Courses', { title, description, schoolId });
        return response.data;
    },
    update: async (id, title, description) => {
        const response = await api.put(`/admin/Courses/${id}`, { title, description });
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/admin/Courses/${id}`);
        return response.data;
    },
};
