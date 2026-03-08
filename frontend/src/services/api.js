import axios from 'axios';

console.log("Current VITE_API_URL:", import.meta.env.VITE_API_URL);

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8001/api`,
});


api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const marketplace = {
    getPhotos: (params) => api.get('/marketplace/photos/', { params }),
    getPhoto: (id) => api.get(`/marketplace/photos/${id}/`),
    purchaseLicense: (data) => api.post('/marketplace/licenses/', data),
    getStats: () => api.get('/marketplace/admin-stats/'),
    getMyPhotos: () => api.get('/marketplace/admin-assets/'),
    getLicenses: () => api.get('/marketplace/licenses/'),
    uploadPhoto: (data) => api.post('/marketplace/photos/', data, {

        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
    updatePhoto: (id, data) => api.patch(`/marketplace/photos/${id}/`, data, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
    deletePhoto: (id) => api.delete(`/marketplace/photos/${id}/`),
    checkout: (data) => api.post('/marketplace/checkout/', data),
    verifyPayment: (data) => api.post('/marketplace/verify-payment/', data),
    getDownloadToken: (id) => api.get(`/marketplace/photos/${id}/get_download_token/`),
    downloadPhoto: (id, token) => api.get(`/marketplace/photos/${id}/download/`, {
        params: { token },
        responseType: 'blob'
    }),
    getCreatorPortfolio: (username) => api.get(`/marketplace/portfolio/${username}/`),
    submitReview: (data) => api.post('/marketplace/reviews/', data),
    getAdminReviews: () => api.get('/marketplace/reviews/admin_list/'),
    deleteReview: (id) => api.delete(`/marketplace/reviews/${id}/`),
    getTodaySales: () => api.get('/marketplace/today-sales/'),
    getExchangeRates: () => api.get('/marketplace/exchange-rates/'),

    // Cart API (server-side with user isolation)
    getCart: () => api.get('/marketplace/cart/'),
    addToCart: (data) => api.post('/marketplace/cart/', data),
    removeFromCart: (id) => api.delete(`/marketplace/cart/${id}/`),
    clearCart: () => api.delete('/marketplace/cart/clear/'),
};




export const security = {
    getOverview: () => api.get('/security/overview/'),
    getLogs: () => api.get('/security/logs/'),
    getDevices: () => api.get('/security/devices/'),
    downloadAuditReport: () => api.get('/security/report/audit/', { responseType: 'blob' }),
    getUserActivity: () => api.get('/security/users/activity/'),
};



export const users = {
    upgradeToCreator: () => api.post('/users/upgrade-to-creator/'),
    toggleMfa: (enabled) => api.post('/users/toggle-mfa/', { enabled }),
    mfaVerify: (email, otp) => api.post('/users/mfa-verify/', { email, otp }),
    updateProfile: (data) => api.patch('/users/me/', data),
};



export default api;
