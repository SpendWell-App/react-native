import { create } from 'zustand';

import { api } from '../services';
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
  },

  async updateTransaction(id, data) {
    const updated = await api.transactions.update(id, data);
    set((state) => ({
      transactions: state.transactions
        .map((transaction) => (transaction.id === id ? updated : transaction))
        .sort(byDateDesc),
    }));
  },

  async removeTransaction(id) {
    await api.transactions.remove(id);
    set((state) => ({
      transactions: state.transactions.filter(
        (transaction) => transaction.id !== id,
      ),
    }));
  },
}));
