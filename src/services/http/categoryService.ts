import { request } from './client';
import type { CategoryService } from '../api/types';
import type { Category, CategoryData } from '../../types';

// Shape returned by App\Http\Resources\CategoryResource.
type CategoryPayload = {
  id: string;
  name: string;
  parent_id: string | null;
  icon_name: string;
  color_hex: string;
  monthly_budget_minor: number | null;
  budget_currency_code: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

function toCategory(payload: CategoryPayload): Category {
  return {
    id: payload.id,
    name: payload.name,
    parentId: payload.parent_id,
    iconName: payload.icon_name,
    colorHex: payload.color_hex,
    monthlyBudgetMinor: payload.monthly_budget_minor,
    budgetCurrencyCode: payload.budget_currency_code,
    isDefault: payload.is_default,
    createdAt: payload.created_at,
    updatedAt: payload.updated_at,
  };
}

function toBody(data: CategoryData) {
  return {
    name: data.name,
    parent_id: data.parentId,
    icon_name: data.iconName,
    color_hex: data.colorHex,
    monthly_budget_minor: data.monthlyBudgetMinor,
    budget_currency_code: data.budgetCurrencyCode,
    is_default: data.isDefault,
  };
}

export const categoryService: CategoryService = {
  async list() {
    const payload = await request<{ data: CategoryPayload[] }>('/categories');
    return payload.data.map(toCategory);
  },

  async create(data) {
    const payload = await request<{ data: CategoryPayload }>('/categories', {
      method: 'POST',
      body: toBody(data),
    });
    return toCategory(payload.data);
  },

  async update(id, data) {
    const payload = await request<{ data: CategoryPayload }>(`/categories/${id}`, {
      method: 'PUT',
      body: toBody(data),
    });
    return toCategory(payload.data);
  },

  async remove(id) {
    await request<void>(`/categories/${id}`, { method: 'DELETE' });
  },
};
