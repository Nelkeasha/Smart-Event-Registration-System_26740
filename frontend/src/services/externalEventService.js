import apiClient from '../lib/axios';

const getExternalEvents = async (keyword = '', city = '', size = 12) => {
    const response = await apiClient.get('/external-events', {
        params: { keyword, city, size }
    });
    return response.data;
};

export default { getExternalEvents };
