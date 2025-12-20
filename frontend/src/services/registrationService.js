import apiClient from '../lib/axios';

const API_URL = '/registrations';

const createRegistration = async (registrationData) => {
    const response = await apiClient.post(API_URL, registrationData);
    return response.data;
};

const getAllRegistrations = async () => {
    const response = await apiClient.get(API_URL);
    return response.data;
};

const getRegistrationById = async (id) => {
    const response = await apiClient.get(`${API_URL}/${id}`);
    return response.data;
};

const getRegistrationsByAttendee = async (attendeeId) => {
    const response = await apiClient.get(`${API_URL}/attendee/${attendeeId}`);
    return response.data;
};

const getRegistrationsByAttendeePaged = async (attendeeId, page = 0, size = 9) => {
    const response = await apiClient.get(`${API_URL}/attendee/${attendeeId}/paged`, {
        params: { page, size }
    });
    return response.data;
};

const issueQr = async (registrationId) => {
    const response = await apiClient.post(`${API_URL}/${registrationId}/qr/issue`);
    return response.data;
};

const revokeQr = async (registrationId) => {
    const response = await apiClient.post(`${API_URL}/${registrationId}/qr/revoke`);
    return response.data;
};

const getQrImage = async (registrationId, size = 256) => {
    const response = await apiClient.get(`${API_URL}/${registrationId}/qr.png`, {
        params: { size },
        responseType: 'blob'
    });
    return URL.createObjectURL(response.data);
};

const validateByHash = async (hash) => {
    const response = await apiClient.get(`${API_URL}/validate/hash/${hash}`);
    return response.data;
};

const validateQrHash = async (hash) => {
    const response = await apiClient.get(`${API_URL}/validate/hash/${hash}`);
    return response.data;
};

const validateQrPayload = async (payload) => {
    // URL encode the payload since it may contain special characters
    const encodedPayload = encodeURIComponent(payload);
    const response = await apiClient.get(`${API_URL}/validate/payload/${encodedPayload}`);
    return response.data;
};

const checkIn = async (registrationId, method, scannerId, scannerLocation, checkedInByPersonId = null) => {
    const response = await apiClient.post(`${API_URL}/${registrationId}/check-in`, {
        method,
        scannerId,
        scannerLocation,
        checkedInByPersonId
    });
    return response.data;
};

const countAllRegistrations = async () => {
    const response = await apiClient.get(`${API_URL}/count`);
    return response.data;
};

const checkRegistration = async (eventId, attendeeId) => {
    const response = await apiClient.get(`${API_URL}/check/${eventId}/${attendeeId}`);
    return response.data;
};

export default {
    createRegistration,
    getAllRegistrations,
    getRegistrationById,
    getRegistrationsByAttendee,
    getRegistrationsByAttendeePaged,
    issueQr,
    revokeQr,
    getQrImage,
    validateByHash,
    validateQrHash,
    validateQrPayload,
    checkIn,
    countAllRegistrations,
    checkRegistration
};

