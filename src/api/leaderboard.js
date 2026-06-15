import api from './api';

export const getLeaderboard = (period = 'all') =>
    api.get('/leaderboard', { params: { period } });
