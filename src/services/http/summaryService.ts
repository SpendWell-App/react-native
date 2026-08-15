import { request, toQuery } from './client';
import type { SummaryService } from '../api/types';
import type { Summary } from '../../types';

// Shape returned by App\Http\Controllers\Api\SummaryController.
type SummaryPayload = {
  balance_minor: number;
  month: string;
  monthly_income_minor: number;
  monthly_expense_minor: number;
  monthly_budget_minor: number | null;
  budget_remaining_minor: number | null;
};

function toSummary(payload: SummaryPayload): Summary {
  return {
    balanceMinor: payload.balance_minor,
    month: payload.month,
    monthlyIncomeMinor: payload.monthly_income_minor,
    monthlyExpenseMinor: payload.monthly_expense_minor,
    monthlyBudgetMinor: payload.monthly_budget_minor,
    budgetRemainingMinor: payload.budget_remaining_minor,
  };
}

export const summaryService: SummaryService = {
  async get(month) {
    const payload = await request<{ data: SummaryPayload }>(
      `/summary${toQuery({ month })}`,
    );
    return toSummary(payload.data);
  },
};
