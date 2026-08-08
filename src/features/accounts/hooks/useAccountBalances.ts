import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import type { Account, Transaction } from '../../../types';

export type AccountWithBalance = {
  account: Account;
  balanceMinor: number;
};

function balanceEffect(transaction: Transaction, accountId: string): number {
  if (transaction.type === 'transfer') {
    let effect = 0;
    if (transaction.accountId === accountId) {
      effect -= transaction.amountMinor;
    }
    if (transaction.toAccountId === accountId) {
      effect += transaction.toAmountMinor ?? transaction.amountMinor;
    }
    return effect;
  }
  if (transaction.accountId !== accountId) {
    return 0;
  }
  return transaction.type === 'income'
    ? transaction.amountMinor
    : -transaction.amountMinor;
}

export function useAccountBalances(): AccountWithBalance[] {
  const accounts = useAccountsStore((state) => state.accounts);
  const transactions = useTransactionsStore((state) => state.transactions);

  return accounts.map((account) => ({
    account,
    balanceMinor: transactions.reduce(
      (balance, transaction) => balance + balanceEffect(transaction, account.id),
      account.initialBalanceMinor,
    ),
  }));
}
