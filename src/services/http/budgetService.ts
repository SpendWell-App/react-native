import { request } from './client';
import type { BudgetService } from '../api/types';
import type { Budget } from '../../types';

// Shape returned by App\Http\Controllers\Api\BudgetController.
type BudgetPayload = {
  monthly_budget: string | null;
};

function toBudget(payload: BudgetPayload): Budget {
  return { monthlyBudget: payload.monthly_budget };
}

export const budgetService: BudgetService = {
  async get() {
    const payload = await request<{ data: BudgetPayload }>('/budget');
    return toBudget(payload.data);
  },

  async update(monthlyBudget) {
    const payload = await request<{ data: BudgetPayload }>('/budget', {
      method: 'PUT',
      body: { monthly_budget: monthlyBudget },
    });
    return toBudget(payload.data);
  },
};
