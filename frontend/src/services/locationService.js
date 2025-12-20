import apiClient from '../lib/axios';

const API_URL = '/locations';

const getAllLocations = async () => {
    const response = await apiClient.get(API_URL);
    return response.data;
};

const getLocationById = async (id) => {
    const response = await apiClient.get(`${API_URL}/${id}`);
    return response.data;
};

const getLocationsByType = async (locationType) => {
    const response = await apiClient.get(`${API_URL}/type/${locationType}`);
    return response.data;
};

const getLocationsByParent = async (parentId) => {
    const response = await apiClient.get(`${API_URL}/parent/${parentId}`);
    return response.data;
};

const getProvinces = async () => {
    return getLocationsByType('PROVINCE');
};

const getDistricts = async (provinceId) => {
    if (provinceId) {
        return getLocationsByParent(provinceId);
    }
    return getLocationsByType('DISTRICT');
};

const getSectors = async (districtId) => {
    if (districtId) {
        return getLocationsByParent(districtId);
    }
    return getLocationsByType('SECTOR');
};

const getCells = async (sectorId) => {
    if (sectorId) {
        return getLocationsByParent(sectorId);
    }
    return getLocationsByType('CELL');
};

const getVillages = async (cellId) => {
    if (cellId) {
        return getLocationsByParent(cellId);
    }
    return getLocationsByType('VILLAGE');
};

export default {
    getAllLocations,
    getLocationById,
    getLocationsByType,
    getLocationsByParent,
    getProvinces,
    getDistricts,
    getSectors,
    getCells,
    getVillages
};

