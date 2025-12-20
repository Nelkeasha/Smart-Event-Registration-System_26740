import apiClient from '../lib/axios';

const API_URL = '/events/favorites';

const addFavorite = async (eventId) => {
    const response = await apiClient.post(`${API_URL}/${eventId}`);
    return response.data;
};

const removeFavorite = async (eventId) => {
    const response = await apiClient.delete(`${API_URL}/${eventId}`);
    return response.data;
};

const getFavoriteStatus = async (eventId) => {
    const response = await apiClient.get(`${API_URL}/${eventId}/status`);
    return response.data;
};

const getMyFavorites = async () => {
    const response = await apiClient.get(API_URL);
    return response.data;
};

const getFavoriteCount = async (eventId) => {
    const response = await apiClient.get(`${API_URL}/${eventId}/count`);
    return response.data;
};

export default {
    addFavorite,
    removeFavorite,
    getFavoriteStatus,
    getMyFavorites,
    getFavoriteCount
};


