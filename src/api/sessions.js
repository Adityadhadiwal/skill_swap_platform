import api from './api';

export const getSessions = () => api.get('/sessions');
export const bookSession = (data) => api.post('/sessions', data);
export const updateSession = (id, status) => api.put(`/sessions/${id}`, { status });
