import apiClient from '../lib/axios';

const API_URL = '/events';

const getAllEvents = async () => {
    const response = await apiClient.get(API_URL);
    return response.data;
};

const getEventsPaged = async (page = 0, size = 10, sort = 'startDateTime,asc') => {
    const response = await apiClient.get(`${API_URL}/paged`, {
        params: { page, size, sort }
    });
    return response.data;
};

const getEventById = async (id) => {
    const response = await apiClient.get(`${API_URL}/${id}`);
    return response.data;
};

const createEvent = async (eventData) => {
    const response = await apiClient.post(API_URL, eventData);
    return response.data;
};

const updateEvent = async (id, eventData) => {
    const response = await apiClient.put(`${API_URL}/${id}`, eventData);
    return response.data;
};

const deleteEvent = async (id) => {
    const response = await apiClient.delete(`${API_URL}/${id}`);
    return response.data;
};

const getMyEvents = async (organizerId) => {
    if (!organizerId) return [];
    const response = await apiClient.get(`${API_URL}/search/organizer/${organizerId}`);
    return response.data;
};

const searchEvents = {
    byTitle: async (title) => {
        const response = await apiClient.get(`${API_URL}/search/title/${title}`);
        return response.data;
    },
    byLocation: async (location) => {
        const response = await apiClient.get(`${API_URL}/search/location/${location}`);
        return response.data;
    },
    byStatus: async (status) => {
        const response = await apiClient.get(`${API_URL}/search/status/${status}`);
        return response.data;
    },
    byKeyword: async (keyword) => {
        const response = await apiClient.get(`${API_URL}/search/keyword/${keyword}`);
        return response.data;
    },
    available: async () => {
        const response = await apiClient.get(`${API_URL}/search/available`);
        return response.data;
    },
    byProvince: async (provinceName) => {
        const response = await apiClient.get(`${API_URL}/location/province/name/${provinceName}`);
        return response.data;
    },
    byDateRange: async (startDate, endDate) => {
        const response = await apiClient.get(`${API_URL}/location/date-range`, {
            params: { startDate, endDate }
        });
        return response.data;
    }
};

const countEvents = {
    all: async () => {
        const response = await apiClient.get(`${API_URL}/count`);
        return response.data;
    },
    byOrganizer: async (organizerId) => {
        const response = await apiClient.get(`${API_URL}/count/organizer/${organizerId}`);
        return response.data;
    },
    byStatus: async (status) => {
        const response = await apiClient.get(`${API_URL}/count/status/${status}`);
        return response.data;
    },
    byProvince: async (provinceName) => {
        const response = await apiClient.get(`${API_URL}/count/province/name/${provinceName}`);
        return response.data;
    }
};

export default {
    getAllEvents,
    getEventsPaged,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    getMyEvents,
    searchEvents,
    countEvents
};
