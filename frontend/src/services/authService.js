import apiClient from '../lib/axios';

const API_URL = '/auth';

const register = async (registerData) => {
    const response = await apiClient.post(`${API_URL}/register`, registerData);
    return response.data;
};

const login = async (email, password) => {
    const response = await apiClient.post(`${API_URL}/login`, { email, password });
    return response.data;
};

const verifyEmail = async (token) => {
    const response = await apiClient.get(`${API_URL}/verify-email`, {
        params: { token }
    });
    return response.data;
};

const getCurrentUser = async () => {
    const response = await apiClient.get(`${API_URL}/me`);
    return response.data;
};

const initiate2FA = async (email) => {
    const response = await apiClient.post(`${API_URL}/2fa/init`, null, {
        params: { email }
    });
    return response.data;
};

const verify2FA = async (email, code) => {
    const response = await apiClient.post(`${API_URL}/2fa/verify`, null, {
        params: { email, code }
    });
    return response.data;
};

const verify2FALogin = async (email, code) => {
    const response = await apiClient.post(`${API_URL}/2fa/login`, null, {
        params: { email, code }
    });
    return response.data;
};

const forgotPassword = async (email) => {
    const response = await apiClient.post(`${API_URL}/forgot-password`, null, {
        params: { email }
    });
    return response.data;
};

const resetPassword = async (token, newPassword) => {
    const response = await apiClient.post(`${API_URL}/reset-password`, null, {
        params: { token, newPassword }
    });
    return response.data;
};

// Note: Email OTP endpoints are not implemented in the backend yet
// These methods are kept for future implementation
const sendEmailOTP = async (email) => {
    // TODO: Implement when backend endpoint is available
    throw new Error('Email OTP not yet implemented');
};

const verifyEmailOTP = async (email, code) => {
    // TODO: Implement when backend endpoint is available
    throw new Error('Email OTP not yet implemented');
};

export default {
    register,
    login,
    verifyEmail,
    getCurrentUser,
    initiate2FA,
    verify2FA,
    verify2FALogin,
    forgotPassword,
    resetPassword,
    sendEmailOTP,
    verifyEmailOTP
};

