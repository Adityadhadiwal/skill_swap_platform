import api from './api';

export const getMatches = () => api.get('/matches');
export const createMatch = (receiver_id) => api.post('/matches', { receiver_id });
export const updateMatch = (id, status) => api.put(`/matches/${id}`, { status });
