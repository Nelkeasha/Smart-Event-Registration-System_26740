import apiClient from '../lib/axios';

const API_URL = '/organizers';

const getAllOrganizers = async () => {
    const response = await apiClient.get(API_URL);
    return response.data;
};

const getOrganizerById = async (id) => {
    const response = await apiClient.get(`${API_URL}/${id}`);
    return response.data;
};

const createOrganizer = async (organizerData) => {
    const response = await apiClient.post(API_URL, organizerData);
    return response.data;
};

const selfRegisterOrganizer = async (organizerData) => {
    const response = await apiClient.post(`${API_URL}/self-register`, organizerData);
    return response.data;
};

const getOrganizerSummary = async (organizerId) => {
    const response = await apiClient.get(`${API_URL}/${organizerId}/dashboard/summary`);
    return response.data;
};

const getOrganizerEventsDashboard = async (organizerId) => {
    const response = await apiClient.get(`${API_URL}/${organizerId}/dashboard/events`);
    return response.data;
};

const updateOrganizer = async (id, data) => {
    const response = await apiClient.put(`${API_URL}/${id}`, data);
    return response.data;
};

export default {
    getAllOrganizers,
    getOrganizerById,
    createOrganizer,
    selfRegisterOrganizer,
    getOrganizerSummary,
    getOrganizerEventsDashboard,
    updateOrganizer
};

