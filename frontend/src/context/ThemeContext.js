import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const THEME_MODES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

export const LIGHT_COLORS = {
  primary: '#1A237E',       // Navy blue
  primaryLight: '#3949AB',  // Light navy
  primaryDark: '#0D1550',   // Dark navy
  secondary: '#1565C0',     // Blue
  secondaryLight: '#42A5F5',// Light blue
  accent: '#00BCD4',        // Cyan accent

  income: '#2E7D32',        // Green
  incomeLight: '#4CAF50',
  incomeBackground: '#E8F5E9',

  expense: '#C62828',       // Red
  expenseLight: '#EF5350',
  expenseBackground: '#FFEBEE',

  white: '#FFFFFF',
  background: '#F5F7FA',
  card: '#FFFFFF',
  surface: '#F0F4FF',
  border: '#E0E7FF',

  text: '#1A1A2E',
  textSecondary: '#546E7A',
  textLight: '#90A4AE',
  textMuted: '#B0BEC5',

  success: '#2E7D32',
  warning: '#F57F17',
  error: '#C62828',
  info: '#1565C0',

  grey100: '#F5F5F5',
  grey200: '#EEEEEE',
  grey300: '#E0E0E0',
  grey400: '#BDBDBD',
  grey500: '#9E9E9E',

  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.5)',
  isDark: false,
};

export const DARK_COLORS = {
  primary: '#3949AB',
  primaryLight: '#5C6BC0',
  primaryDark: '#1A237E',
  secondary: '#1E88E5',
  secondaryLight: '#64B5F6',
  accent: '#26C6DA',

  income: '#43A047',
  incomeLight: '#66BB6A',
  incomeBackground: '#1B5E20',

  expense: '#E53935',
  expenseLight: '#EF5350',
  expenseBackground: '#B71C1C',

  white: '#1E1E2E',
  background: '#12121E',
  card: '#1E1E2E',
  surface: '#28283E',
  border: '#2E2E48',

  text: '#F5F7FA',
  textSecondary: '#B0BEC5',
  textLight: '#78909C',
  textMuted: '#546E7A',

  success: '#43A047',
  warning: '#FFB300',
  error: '#E53935',
  info: '#29B6F6',

  grey100: '#1E1E2E',
  grey200: '#2A2A3E',
  grey300: '#3A3A52',
  grey400: '#546E7A',
  grey500: '#78909C',

  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.7)',
  isDark: true,
};

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState(THEME_MODES.SYSTEM);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const saved = await AsyncStorage.getItem('@expensemate_theme');
      if (saved) {
        setThemeMode(saved);
      }
    } catch (e) {
      console.log('Error loading theme:', e);
    }
  };

  const changeTheme = async (mode) => {
    try {
      setThemeMode(mode);
      await AsyncStorage.setItem('@expensemate_theme', mode);
    } catch (e) {
      console.log('Error saving theme:', e);
    }
  };

  const activeTheme =
    themeMode === THEME_MODES.SYSTEM
      ? systemScheme === 'dark'
        ? DARK_COLORS
        : LIGHT_COLORS
      : themeMode === THEME_MODES.DARK
      ? DARK_COLORS
      : LIGHT_COLORS;

  return (
    <ThemeContext.Provider value={{ colors: activeTheme, themeMode, changeTheme, isDark: activeTheme.isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    return { colors: LIGHT_COLORS, themeMode: THEME_MODES.LIGHT, changeTheme: () => {}, isDark: false };
  }
  return context;
};

export default ThemeContext;
