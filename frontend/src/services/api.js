import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Default to local machine LAN IP for seamless local testing from Expo Go
// Replace with your Render URL when deployed: https://expensemate-api.onrender.com/api
const BASE_URL = 'http://192.168.1.67:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor - attach token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@expensemate_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('Token retrieval error:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Token expired - clear storage
      await AsyncStorage.multiRemove(['@expensemate_token', '@expensemate_user']);
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject({ message, status: error.response?.status });
  }
);

export default api;
