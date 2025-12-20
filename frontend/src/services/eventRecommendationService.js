import apiClient from '../lib/axios';

const API_URL = '/events/recommendations';

const getTrendingEvents = async () => {
    try {
        const response = await apiClient.get(`${API_URL}/trending`);
        return response.data || [];
    } catch (error) {
        console.error('Error fetching trending events:', error);
        return [];
    }
};

const getThisWeekEvents = async () => {
    try {
        const response = await apiClient.get(`${API_URL}/this-week`);
        return response.data || [];
    } catch (error) {
        console.error('Error fetching this week events:', error);
        return [];
    }
};

const getPersonalizedRecommendations = async () => {
    try {
        const response = await apiClient.get(`${API_URL}/personalized`);
        return response.data || [];
    } catch (error) {
        console.error('Error fetching personalized recommendations:', error);
        return [];
    }
};

const getNearbyEvents = async (location) => {
    try {
        const response = await apiClient.get(`${API_URL}/nearby`, {
            params: { location }
        });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching nearby events:', error);
        return [];
    }
};

export default {
    getTrendingEvents,
    getThisWeekEvents,
    getPersonalizedRecommendations,
    getNearbyEvents
};
