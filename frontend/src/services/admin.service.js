import api from '../shared/services/api-client';

export const adminService = {
    getStudents: async (page = 1, pageSize = 10, keyword = '') => {
        const params = {
            pageNumber: page,
            pageSize,
            keyword
        };
        const response = await api.get('/admin/Student', { params });
        return response.data;
    },
    createStudent: async (studentData) => {
        const response = await api.post('/admin/Student', studentData);
        return response.data;
    },
    deleteStudent: async (id) => {
        const response = await api.delete(`/admin/Student/${id}`);
        return response.data;
    },
    getUsers: async () => {
        const response = await api.get('/auth/users');
        return response.data;
    },
    createAdmin: async (adminData) => {
        const response = await api.post('/auth/create-admin', adminData);
        return response.data;
    },
    getUserActivity: async (userId) => {
        const response = await api.get(`/admin/documents/user/${userId}`);
        return response.data;
    }
};
