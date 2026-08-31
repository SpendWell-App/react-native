import type { TextStyle } from 'react-native';

import type { FontRole, Theme } from '../constants/colors';

// What the platform face needs to reach the weight each role stands for.
const SYSTEM_WEIGHTS: Record<FontRole, TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  display: '700',
};

// Setting fontWeight alongside a loaded family makes Android synthesise a
// second, heavier face on top of one that already carries its weight, so the
// two are deliberately exclusive.
export function font(theme: Theme, role: FontRole = 'regular'): TextStyle {
  const family = theme.fonts[role];
  return family ? { fontFamily: family } : { fontWeight: SYSTEM_WEIGHTS[role] };
}
