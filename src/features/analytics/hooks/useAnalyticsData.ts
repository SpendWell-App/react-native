import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import { monthKey } from '../../../utils/date';
import type { Account, Category } from '../../../types';

const TREND_MONTHS = 6;

export type CategoryTotal = {
  category: Category;
  totalMinor: number;
};

export type AccountTotal = {
  account: Account;
  totalMinor: number;
};

export type MonthTotals = {
  month: string;
  incomeMinor: number;
  expenseMinor: number;
};

export type BudgetRow = {
  category: Category;
  budgetMinor: number;
  spentMinor: number;
};

export type AnalyticsData = {
  // Donut slices: parent rollup normally; exact-category breakdown when a
  // category focus is active.
  donutTotals: CategoryTotal[];
  accountTotals: AccountTotal[];
  monthlyTrend: MonthTotals[];
  budgetRows: BudgetRow[];
};

// accountIds empty = all accounts. categoryId narrows every aggregate to that
// category (a parent includes its children).
export function useAnalyticsData(
  accountIds: string[],
  categoryId: string | null,
  fromIso: string | null,
): AnalyticsData {
  const transactions = useTransactionsStore((state) => state.transactions);
  const categories = useCategoriesStore((state) => state.categories);
  const accounts = useAccountsStore((state) => state.accounts);

  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const focus = categoryId ? categoryById.get(categoryId) : undefined;
  const focusIds = focus
    ? new Set([
        focus.id,
        ...categories
          .filter((category) => category.parentId === focus.id)
          .map((category) => category.id),
      ])
    : null;

  function accountSelected(id: string): boolean {
    return accountIds.length === 0 || accountIds.includes(id);
  }

  function portionsOf(transaction: (typeof transactions)[number]) {
    const all =
      transaction.splits.length > 0
        ? transaction.splits.map((split) => ({
            categoryId: split.categoryId as string | null,
            amountMinor: split.amountMinor,
          }))
        : [{ categoryId: transaction.categoryId, amountMinor: transaction.amountMinor }];
    return focusIds
      ? all.filter((portion) => portion.categoryId && focusIds.has(portion.categoryId))
      : all;
  }

  const byCategory = new Map<string | null, number>();
  const byParent = new Map<string | null, number>();
  const byAccount = new Map<string, number>();
  const byMonth = new Map<string, { incomeMinor: number; expenseMinor: number }>();

  const trendStart = new Date();
  trendStart.setMonth(trendStart.getMonth() - (TREND_MONTHS - 1));
  const trendStartKey = monthKey(trendStart.toISOString());

  for (const transaction of transactions) {
    if (transaction.type === 'transfer' || !accountSelected(transaction.accountId)) {
      continue;
    }
    const portions = portionsOf(transaction);
    const portionSum = portions.reduce((sum, portion) => sum + portion.amountMinor, 0);
    if (portionSum === 0) {
      continue;
    }

    // Monthly trend uses its own fixed window, independent of the range filter.
    const month = monthKey(transaction.date);
    if (month >= trendStartKey) {
      const totals = byMonth.get(month) ?? { incomeMinor: 0, expenseMinor: 0 };
      if (transaction.type === 'income') {
        totals.incomeMinor += portionSum;
      } else {
        totals.expenseMinor += portionSum;
      }
      byMonth.set(month, totals);
    }

    if (transaction.type !== 'expense') {
      continue;
    }
    if (fromIso && transaction.date < fromIso) {
      continue;
    }

    byAccount.set(
      transaction.accountId,
      (byAccount.get(transaction.accountId) ?? 0) + portionSum,
    );

    for (const portion of portions) {
      byCategory.set(
        portion.categoryId,
        (byCategory.get(portion.categoryId) ?? 0) + portion.amountMinor,
      );
      const portionCategory = portion.categoryId
        ? categoryById.get(portion.categoryId)
        : undefined;
      const parentId = portionCategory
        ? (portionCategory.parentId ?? portionCategory.id)
        : null;
      byParent.set(parentId, (byParent.get(parentId) ?? 0) + portion.amountMinor);
    }
  }

  // Donut: parent rollup, or exact categories inside the focused one.
  const donutTotals: CategoryTotal[] = [];
  if (focus) {
    for (const id of focusIds ?? []) {
      const category = categoryById.get(id);
      const total = byCategory.get(id) ?? 0;
      if (category && total > 0) {
        donutTotals.push({ category, totalMinor: total });
      }
    }
  } else {
    for (const parent of categories.filter((category) => !category.parentId)) {
      const total = byParent.get(parent.id) ?? 0;
      if (total > 0) {
        donutTotals.push({ category: parent, totalMinor: total });
      }
    }
  }
  donutTotals.sort((a, b) => b.totalMinor - a.totalMinor);

  const accountTotals: AccountTotal[] = accounts
    .filter((account) => accountSelected(account.id))
    .map((account) => ({ account, totalMinor: byAccount.get(account.id) ?? 0 }))
    .filter((item) => item.totalMinor > 0)
    .sort((a, b) => b.totalMinor - a.totalMinor);

  const monthlyTrend: MonthTotals[] = [];
  const cursor = new Date(trendStart);
  for (let index = 0; index < TREND_MONTHS; index += 1) {
    const month = monthKey(cursor.toISOString());
    const totals = byMonth.get(month) ?? { incomeMinor: 0, expenseMinor: 0 };
    monthlyTrend.push({ month, ...totals });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  // Budget vs actual for the current month, over the selected accounts.
  const currentMonth = monthKey(new Date().toISOString());
  const budgetRows: BudgetRow[] = [];
  for (const parent of categories.filter(
    (category) => !category.parentId && category.monthlyBudgetMinor !== null,
  )) {
    if (focus && parent.id !== (focus.parentId ?? focus.id)) {
      continue;
    }
    const groupIds = new Set([
      parent.id,
      ...categories
        .filter((category) => category.parentId === parent.id)
        .map((category) => category.id),
    ]);
    let spentMinor = 0;
    for (const transaction of transactions) {
      if (
        transaction.type !== 'expense' ||
        !accountSelected(transaction.accountId) ||
        monthKey(transaction.date) !== currentMonth
      ) {
        continue;
      }
      const portions =
        transaction.splits.length > 0
          ? transaction.splits
          : transaction.categoryId
            ? [{ categoryId: transaction.categoryId, amountMinor: transaction.amountMinor }]
            : [];
      for (const portion of portions) {
        if (groupIds.has(portion.categoryId)) {
          spentMinor += portion.amountMinor;
        }
      }
    }
    budgetRows.push({
      category: parent,
      budgetMinor: parent.monthlyBudgetMinor as number,
      spentMinor,
    });
  }

  return { donutTotals, accountTotals, monthlyTrend, budgetRows };
}
