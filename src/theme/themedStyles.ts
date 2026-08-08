import { StyleSheet } from 'react-native';

import type { Theme } from '../constants/colors';

// Wraps a style factory so each theme's StyleSheet is created once and reused.
export function makeThemedStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (theme: Theme) => T,
): (theme: Theme) => T {
  const cache = new Map<Theme, T>();
  return (theme) => {
    const cached = cache.get(theme);
    if (cached) {
      return cached;
    }
    const styles = StyleSheet.create(factory(theme));
    cache.set(theme, styles);
    return styles;
  };
}
