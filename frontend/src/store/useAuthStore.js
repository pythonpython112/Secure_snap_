import { create } from 'zustand';
import api from '../services/api';

const useAuthStore = create((set) => ({
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null,

    login: async (email, password) => {
        set({ loading: true, error: null });
        try {
            const response = await api.post('/users/login/', { email, password });
            if (response.data.mfa_required) {
                set({ loading: false });
                return { mfa_required: true, email: response.data.email };
            }
            const { access, user } = response.data;
            localStorage.setItem('token', access);
            set({ user, token: access, isAuthenticated: true, loading: false });
            return { success: true };
        } catch (error) {
            set({ error: error.response?.data?.detail || 'Login failed', loading: false });
            return { success: false };
        }
    },


    signup: async (email, username, password, role = 'buyer') => {
        set({ loading: true, error: null });
        try {
            await api.post('/users/signup/', { email, username, password, role });
            set({ loading: false });
            return true;
        } catch (error) {
            console.error("Signup error:", error.response?.data);
            set({
                error: error.response?.data || { detail: 'Network error or backend unavailable' },
                loading: false
            });
            return false;
        }
    },


    verifyOtp: async (email, otp) => {
        set({ loading: true, error: null });
        try {
            const response = await api.post('/users/verify-otp/', { email, otp });
            const { access, user } = response.data;
            localStorage.setItem('token', access);
            set({ user, token: access, isAuthenticated: true, loading: false });
            return true;
        } catch (error) {
            set({ error: error.response?.data?.error || 'Verification failed', loading: false });
            return false;
        }
    },

    verifyMfa: async (email, otp) => {
        set({ loading: true, error: null });
        try {
            const response = await api.post('/users/mfa-verify/', { email, otp });
            const { access, user } = response.data;
            localStorage.setItem('token', access);
            set({ user, token: access, isAuthenticated: true, loading: false });
            return true;
        } catch (error) {
            set({ error: error.response?.data?.error || 'MFA Handshake Failed', loading: false });
            return false;
        }
    },


    logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false });
    },

    fetchMe: async () => {
        if (!localStorage.getItem('token')) return;
        try {
            const response = await api.get('/users/me/');
            set({ user: response.data, isAuthenticated: true });
        } catch (error) {
            localStorage.removeItem('token');
            set({ user: null, token: null, isAuthenticated: false });
        }
    },

    upgradeToCreator: async () => {
        try {
            const response = await api.post('/users/upgrade-to-creator/');
            set({ user: response.data.user });
            return true;
        } catch (error) {
            console.error("Upgrade failed:", error);
            return false;
        }
    },

    toggleMfa: async (enabled) => {
        try {
            const response = await api.post('/users/toggle-mfa/', { enabled });
            set({ user: { ...useAuthStore.getState().user, is_mfa_enabled: response.data.is_mfa_enabled } });
            return true;
        } catch (error) {
            console.error("MFA Toggle failed:", error);
            return false;
        }
    }
}));



export default useAuthStore;
