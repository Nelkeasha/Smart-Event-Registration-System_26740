import apiClient from '../lib/axios';

const API_URL = '/ai';

const aiService = {
    async chat(message, user) {
        const response = await apiClient.post(`${API_URL}/chat`, {
            message,
            userId: user?.id,
            userRole: user?.role,
            userEmail: user?.email
        });
        return response.data;
    }
};

export default aiService;

