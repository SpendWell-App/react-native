import { request } from './client';
import type { AccountService } from '../api/types';
import type { Account, AccountData, AccountIcon, AccountType } from '../../types';

// Shape returned by App\Http\Resources\AccountResource.
type AccountPayload = {
  id: string;
  name: string;
  type: AccountType;
  currency_code: string;
  initial_balance_minor: number;
  color_hex: string;
  icon_name: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
};

function toAccount(payload: AccountPayload): Account {
  return {
    id: payload.id,
    name: payload.name,
    type: payload.type,
    currencyCode: payload.currency_code,
    initialBalanceMinor: payload.initial_balance_minor,
    colorHex: payload.color_hex,
    iconName: payload.icon_name,
    isArchived: payload.is_archived,
    createdAt: payload.created_at,
    updatedAt: payload.updated_at,
  };
}

function toBody(data: AccountData) {
  return {
    name: data.name,
    type: data.type,
    currency_code: data.currencyCode,
    initial_balance_minor: data.initialBalanceMinor,
    color_hex: data.colorHex,
    icon_name: data.iconName,
    is_archived: data.isArchived,
  };
}

export const accountService: AccountService = {
  async list() {
    const payload = await request<{ data: AccountPayload[] }>('/accounts');
    return payload.data.map(toAccount);
  },

  // Already camelCase-compatible, so it needs no mapping of its own.
  async listIcons() {
    const payload = await request<{ data: AccountIcon[] }>('/accounts/icons');
    return payload.data;
  },

  async create(data) {
    const payload = await request<{ data: AccountPayload }>('/accounts', {
      method: 'POST',
      body: toBody(data),
    });
    return toAccount(payload.data);
  },

  async update(id, data) {
    const payload = await request<{ data: AccountPayload }>(`/accounts/${id}`, {
      method: 'PUT',
      body: toBody(data),
    });
    return toAccount(payload.data);
  },

  async remove(id) {
    await request<void>(`/accounts/${id}`, { method: 'DELETE' });
  },
};
