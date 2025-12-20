import apiClient from '../lib/axios';

const API_URL = '/persons';

const getAllPersons = async () => {
    const response = await apiClient.get(API_URL);
    return response.data;
};

const getPersonsPaged = async (page = 0, size = 10, sort = 'firstName,asc') => {
    const response = await apiClient.get(`${API_URL}/paged`, {
        params: { page, size, sort }
    });
    return response.data;
};

const getPersonById = async (id) => {
    const response = await apiClient.get(`${API_URL}/${id}`);
    return response.data;
};

const getPersonByEmail = async (email) => {
    const response = await apiClient.get(`${API_URL}/email/${email}`);
    return response.data;
};

const updatePerson = async (id, personData) => {
    const response = await apiClient.put(`${API_URL}/${id}`, personData);
    return response.data;
};

const deletePerson = async (id) => {
    const response = await apiClient.delete(`${API_URL}/${id}`);
    return response.data;
};

const searchPersons = {
    byFirstName: async (firstName) => {
        const response = await apiClient.get(`${API_URL}/search/firstname/${firstName}`);
        return response.data;
    },
    byLastName: async (lastName) => {
        const response = await apiClient.get(`${API_URL}/search/lastname/${lastName}`);
        return response.data;
    },
    byGender: async (gender) => {
        const response = await apiClient.get(`${API_URL}/search/gender/${gender}`);
        return response.data;
    },
    byPhone: async (phoneNumber) => {
        const response = await apiClient.get(`${API_URL}/search/phone/${phoneNumber}`);
        return response.data;
    },
    byProvince: async (provinceName) => {
        const response = await apiClient.get(`${API_URL}/location/province/name/${provinceName}`);
        return response.data;
    },
    byDistrict: async (districtName) => {
        const response = await apiClient.get(`${API_URL}/location/district/name/${districtName}`);
        return response.data;
    },
    bySector: async (sectorName) => {
        const response = await apiClient.get(`${API_URL}/location/sector/name/${sectorName}`);
        return response.data;
    },
    byCell: async (cellName) => {
        const response = await apiClient.get(`${API_URL}/location/cell/name/${cellName}`);
        return response.data;
    },
    byProvinceAndGender: async (provinceName, gender) => {
        const response = await apiClient.get(`${API_URL}/location/province/name/${provinceName}/gender/${gender}`);
        return response.data;
    }
};

const countPersons = {
    all: async () => {
        const response = await apiClient.get(`${API_URL}/count`);
        return response.data;
    },
    byProvince: async (provinceName) => {
        const response = await apiClient.get(`${API_URL}/count/province/name/${provinceName}`);
        return response.data;
    }
};

const checkExists = {
    byEmail: async (email) => {
        const response = await apiClient.get(`${API_URL}/exists/email/${email}`);
        return response.data;
    },
    byPhone: async (phoneNumber) => {
        const response = await apiClient.get(`${API_URL}/exists/phone/${phoneNumber}`);
        return response.data;
    }
};

export default {
    getAllPersons,
    getPersonsPaged,
    getPersonById,
    getPersonByEmail,
    updatePerson,
    deletePerson,
    searchPersons,
    countPersons,
    checkExists
};

