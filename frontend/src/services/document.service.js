import api from '../shared/services/api-client';

export const documentService = {
    // Get all documents (legacy)
    getAll: async () => {
        const response = await api.get('/student/Document');
        return response.data;
    },
    // Get only current user's documents ("My Notes")
    getMy: async () => {
        const response = await api.get('/student/Document/my');
        return response.data;
    },
    // Browse all documents with optional filters
    browse: async (schoolId, courseId, year, semester, noteType, keyword, page = 1, pageSize = 10) => {
        const params = {
            schoolId,
            courseId,
            year,
            semester,
            noteType,
            keyword,
            pageNumber: page,
            pageSize
        };
        const response = await api.get('/student/Document/browse', { params });
        return response.data;
    },
    // Upload with categorization
    upload: async (title, file, schoolId, courseId, academicYear, semester, noteType) => {
        const formData = new FormData();
        formData.append('Title', title);
        formData.append('File', file);
        if (schoolId) formData.append('SchoolId', schoolId);
        if (courseId) formData.append('CourseId', courseId);
        if (academicYear) formData.append('AcademicYear', academicYear);
        if (semester) formData.append('Semester', semester);
        if (noteType) formData.append('NoteType', noteType);

        const response = await api.post('/student/Document/upload', formData);
        return response.data;
    },
    download: async (id) => {
        const response = await api.get(`/student/Document/download/${id}`, {
            responseType: 'blob',
        });
        return response.data;
    },
    // Student delete their own doc?
    delete: async (id) => {
        const response = await api.delete(`/student/Document/${id}`);
        return response.data;
    },

    // Admin specific endpoints
    getAllAdmin: async (page = 1, pageSize = 10, keyword = '', schoolId = null, courseId = null, year = null, semester = null, noteType = null) => {
        const params = {
            pageNumber: page,
            pageSize,
            keyword,
            schoolId,
            courseId,
            year,
            semester,
            noteType
        };
        const response = await api.get('/admin/Documents', { params });
        return response.data;
    },
    deleteAdmin: async (id) => {
        const response = await api.delete(`/admin/Documents/${id}`);
        return response.data;
    }
};
