import { CURRENCY } from '../constants/currencies';

export function formatMinor(amountMinor: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: CURRENCY,
  }).format(amountMinor / 100);
}

// Accepts "12", "12.5", "12,50"; returns integer minor units or null when invalid.
export function parseAmountInput(input: string): number | null {
  const normalized = input.replace(',', '.').trim();
  if (!/^\d+(\.\d{0,2})?$/.test(normalized)) {
    return null;
  }
  return Math.round(parseFloat(normalized) * 100);
}
