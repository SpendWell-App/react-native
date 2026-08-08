import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme } from '../constants/colors';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { Theme } from '../constants/colors';

export function useTheme(): Theme {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const systemScheme = useColorScheme();
  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  return isDark ? darkTheme : lightTheme;
}
