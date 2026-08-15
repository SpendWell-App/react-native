import { create } from 'zustand';

import { api } from '../services';
import { useSummaryStore } from './useSummaryStore';
import type { Transaction, TransactionData } from '../types';

type TransactionsState = {
  transactions: Transaction[];
  hydrate: () => Promise<void>;
  addTransaction: (data: TransactionData) => Promise<void>;
  updateTransaction: (id: string, data: TransactionData) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
};

function byDateDesc(a: Transaction, b: Transaction): number {
  return b.date.localeCompare(a.date);
}

// Balance and month-to-date totals are derived server-side, so every write
// here invalidates them.
function refreshSummary(): void {
  useSummaryStore.getState().hydrate();
}

export const useTransactionsStore = create<TransactionsState>((set) => ({
  transactions: [],

  async hydrate() {
    set({ transactions: await api.transactions.list() });
  },

  async addTransaction(data) {
    const transaction = await api.transactions.create(data);
    set((state) => ({
      transactions: [...state.transactions, transaction].sort(byDateDesc),
    }));
    refreshSummary();
  },

  async updateTransaction(id, data) {
    const updated = await api.transactions.update(id, data);
    set((state) => ({
      transactions: state.transactions
        .map((transaction) => (transaction.id === id ? updated : transaction))
        .sort(byDateDesc),
    }));
    refreshSummary();
  },

  async removeTransaction(id) {
    await api.transactions.remove(id);
    set((state) => ({
      transactions: state.transactions.filter(
        (transaction) => transaction.id !== id,
      ),
    }));
    refreshSummary();
  },
}));
