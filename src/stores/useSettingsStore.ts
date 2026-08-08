import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { StorageKeys } from '../constants/storageKeys';
import type { ThemeMode } from '../types';

// Local UI preferences only — not part of the API seam, so AsyncStorage is
// used directly instead of going through a service.
type SettingsState = {
  themeMode: ThemeMode;
  hydrate: () => Promise<void>;
  setThemeMode: (themeMode: ThemeMode) => void;
};

export const useSettingsStore = create<SettingsState>((set) => ({
  themeMode: 'system',

  async hydrate() {
    const stored = await AsyncStorage.getItem(StorageKeys.themeMode);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      set({ themeMode: stored });
    }
  },

  setThemeMode(themeMode) {
    set({ themeMode });
    AsyncStorage.setItem(StorageKeys.themeMode, themeMode);
  },
}));
