import { StorageKeys } from '../../constants/storageKeys';
import { newId } from '../../utils/id';
import { assertValidTransaction } from '../../utils/validation';
import { readCollection, writeCollection } from './storage';
import { ApiError } from '../api/types';
import type { TransactionService } from '../api/types';
import type { Transaction, TransactionFilter } from '../../types';

function matchesFilter(transaction: Transaction, filter: TransactionFilter): boolean {
  if (filter.accountId) {
    const touchesAccount =
      transaction.accountId === filter.accountId ||
      transaction.toAccountId === filter.accountId;
    if (!touchesAccount) {
      return false;
    }
  }
  if (filter.type && transaction.type !== filter.type) {
    return false;
  }
  if (filter.categoryId) {
    const inCategory =
      transaction.categoryId === filter.categoryId ||
      transaction.splits.some((split) => split.categoryId === filter.categoryId);
    if (!inCategory) {
      return false;
    }
  }
  if (filter.from && transaction.date < filter.from) {
    return false;
  }
  if (filter.to && transaction.date > filter.to) {
    return false;
  }
  return true;
}

export const transactionService: TransactionService = {
  async list(filter) {
    const transactions = await readCollection<Transaction>(StorageKeys.transactions);
    const filtered = filter
      ? transactions.filter((transaction) => matchesFilter(transaction, filter))
      : transactions;
    return filtered.sort((a, b) => b.date.localeCompare(a.date));
  },

  async create(data) {
    assertValidTransaction(data);
    const now = new Date().toISOString();
    const transaction: Transaction = {
      ...data,
      id: newId(),
      createdAt: now,
      updatedAt: now,
    };
    const transactions = await readCollection<Transaction>(StorageKeys.transactions);
    await writeCollection(StorageKeys.transactions, [...transactions, transaction]);
    return transaction;
  },

  async update(id, data) {
    assertValidTransaction(data);
    const transactions = await readCollection<Transaction>(StorageKeys.transactions);
    const existing = transactions.find((transaction) => transaction.id === id);
    if (!existing) {
      throw new ApiError('Transaction not found.');
    }
    const updated: Transaction = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await writeCollection(
      StorageKeys.transactions,
      transactions.map((transaction) => (transaction.id === id ? updated : transaction)),
    );
    return updated;
  },

  async remove(id) {
    const transactions = await readCollection<Transaction>(StorageKeys.transactions);
    await writeCollection(
      StorageKeys.transactions,
      transactions.filter((transaction) => transaction.id !== id),
    );
  },
};
