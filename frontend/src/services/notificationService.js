import apiClient from '../lib/axios';

const API_URL = '/notifications';

const createInAppNotification = async (personId, title, message) => {
    const response = await apiClient.post(`${API_URL}/in-app/${personId}`, null, {
        params: { title, message }
    });
    return response.data;
};

const getNotificationsForUser = async (personId) => {
    const response = await apiClient.get(`${API_URL}/user/${personId}`);
    return response.data;
};

const markAsRead = async (notificationId) => {
    const response = await apiClient.post(`${API_URL}/${notificationId}/read`);
    return response.data;
};

export default {
    createInAppNotification,
    getNotificationsForUser,
    markAsRead
};

