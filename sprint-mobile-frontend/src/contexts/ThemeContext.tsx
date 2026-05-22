import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Theme, ThemeType } from '../types/theme';

const THEME_STORAGE_KEY = '@app_theme';

export const lightColors = {
  background: '#F5F5F5',
  surface: '#FFFFFF',
  primary: '#003478', 
  secondary: '#FF9900', 
  text: '#111111',
  textSecondary: '#666666',
  border: '#E0E0E0',
  error: '#D32F2F',
  success: '#388E3C',
};

export const darkColors = {
  background: '#121212',
  surface: '#1E1E1E',
  primary: '#003478', 
  secondary: '#FF9900', 
  text: '#FFFFFF',
  textSecondary: '#AAAAAA',
  border: '#333333',
  error: '#EF5350',
  success: '#66BB6A',
};

interface ThemeContextData {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (type: ThemeType) => void;
}

export const ThemeContext = createContext<ThemeContextData | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [themeType, setThemeType] = useState<ThemeType>('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (storedTheme === 'dark' || storedTheme === 'light') {
          setThemeType(storedTheme);
        }
      } catch (error) {
        console.error('Error loading theme:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadTheme();
  }, []);

  const setTheme = async (type: ThemeType) => {
    setThemeType(type);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, type);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const toggleTheme = () => {
    const newTheme = themeType === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  const theme: Theme = {
    type: themeType,
    colors: themeType === 'light' ? lightColors : darkColors,
  };

  if (isLoading) return null; 

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
