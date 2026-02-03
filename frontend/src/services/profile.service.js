import api from '../shared/services/api-client';

export const profileService = {
    get: async () => {
        const response = await api.get('/student/Profile');
        return response.data;
    },
    update: async (profileData) => {
        const response = await api.put('/student/Profile', profileData);
        return response.data;
    },
    changePassword: async (passwordData) => {
        const response = await api.post('/student/Profile/change-password', passwordData);
        return response.data;
    },
    uploadPicture: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        // Axios sets Content-Type to multipart/form-data automatically
        const response = await api.post('/student/Profile/picture', formData);
        return response.data;
    },
    deletePicture: async () => {
        const response = await api.delete('/student/Profile/picture');
        return response.data;
    },
};
