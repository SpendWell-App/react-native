import { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Button from '../../../../components/ui/Button';
import Card from '../../../../components/ui/Card';
import EmptyState from '../../../../components/ui/EmptyState';
import IconSymbol from '../../../../components/ui/IconSymbol';
import AccountCard from '../../../accounts/components/AccountCard';
import { useAccountBalances } from '../../../accounts/hooks/useAccountBalances';
import { useDueSoon } from '../../../recurring/hooks/useDueSoon';
import TransactionListItem from '../../../transactions/components/TransactionListItem';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useSummaryStore } from '../../../../stores/useSummaryStore';
import { useTransactionsStore } from '../../../../stores/useTransactionsStore';
import { formatMinor } from '../../../../utils/currency';
import { formatDate } from '../../../../utils/date';
import type { RootStackNavigationProp, TabScreenProps } from '../../../../types';

type Props = TabScreenProps<'Dashboard'>;

function DashboardScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accountsWithBalance = useAccountBalances().filter(
    (item) => !item.account.isArchived,
  );
  const dueSoon = useDueSoon();
  const transactions = useTransactionsStore((state) => state.transactions);
  const recent = transactions.slice(0, 5);
  const rootNavigation = navigation.getParent<RootStackNavigationProp>();
  const summary = useSummaryStore((state) => state.summary);
  const hydrateSummary = useSummaryStore((state) => state.hydrate);

  // The summary is derived server-side, so it can go stale while the user is
  // on another tab.
  useFocusEffect(
    useCallback(() => {
      hydrateSummary();
    }, [hydrateSummary]),
  );

  // Falls back to the locally derived total until the first summary lands.
  const totalMinor =
    summary?.balanceMinor ??
    accountsWithBalance.reduce((sum, item) => sum + item.balanceMinor, 0);
  const budgetMinor = summary?.monthlyBudgetMinor ?? null;
  const remainingMinor = summary?.budgetRemainingMinor ?? 0;

  if (accountsWithBalance.length === 0) {
    return (
      <View style={styles.screen}>
        <EmptyState
          title="Welcome!"
          message="Add your first account to start tracking your money."
        />
        <View style={styles.emptyAction}>
          <Button
            title="Add account"
            onPress={() => rootNavigation?.navigate('ManageAccount')}
          />
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.totalLabel}>Total balance</Text>
        <Text style={[styles.totalAmount, totalMinor < 0 && styles.totalNegative]}>
          {formatMinor(totalMinor)}
        </Text>
      </Card>

      {summary ? (
        <Card>
          <Text style={styles.totalLabel}>This month</Text>
          <View style={styles.monthRow}>
            <View>
              <Text style={styles.monthLabel}>Income</Text>
              <Text style={[styles.monthAmount, styles.monthIncome]}>
                {formatMinor(summary.monthlyIncomeMinor)}
              </Text>
            </View>
            <View>
              <Text style={styles.monthLabel}>Spent</Text>
              <Text style={[styles.monthAmount, styles.monthExpense]}>
                {formatMinor(summary.monthlyExpenseMinor)}
              </Text>
            </View>
          </View>
          {budgetMinor !== null ? (
            <Text style={[styles.budget, remainingMinor < 0 && styles.totalNegative]}>
              {remainingMinor < 0
                ? `${formatMinor(-remainingMinor)} over your ${formatMinor(budgetMinor)} budget`
                : `${formatMinor(remainingMinor)} left of ${formatMinor(budgetMinor)}`}
            </Text>
          ) : null}
        </Card>
      ) : null}

      <View style={styles.actions}>
        <View style={styles.actionButton}>
          <Button
            title="Add transaction"
            onPress={() => rootNavigation?.navigate('ManageTransaction')}
          />
        </View>
        <View style={styles.actionButton}>
          <Button
            title="Transfer"
            mode="flat"
            onPress={() => rootNavigation?.navigate('TransferFunds')}
          />
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={() => rootNavigation?.navigate('ManageAccount')}
          style={({ pressed }) => [styles.quickLink, pressed && styles.pressed]}
        >
          <IconSymbol name="bank-plus" size={18} color={theme.primary} />
          <Text style={styles.quickLinkLabel}>Add account</Text>
        </Pressable>
        <Pressable
          onPress={() => rootNavigation?.navigate('ManageRecurring')}
          style={({ pressed }) => [styles.quickLink, pressed && styles.pressed]}
        >
          <IconSymbol name="refresh" size={18} color={theme.primary} />
          <Text style={styles.quickLinkLabel}>Add direct debit</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Accounts</Text>
      {accountsWithBalance.map(({ account, balanceMinor }) => (
        <AccountCard
          key={account.id}
          account={account}
          balanceMinor={balanceMinor}
          onPress={() =>
            rootNavigation?.navigate('ManageAccount', { accountId: account.id })
          }
        />
      ))}

      {dueSoon.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Due soon</Text>
          <Card>
            {dueSoon.map((rule) => (
              <View key={rule.id} style={styles.dueRow}>
                <Text style={styles.dueName}>{rule.name}</Text>
                <Text style={styles.dueMeta}>
                  {formatDate(rule.nextDueDate)} · {formatMinor(rule.amountMinor)}
                </Text>
              </View>
            ))}
          </Card>
        </>
      ) : null}

      <Text style={styles.sectionTitle}>Recent transactions</Text>
      {recent.length === 0 ? (
        <Card>
          <Text style={styles.dueMeta}>Nothing yet — add your first transaction.</Text>
        </Card>
      ) : (
        recent.map((transaction) => (
          <TransactionListItem
            key={transaction.id}
            transaction={transaction}
            onPress={() =>
              navigation.navigate('Transactions', {
                screen: 'TransactionDetail',
                params: { transactionId: transaction.id },
                // Without this the detail screen becomes the stack's initial
                // route whenever the tab has not been opened yet, leaving
                // nothing to go back to.
                initial: false,
              })
            }
          />
        ))
      )}
    </ScrollView>
  );
}

export default DashboardScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  emptyAction: {
    padding: 24,
  },
  totalLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
  totalAmount: {
    ...font(theme, 'bold'),
    fontSize: 28,
    color: theme.text,
    marginTop: 2,
  },
  totalNegative: {
    color: theme.expense,
  },
  monthRow: {
    flexDirection: 'row' as const,
    gap: 32,
    marginTop: 8,
  },
  monthLabel: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
  },
  monthAmount: {
    ...font(theme, 'semibold'),
    fontSize: 18,
    marginTop: 2,
  },
  monthIncome: {
    color: theme.income,
  },
  monthExpense: {
    color: theme.expense,
  },
  budget: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 10,
  },
  actions: {
    flexDirection: 'row' as const,
    gap: 8,
    marginBottom: 8,
  },
  actionButton: {
    flex: 1,
  },
  quickLink: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 6,
    paddingVertical: 8,
    borderRadius: theme.radii.control,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  quickLinkLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.primary,
  },
  pressed: {
    opacity: 0.75,
  },
  sectionTitle: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 12,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
  },
  dueRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    paddingVertical: 4,
  },
  dueName: {
    ...font(theme),
    fontSize: 15,
    color: theme.text,
  },
  dueMeta: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
  },
}));
