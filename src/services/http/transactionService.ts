import { toAttachment } from './attachmentService';
import { request, toQuery } from './client';
import type { AttachmentPayload } from './attachmentService';
import type { TransactionService } from '../api/types';
import type { Split, Transaction, TransactionData, TransactionType } from '../../types';

// Shapes returned by App\Http\Resources\TransactionResource and the split
// resource it nests.
type SplitPayload = {
  id: string;
  category_id: string;
  amount_minor: number;
  note: string | null;
};

export type TransactionPayload = {
  id: string;
  type: TransactionType;
  account_id: string;
  to_account_id: string | null;
  amount_minor: number;
  to_amount_minor: number | null;
  currency_code: string;
  category_id: string | null;
  splits: SplitPayload[];
  title: string | null;
  description: string | null;
  date: string;
  recurring_rule_id: string | null;
  attachments: AttachmentPayload[];
  created_at: string;
  updated_at: string;
};

function toSplit(payload: SplitPayload): Split {
  return {
    id: payload.id,
    categoryId: payload.category_id,
    amountMinor: payload.amount_minor,
    note: payload.note,
  };
}

export function toTransaction(payload: TransactionPayload): Transaction {
  return {
    id: payload.id,
    type: payload.type,
    accountId: payload.account_id,
    toAccountId: payload.to_account_id,
    amountMinor: payload.amount_minor,
    toAmountMinor: payload.to_amount_minor,
    currencyCode: payload.currency_code,
    categoryId: payload.category_id,
    splits: payload.splits.map(toSplit),
    title: payload.title,
    description: payload.description,
    date: payload.date,
    recurringRuleId: payload.recurring_rule_id,
    attachments: payload.attachments.map(toAttachment),
    createdAt: payload.created_at,
    updatedAt: payload.updated_at,
  };
}

function toBody(data: TransactionData) {
  return {
    type: data.type,
    account_id: data.accountId,
    to_account_id: data.toAccountId,
    amount_minor: data.amountMinor,
    to_amount_minor: data.toAmountMinor,
    currency_code: data.currencyCode,
    category_id: data.categoryId,
    title: data.title,
    description: data.description,
    date: data.date,
    recurring_rule_id: data.recurringRuleId,
    splits: data.splits.map((split) => ({
      category_id: split.categoryId,
      amount_minor: split.amountMinor,
      note: split.note,
    })),
    // The server claims uploads by id; it re-derives everything else about the
    // stored file, so only the identity and status are worth sending.
    attachments: data.attachments.map((attachment) => ({
      id: attachment.id,
      kind: attachment.kind,
      status: attachment.status,
    })),
  };
}

export const transactionService: TransactionService = {
  async list(filter) {
    const query = toQuery({
      account_id: filter?.accountId,
      type: filter?.type,
      category_id: filter?.categoryId,
      from: filter?.from,
      to: filter?.to,
    });
    const payload = await request<{ data: TransactionPayload[] }>(`/transactions${query}`);
    return payload.data.map(toTransaction);
  },

  async create(data) {
    const payload = await request<{ data: TransactionPayload }>('/transactions', {
      method: 'POST',
      body: toBody(data),
    });
    return toTransaction(payload.data);
  },

  async update(id, data) {
    const payload = await request<{ data: TransactionPayload }>(`/transactions/${id}`, {
      method: 'PUT',
      body: toBody(data),
    });
    return toTransaction(payload.data);
  },

  async remove(id) {
    await request<void>(`/transactions/${id}`, { method: 'DELETE' });
  },
};
