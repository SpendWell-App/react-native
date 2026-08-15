import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import { formatDate } from '../../../utils/date';
import type { Transaction, TransactionType } from '../../../types';

export type TransactionSection = {
  title: string;
  data: Transaction[];
};

export type TransactionListFilter = {
  accountId: string | null;
  type: TransactionType | null;
  search: string;
  // Day-granularity bounds, both inclusive.
  fromIso: string | null;
  toIso: string | null;
};

export function useFilteredTransactions(
  filter: TransactionListFilter,
): TransactionSection[] {
  const transactions = useTransactionsStore((state) => state.transactions);
  const categories = useCategoriesStore((state) => state.categories);
  const categoryNameById = new Map(
    categories.map((category) => [category.id, category.name.toLowerCase()]),
  );
  const search = filter.search.trim().toLowerCase();

  function matchesSearch(transaction: Transaction): boolean {
    if (!search) {
      return true;
    }
    if (
      transaction.title?.toLowerCase().includes(search) ||
      transaction.description?.toLowerCase().includes(search)
    ) {
      return true;
    }
    const categoryIds = transaction.categoryId
      ? [transaction.categoryId]
      : transaction.splits.map((split) => split.categoryId);
    return categoryIds.some((id) =>
      (categoryNameById.get(id) ?? '').includes(search),
    );
  }

  const filtered = transactions.filter((transaction) => {
    if (
      filter.accountId &&
      transaction.accountId !== filter.accountId &&
      transaction.toAccountId !== filter.accountId
    ) {
      return false;
    }
    if (filter.type && transaction.type !== filter.type) {
      return false;
    }
    const day = transaction.date.slice(0, 10);
    if (filter.fromIso && day < filter.fromIso.slice(0, 10)) {
      return false;
    }
    if (filter.toIso && day > filter.toIso.slice(0, 10)) {
      return false;
    }
    return matchesSearch(transaction);
  });

  const sections: TransactionSection[] = [];
  for (const transaction of filtered) {
    const title = formatDate(transaction.date);
    const lastSection = sections[sections.length - 1];
    if (lastSection && lastSection.title === title) {
      lastSection.data.push(transaction);
    } else {
      sections.push({ title, data: [transaction] });
    }
  }
  return sections;
}
