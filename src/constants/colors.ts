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
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
  display: 'InstrumentSerif_400Regular',
};

const CLASSIC_RADII: ThemeRadii = {
  card: 12,
  control: 8,
  field: 8,
  pill: 16,
};

const LEDGER_RADII: ThemeRadii = {
  card: 18,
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
// Warm paper and ink with a deep pine primary. Expense amounts are plain ink
// rather than red here; red is kept for over-budget and overdrawn, so a
// warning colour means something when it appears.

export const ledgerLightTheme: Theme = {
  fonts: LEDGER_FONTS,
  radii: LEDGER_RADII,
  isDark: false,
  primary: '#12503C',
  primarySoft: '#E4EDE6',
  accent: '#DCE96A',
  background: '#F3EFE7',
  surface: '#FCFAF6',
  text: '#171310',
  textMuted: '#736B60',
  border: '#E4DCCE',
  income: '#00784E',
  expense: '#171310',
  transfer: '#3350B8',
  danger: '#B3341F',
  ripple: '#E0D8CA',
  onPrimary: '#FCFAF6',
};

export const ledgerDarkTheme: Theme = {
  fonts: LEDGER_FONTS,
  radii: LEDGER_RADII,
  isDark: true,
  primary: '#4E9E7F',
  primarySoft: '#23372E',
  accent: '#DCE96A',
  background: '#17140F',
  surface: '#201C16',
  text: '#F2EDE4',
  textMuted: '#A79D8F',
  border: '#332D25',
  income: '#4FB98A',
  expense: '#F2EDE4',
  transfer: '#7C90DD',
  danger: '#E4705A',
  ripple: '#3B342B',
  // The lighter pine needs dark type on it to stay legible.
  onPrimary: '#10201A',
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
