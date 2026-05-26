import api from './axios';

export const fetchTeachers = (params) => api.get('/teachers', { params });
export const createTeacher = (formData) =>
  api.post('/teachers', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
