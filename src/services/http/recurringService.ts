import { request } from './client';
import { toTransaction } from './transactionService';
import type { TransactionPayload } from './transactionService';
import type { RecurringService } from '../api/types';
import type { Frequency, RecurringKind, RecurringRule, RecurringRuleData } from '../../types';

// Shape returned by App\Http\Resources\RecurringRuleResource.
type RecurringRulePayload = {
  id: string;
  name: string;
  kind: RecurringKind;
  type: RecurringRule['type'];
  account_id: string;
  category_id: string;
  amount_minor: number;
  currency_code: string;
  frequency: Frequency;
  interval: number;
  next_due_date: string;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

function toRule(payload: RecurringRulePayload): RecurringRule {
  return {
    id: payload.id,
    name: payload.name,
    kind: payload.kind,
    type: payload.type,
    accountId: payload.account_id,
    categoryId: payload.category_id,
    amountMinor: payload.amount_minor,
    currencyCode: payload.currency_code,
    frequency: payload.frequency,
    interval: payload.interval,
    nextDueDate: payload.next_due_date,
    endDate: payload.end_date,
    isActive: payload.is_active,
    createdAt: payload.created_at,
    updatedAt: payload.updated_at,
  };
}

function toBody(data: RecurringRuleData) {
  return {
    name: data.name,
    kind: data.kind,
    type: data.type,
    account_id: data.accountId,
    category_id: data.categoryId,
    amount_minor: data.amountMinor,
    currency_code: data.currencyCode,
    frequency: data.frequency,
    interval: data.interval,
    next_due_date: data.nextDueDate,
    end_date: data.endDate,
    is_active: data.isActive,
  };
}

export const recurringService: RecurringService = {
  async list() {
    const payload = await request<{ data: RecurringRulePayload[] }>('/recurring-rules');
    return payload.data.map(toRule);
  },

  async create(data) {
    const payload = await request<{ data: RecurringRulePayload }>('/recurring-rules', {
      method: 'POST',
      body: toBody(data),
    });
    return toRule(payload.data);
  },

  async update(id, data) {
    const payload = await request<{ data: RecurringRulePayload }>(`/recurring-rules/${id}`, {
      method: 'PUT',
      body: toBody(data),
    });
    return toRule(payload.data);
  },

  async remove(id) {
    await request<void>(`/recurring-rules/${id}`, { method: 'DELETE' });
  },

  // `now` is ignored: the server decides what is due from its own clock, so a
  // device with a skewed date can't materialize occurrences early.
  async processDue() {
    const payload = await request<{ data: TransactionPayload[] }>(
      '/recurring-rules/process-due',
      { method: 'POST' },
    );
    return payload.data.map(toTransaction);
  },
};
