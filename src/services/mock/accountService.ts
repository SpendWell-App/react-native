import { StorageKeys } from '../../constants/storageKeys';
import { newId } from '../../utils/id';
import { readCollection, writeCollection } from './storage';
import { ApiError } from '../api/types';
import type { AccountService } from '../api/types';
import type { Account, RecurringRule, Transaction } from '../../types';

export const accountService: AccountService = {
  async list() {
    return readCollection<Account>(StorageKeys.accounts);
  },

  // The catalogue is artwork hosted by the backend, so there is nothing
  // meaningful to serve offline.
  async listIcons() {
    return [];
  },

  async create(data) {
    const now = new Date().toISOString();
    const account: Account = { ...data, id: newId(), createdAt: now, updatedAt: now };
    const accounts = await readCollection<Account>(StorageKeys.accounts);
    await writeCollection(StorageKeys.accounts, [...accounts, account]);
    return account;
  },

  async update(id, data) {
    const accounts = await readCollection<Account>(StorageKeys.accounts);
    const existing = accounts.find((account) => account.id === id);
    if (!existing) {
      throw new ApiError('Account not found.');
    }
    const updated: Account = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await writeCollection(
      StorageKeys.accounts,
      accounts.map((account) => (account.id === id ? updated : account)),
    );
    return updated;
  },

  // Cascade: removing an account also removes its transactions (including
  // transfers touching it) and its recurring rules.
  async remove(id) {
    const accounts = await readCollection<Account>(StorageKeys.accounts);
    await writeCollection(
      StorageKeys.accounts,
      accounts.filter((account) => account.id !== id),
    );
    const transactions = await readCollection<Transaction>(StorageKeys.transactions);
    await writeCollection(
      StorageKeys.transactions,
      transactions.filter(
        (transaction) =>
          transaction.accountId !== id && transaction.toAccountId !== id,
      ),
    );
    const rules = await readCollection<RecurringRule>(StorageKeys.recurring);
    await writeCollection(
      StorageKeys.recurring,
      rules.filter((rule) => rule.accountId !== id),
    );
  },
};
