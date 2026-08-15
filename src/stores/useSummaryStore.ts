import { create } from 'zustand';

import { api } from '../services';
import type { Summary } from '../types';

// The budget lives here rather than in its own store because the server folds
// it into the summary: changing it re-derives monthlyBudgetMinor and
// budgetRemainingMinor, so the two always have to move together.
type SummaryState = {
  summary: Summary | null;
  monthlyBudget: string | null;
  hydrate: () => Promise<void>;
  setMonthlyBudget: (monthlyBudget: string | null) => Promise<void>;
};

export const useSummaryStore = create<SummaryState>((set) => ({
  summary: null,
  monthlyBudget: null,

  async hydrate() {
    const [summary, budget] = await Promise.all([
      api.summary.get(),
      api.budget.get(),
    ]);
    set({ summary, monthlyBudget: budget.monthlyBudget });
  },

  async setMonthlyBudget(monthlyBudget) {
    const budget = await api.budget.update(monthlyBudget);
    set({ monthlyBudget: budget.monthlyBudget });
    set({ summary: await api.summary.get() });
  },
}));
