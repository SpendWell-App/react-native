import { StorageKeys } from '../../constants/storageKeys';
import { monthKey } from '../../utils/date';
import { readBudget } from './budgetService';
import { readCollection } from './storage';
import type { SummaryService } from '../api/types';
import type { Account, Transaction } from '../../types';

// Transfers move money between the user's own accounts, so they must not land
// on either side of the totals — same rule as SummaryController.
function totals(transactions: Transaction[]) {
  return transactions.reduce(
    (sums, transaction) => ({
      income: sums.income + (transaction.type === 'income' ? transaction.amountMinor : 0),
      expense: sums.expense + (transaction.type === 'expense' ? transaction.amountMinor : 0),
    }),
    { income: 0, expense: 0 },
  );
}

export const summaryService: SummaryService = {
  async get(month) {
    const target = month ?? monthKey(new Date().toISOString());
    const [accounts, transactions, budget] = await Promise.all([
      readCollection<Account>(StorageKeys.accounts),
      readCollection<Transaction>(StorageKeys.transactions),
      readBudget(),
    ]);

    const allTime = totals(transactions);
    const monthly = totals(
      transactions.filter((transaction) => monthKey(transaction.date) === target),
    );
    // Opening balances sit outside the ledger, so they are added on top of the
    // net flow rather than counted as income.
    const openingBalance = accounts.reduce(
      (sum, account) => sum + account.initialBalanceMinor,
      0,
    );
    const budgetMinor = budget === null ? null : Math.round(parseFloat(budget) * 100);

    return {
      balanceMinor: openingBalance + allTime.income - allTime.expense,
      month: target,
      monthlyIncomeMinor: monthly.income,
      monthlyExpenseMinor: monthly.expense,
      monthlyBudgetMinor: budgetMinor,
      budgetRemainingMinor: budgetMinor === null ? null : budgetMinor - monthly.expense,
    };
  },
};
