import { create } from 'zustand';

import { api } from '../services';
import { syncDueNotifications } from '../services/notifications';
import { useTransactionsStore } from './useTransactionsStore';
import type { RecurringRule, RecurringRuleData } from '../types';

type RecurringState = {
  rules: RecurringRule[];
  hydrate: () => Promise<void>;
  addRule: (data: RecurringRuleData) => Promise<void>;
  updateRule: (id: string, data: RecurringRuleData) => Promise<void>;
  removeRule: (id: string) => Promise<void>;
  processDue: () => Promise<void>;
};

export const useRecurringStore = create<RecurringState>((set, get) => ({
  rules: [],

  async hydrate() {
    set({ rules: await api.recurring.list() });
    syncDueNotifications(get().rules);
  },

  async addRule(data) {
    const rule = await api.recurring.create(data);
    set((state) => ({ rules: [...state.rules, rule] }));
    syncDueNotifications(get().rules);
    // Creating a rule whose first occurrence is already due materializes it
    // server-side, so there can be a new transaction to pick up. Best-effort:
    // the rule itself saved fine, and failing here must not report otherwise.
    await useTransactionsStore.getState().hydrate().catch(() => undefined);
  },

  async updateRule(id, data) {
    const updated = await api.recurring.update(id, data);
    set((state) => ({
      rules: state.rules.map((rule) => (rule.id === id ? updated : rule)),
    }));
    syncDueNotifications(get().rules);
  },

  async removeRule(id) {
    await api.recurring.remove(id);
    set((state) => ({
      rules: state.rules.filter((rule) => rule.id !== id),
    }));
    syncDueNotifications(get().rules);
  },

  async processDue() {
    const created = await api.recurring.processDue(new Date().toISOString());
    if (created.length > 0) {
      set({ rules: await api.recurring.list() });
      await useTransactionsStore.getState().hydrate();
    }
  },
}));
