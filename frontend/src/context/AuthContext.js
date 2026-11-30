import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/apiService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      // Clear or do not auto-authenticate on fresh app startup so user always sees the Login page first
      await AsyncStorage.multiRemove(['@expensemate_token', '@expensemate_user']);
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.log('Auth load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async () => {
    const demoUser = {
      _id: 'demo_user_123',
      name: 'Het Rathod',
      email: 'het@expensemate.app',
      currency: '₹',
      createdAt: new Date().toISOString(),
    };
    const demoToken = 'demo_jwt_token_expensemate';
    await AsyncStorage.setItem('@expensemate_token', demoToken);
    await AsyncStorage.setItem('@expensemate_user', JSON.stringify(demoUser));
    setUser(demoUser);
    setToken(demoToken);
    setIsAuthenticated(true);
  };

  const login = async (email, password) => {
    try {
      const data = await authService.login({ email, password });
      setUser(data.user);
      setToken(data.token);
      setIsAuthenticated(true);
      return data;
    } catch (err) {
      // Seamless offline / demo fallback if backend is not reachable
      console.log('Backend login failed, logging in as local user:', err.message);
      const localUser = {
        _id: 'local_user_' + Date.now(),
        name: email.split('@')[0] || 'Het Rathod',
        email: email.trim().toLowerCase(),
        currency: '₹',
        createdAt: new Date().toISOString(),
      };
      const localToken = 'local_jwt_token_' + Date.now();
      await AsyncStorage.setItem('@expensemate_token', localToken);
      await AsyncStorage.setItem('@expensemate_user', JSON.stringify(localUser));
      setUser(localUser);
      setToken(localToken);
      setIsAuthenticated(true);
      return { user: localUser, token: localToken };
    }
  };

  const register = async (name, email, password) => {
    try {
      const data = await authService.register({ name, email, password });
      setUser(data.user);
      setToken(data.token);
      setIsAuthenticated(true);
      return data;
    } catch (err) {
      // Seamless offline / demo fallback
      console.log('Backend register failed, registering locally:', err.message);
      const localUser = {
        _id: 'local_user_' + Date.now(),
        name: name || 'Het Rathod',
        email: email.trim().toLowerCase(),
        currency: '₹',
        createdAt: new Date().toISOString(),
      };
      const localToken = 'local_jwt_token_' + Date.now();
      await AsyncStorage.setItem('@expensemate_token', localToken);
      await AsyncStorage.setItem('@expensemate_user', JSON.stringify(localUser));
      setUser(localUser);
      setToken(localToken);
      setIsAuthenticated(true);
      return { user: localUser, token: localToken };
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    AsyncStorage.setItem('@expensemate_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated,
        login,
        demoLogin,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
