import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    if (response.data.token) {
      await AsyncStorage.setItem('@expensemate_token', response.data.token);
      await AsyncStorage.setItem('@expensemate_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  login: async (data) => {
    const response = await api.post('/auth/login', data);
    if (response.data.token) {
      await AsyncStorage.setItem('@expensemate_token', response.data.token);
      await AsyncStorage.setItem('@expensemate_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: async () => {
    await AsyncStorage.multiRemove(['@expensemate_token', '@expensemate_user']);
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  getStoredUser: async () => {
    const user = await AsyncStorage.getItem('@expensemate_user');
    return user ? JSON.parse(user) : null;
  },

  getStoredToken: async () => {
    return await AsyncStorage.getItem('@expensemate_token');
  },
};

export const transactionService = {
  create: async (data) => {
    const response = await api.post('/transactions', data);
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get('/transactions', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/transactions/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
  },
};

export const budgetService = {
  create: async (data) => {
    const response = await api.post('/budgets', data);
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get('/budgets', { params });
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/budgets/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/budgets/${id}`);
    return response.data;
  },
};

export const dashboardService = {
  getSummary: async () => {
    const response = await api.get('/dashboard/summary');
    return response.data;
  },

  getAnalytics: async (year) => {
    const response = await api.get('/dashboard/analytics', { params: { year } });
    return response.data;
  },
};
