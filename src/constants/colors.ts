export type Theme = {
  primary: string;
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
  primary: '#2E86AB',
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
  primary: '#4DA3CB',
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
