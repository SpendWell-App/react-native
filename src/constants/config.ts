import { Platform } from 'react-native';

// Android emulators reach the host machine on 10.0.2.2; a physical device needs
// the LAN address, so override with EXPO_PUBLIC_API_URL in .env when testing there.
const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';

// Sail publishes the backend on APP_PORT, which defaults to 80.
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? `http://${DEV_HOST}/api`;
