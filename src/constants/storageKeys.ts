export const StorageKeys = {
  accounts: 'expense-tracker/v2/accounts',
  categories: 'expense-tracker/v2/categories',
  transactions: 'expense-tracker/v2/transactions',
  recurring: 'expense-tracker/v2/recurring',
  budget: 'expense-tracker/v2/budget',
  seeded: 'expense-tracker/v2/seeded',
  themeMode: 'expense-tracker/v2/theme-mode',
  // SecureStore, not AsyncStorage — its keys allow only alphanumerics, '.',
  // '-' and '_', so this one cannot use the slash-separated convention.
  authToken: 'expense-tracker.auth-token',
};
