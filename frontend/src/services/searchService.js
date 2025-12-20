import apiClient from '../lib/axios';

// Note: apiClient already has baseURL='/api', so we don't need to include it again
const API_URL = '/search';

const globalSearch = async (query) => {
    // Validate and sanitize query
    if (!query || query.trim().length < 2) {
        return [];
    }
    
    try {
        const response = await apiClient.get(`${API_URL}/global`, {
            params: { query: query.trim() }
        });
        return response.data || [];
    } catch (error) {
        // If it's a server error, return empty array instead of throwing
        if (error.response?.status >= 500) {
            console.error('Search server error:', error);
            return [];
        }
        throw error;
    }
};

export default {
    globalSearch
};

