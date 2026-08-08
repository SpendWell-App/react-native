import type { Category } from '../types';

const SEEDED_AT = '2026-01-01T00:00:00.000Z';

function defaultCategory(
  id: string,
  name: string,
  parentId: string | null,
  iconName: string,
  colorHex: string,
  monthlyBudgetMinor: number | null = null,
): Category {
  return {
    id,
    name,
    parentId,
    iconName,
    colorHex,
    monthlyBudgetMinor,
    budgetCurrencyCode: monthlyBudgetMinor !== null ? 'GBP' : null,
    isDefault: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  };
}

export const DEFAULT_CATEGORIES: Category[] = [
  defaultCategory('cat_food', 'Food & Drink', null, 'silverware-fork-knife', '#F18F01', 40000),
  defaultCategory('cat_food_groceries', 'Groceries', 'cat_food', 'cart', '#F4B400'),
  defaultCategory('cat_food_restaurants', 'Restaurants', 'cat_food', 'food', '#D35400'),
  defaultCategory('cat_household', 'Household', null, 'home', '#2E86AB'),
  defaultCategory('cat_transport', 'Transport', null, 'bus', '#546E7A'),
  defaultCategory('cat_subscriptions', 'Subscriptions', null, 'refresh', '#6C5CE7', 5000),
  defaultCategory('cat_health', 'Health', null, 'heart-pulse', '#C0392B'),
  defaultCategory('cat_salary', 'Salary', null, 'cash-plus', '#2E9E5B'),
  defaultCategory('cat_other', 'Other', null, 'dots-horizontal', '#8D6E63'),
];
