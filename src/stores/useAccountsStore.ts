import { create } from 'zustand';

import { api } from '../services';
import { useRecurringStore } from './useRecurringStore';
import { useSummaryStore } from './useSummaryStore';
import { useTransactionsStore } from './useTransactionsStore';
import type { Account, AccountData, AccountIcon } from '../types';

// Opening balances feed the summary's total, so account writes invalidate it
// just as transaction writes do.
function refreshSummary(): void {
  useSummaryStore.getState().hydrate();
}

type AccountsState = {
  accounts: Account[];
  // Reference data, fetched with the accounts and never written by the app.
  icons: AccountIcon[];
  hydrate: () => Promise<void>;
  addAccount: (data: AccountData) => Promise<void>;
  updateAccount: (id: string, data: AccountData) => Promise<void>;
  removeAccount: (id: string) => Promise<void>;
};

export const useAccountsStore = create<AccountsState>((set) => ({
  accounts: [],
  icons: [],

  async hydrate() {
    const [accounts, icons] = await Promise.all([
      api.accounts.list(),
      api.accounts.listIcons(),
    ]);
    set({ accounts, icons });
  },

  async addAccount(data) {
    const account = await api.accounts.create(data);
    set((state) => ({ accounts: [...state.accounts, account] }));
    refreshSummary();
  },

  async updateAccount(id, data) {
    const updated = await api.accounts.update(id, data);
    set((state) => ({
      accounts: state.accounts.map((account) =>
        account.id === id ? updated : account,
      ),
    }));
    refreshSummary();
  },

  async removeAccount(id) {
    await api.accounts.remove(id);
    set((state) => ({
      accounts: state.accounts.filter((account) => account.id !== id),
    }));
    // The service cascades to transactions and recurring rules.
    await Promise.all([
      useTransactionsStore.getState().hydrate(),
      useRecurringStore.getState().hydrate(),
      useSummaryStore.getState().hydrate(),
    ]);
  },
}));
