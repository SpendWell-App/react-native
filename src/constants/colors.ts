// A loaded font family already encodes its weight, so a themed text style
// sets a family or a numeric weight, never both. Null means the platform's
// own face, which is what the classic UI has always used.
export type FontRole = 'regular' | 'medium' | 'semibold' | 'bold' | 'display';

export type ThemeFonts = Record<FontRole, string | null>;

export type ThemeRadii = {
  card: number;
  control: number;
  field: number;
  pill: number;
};

const SYSTEM_FONTS: ThemeFonts = {
  regular: null,
  medium: null,
  semibold: null,
  bold: null,
  display: null,
};

const LEDGER_FONTS: ThemeFonts = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  display: 'DMSans_700Bold',
};

const CLASSIC_RADII: ThemeRadii = {
  card: 12,
  control: 8,
  field: 8,
  pill: 16,
};

const LEDGER_RADII: ThemeRadii = {
  card: 22,
  control: 14,
  field: 14,
  pill: 999,
};

export type Theme = {
  fonts: ThemeFonts;
  radii: ThemeRadii;
  // Lets callers branch on the scheme without comparing theme identities,
  // which stops working the moment there is more than one dark theme.
  isDark: boolean;
  primary: string;
  primarySoft: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  income: string;
  expense: string;
  transfer: string;
  danger: string;
  ripple: string;
  onPrimary: string;
};

export const lightTheme: Theme = {
  fonts: SYSTEM_FONTS,
  radii: CLASSIC_RADII,
  isDark: false,
  primary: '#2E86AB',
  primarySoft: '#E4EFF5',
  accent: '#F18F01',
  background: '#F4F6F8',
  surface: '#FFFFFF',
  text: '#1C2833',
  textMuted: '#6B7A8A',
  border: '#DCE3E9',
  income: '#2E9E5B',
  expense: '#C0392B',
  transfer: '#6C5CE7',
  danger: '#C0392B',
  ripple: '#CCD6DD',
  onPrimary: '#FFFFFF',
};

export const darkTheme: Theme = {
  fonts: SYSTEM_FONTS,
  radii: CLASSIC_RADII,
  isDark: true,
  primary: '#4DA3CB',
  primarySoft: '#1E2E38',
  accent: '#F1A33C',
  background: '#12181F',
  surface: '#1C242E',
  text: '#E8EDF2',
  textMuted: '#8FA0AF',
  border: '#2A3542',
  income: '#4CC07E',
  expense: '#E06052',
  transfer: '#8B7CF0',
  danger: '#E06052',
  ripple: '#3A4754',
  onPrimary: '#FFFFFF',
};

// ---------- Ledger ----------
// Ledger uses Mint by day and Midnight by night. Keep expenses neutral
// so the warning colour is reserved for deficits and validation.
export const ledgerLightTheme: Theme = {
  fonts: LEDGER_FONTS,
  radii: LEDGER_RADII,
  isDark: false,
  primary: '#006148',
  primarySoft: '#C9F4DA',
  accent: '#C9F4DA',
  background: '#FCFDFA',
  surface: '#FFFFFF',
  text: '#102F26',
  textMuted: '#566C63',
  border: '#DEE6DF',
  income: '#007050',
  expense: '#102F26',
  transfer: '#3350B8',
  danger: '#A72E1B',
  ripple: '#E0EFE6',
  onPrimary: '#FFFFFF',
};

export const ledgerDarkTheme: Theme = {
  fonts: LEDGER_FONTS,
  radii: LEDGER_RADII,
  isDark: true,
  primary: '#BFBBFF',
  primarySoft: '#282A41',
  accent: '#282A41',
  background: '#151622',
  surface: '#232536',
  text: '#F7F7FF',
  textMuted: '#B5B5CA',
  border: '#38394D',
  income: '#78E0C3',
  expense: '#F7F7FF',
  transfer: '#93C6FF',
  danger: '#FF998F',
  ripple: '#393951',
  onPrimary: '#211E40',
};

// Category/account color choices — readable on both themes.
export const PALETTE = [
  '#2E86AB',
  '#F18F01',
  '#C0392B',
  '#2E9E5B',
  '#6C5CE7',
  '#E84393',
  '#00897B',
  '#F4B400',
  '#8D6E63',
  '#546E7A',
  '#D35400',
  '#3949AB',
];
