import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Constants from 'expo-constants';

// ATENÇÃO: Resolução dinâmica do IP do servidor backend para fins acadêmicos.
// - Se estiver no Emulador iOS ou Web, usa localhost.
// - Se estiver no Expo Go (Dispositivo Físico) ou Emulador Android, descobre automaticamente o IP da sua máquina de desenvolvimento.
// Isso evita ter que configurar arquivos .env ou alterar o IP manualmente.
const getBaseURL = () => {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) {
    return 'http://localhost:3000';
  }
  const ip = hostUri.split(':').shift();
  return `http://${ip}:3000`;
};

export const api = axios.create({
  baseURL: getBaseURL(), 
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@app_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
