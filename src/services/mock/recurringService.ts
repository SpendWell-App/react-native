import { StorageKeys } from '../../constants/storageKeys';
import { addFrequency } from '../../utils/date';
import { newId } from '../../utils/id';
import { readCollection, writeCollection } from './storage';
import { ApiError } from '../api/types';
import type { RecurringService } from '../api/types';
import type { RecurringRule, Transaction } from '../../types';

export const recurringService: RecurringService = {
  async list() {
    return readCollection<RecurringRule>(StorageKeys.recurring);
  },

  async create(data) {
    const now = new Date().toISOString();
    const rule: RecurringRule = { ...data, id: newId(), createdAt: now, updatedAt: now };
    const rules = await readCollection<RecurringRule>(StorageKeys.recurring);
    await writeCollection(StorageKeys.recurring, [...rules, rule]);
    return rule;
  },

  async update(id, data) {
    const rules = await readCollection<RecurringRule>(StorageKeys.recurring);
    const existing = rules.find((rule) => rule.id === id);
    if (!existing) {
      throw new ApiError('Recurring rule not found.');
    }
    const updated: RecurringRule = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await writeCollection(
      StorageKeys.recurring,
      rules.map((rule) => (rule.id === id ? updated : rule)),
    );
    return updated;
  },

  async remove(id) {
    const rules = await readCollection<RecurringRule>(StorageKeys.recurring);
    await writeCollection(
      StorageKeys.recurring,
      rules.filter((rule) => rule.id !== id),
    );
  },

  async processDue(now) {
    const rules = await readCollection<RecurringRule>(StorageKeys.recurring);
    const transactions = await readCollection<Transaction>(StorageKeys.transactions);
    const created: Transaction[] = [];
    const nowIso = new Date().toISOString();

    const processed = rules.map((rule) => {
      if (!rule.isActive) {
        return rule;
      }
      let nextDueDate = rule.nextDueDate;
      let isActive: boolean = rule.isActive;
      while (
        isActive &&
        nextDueDate <= now &&
        (!rule.endDate || nextDueDate <= rule.endDate)
      ) {
        created.push({
          id: newId(),
          type: rule.type,
          accountId: rule.accountId,
          toAccountId: null,
          amountMinor: rule.amountMinor,
          toAmountMinor: null,
          currencyCode: rule.currencyCode,
          categoryId: rule.categoryId,
          splits: [],
          title: rule.name,
          description: null,
          date: nextDueDate,
          recurringRuleId: rule.id,
          attachments: [],
          createdAt: nowIso,
          updatedAt: nowIso,
        });
        if (rule.kind === 'one_off_debit') {
          isActive = false;
        }
        nextDueDate = addFrequency(nextDueDate, rule.frequency, rule.interval);
      }
      if (nextDueDate === rule.nextDueDate && isActive === rule.isActive) {
        return rule;
      }
      return { ...rule, nextDueDate, isActive, updatedAt: nowIso };
    });

    if (created.length > 0) {
      await writeCollection(StorageKeys.transactions, [...transactions, ...created]);
      await writeCollection(StorageKeys.recurring, processed);
    }
    return created;
  },
};
