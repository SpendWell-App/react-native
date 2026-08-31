import { useColorScheme } from 'react-native';

import {
  darkTheme,
  ledgerDarkTheme,
  ledgerLightTheme,
  lightTheme,
} from '../constants/colors';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useUiVariantStore } from '../stores/useUiVariantStore';
import type { Theme } from '../constants/colors';

// Two independent axes: the user picks light or dark, the feature flag picks
// the visual language. Folding the variant into ThemeMode would cost the
// Ledger UI its dark theme.
export function useTheme(): Theme {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const variant = useUiVariantStore((state) => state.variant);
  const systemScheme = useColorScheme();
  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  if (variant === 'ledger') {
    return isDark ? ledgerDarkTheme : ledgerLightTheme;
  }
  return isDark ? darkTheme : lightTheme;
}
