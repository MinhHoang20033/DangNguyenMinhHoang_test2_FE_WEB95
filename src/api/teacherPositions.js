import api from './axios';

export const fetchTeacherPositions = () => api.get('/teacher-positions');
export const createTeacherPosition = (data) => api.post('/teacher-positions', data);
