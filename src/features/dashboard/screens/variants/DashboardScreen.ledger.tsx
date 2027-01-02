import { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import Button from '../../../../components/ui/Button';
import EmptyState from '../../../../components/ui/EmptyState';
import MoneyHeading from '../../../../components/ui/MoneyHeading';
import IconSymbol from '../../../../components/ui/IconSymbol';
import BudgetPace, { monthLabel } from '../../../budgets/components/BudgetPace';
import AccountTile from '../../../accounts/components/AccountTile';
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
  const recent = transactions.slice(0, 4);
  const insets = useSafeAreaInsets();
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

  const totalMinor =
    summary?.balanceMinor ??
    accountsWithBalance.reduce((sum, item) => sum + item.balanceMinor, 0);
  const budgetMinor = summary?.monthlyBudgetMinor ?? null;
  const spentMinor = summary?.monthlyExpenseMinor ?? 0;
  const remainingMinor = summary?.budgetRemainingMinor ?? 0;

  if (accountsWithBalance.length === 0) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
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
      <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
        <View style={styles.row}>
          <View style={styles.brand}>
            <IconSymbol name="chart-bar" size={26} color={theme.primary} />
            <Text style={styles.wordmark}>SpendWell</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            style={styles.gear}
            onPress={() =>
              navigation.navigate('Settings', { screen: 'SettingsHome' })
            }
          >
            <IconSymbol name="cog-outline" />
          </Pressable>
        </View>
        {summary ? (
          <>
            <Text style={styles.period}>Spent in {monthLabel(summary.month)}</Text>
            <MoneyHeading amountMinor={spentMinor} size={48} />
            {budgetMinor !== null ? (
              <>
                <BudgetPace
                  spent={spentMinor}
                  limit={budgetMinor}
                  month={summary.month}
                />
                <View style={styles.remaining}>
                  <Text
                    style={[styles.balance, remainingMinor < 0 && styles.negative]}
                  >
                    {formatMinor(Math.abs(remainingMinor))}{' '}
                    {remainingMinor < 0 ? 'over' : 'left'}
                  </Text>
                  <Text style={styles.detail}>of {formatMinor(budgetMinor)}</Text>
                </View>
              </>
            ) : (
              <Text style={styles.detail}>No monthly budget set</Text>
            )}
          </>
        ) : (
          <Text style={styles.period}>Monthly summary unavailable</Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        style={styles.accounts}
        onPress={() => navigation.navigate('Settings', { screen: 'AccountsList' })}
      >
        <IconSymbol name="bank-outline" size={22} />
        <View style={styles.flex}>
          <Text style={styles.dueDate}>Total balance</Text>
          <Text style={[styles.balance, totalMinor < 0 && styles.negative]}>
            {formatMinor(totalMinor)}
          </Text>
        </View>
        <Text style={styles.detail}>
          {accountsWithBalance.length}{' '}
          {accountsWithBalance.length === 1 ? 'account' : 'accounts'}
        </Text>
        <IconSymbol name="chevron-right" size={18} />
      </Pressable>
      {dueSoon.length > 0 ? (
        <View style={styles.card}>
          {dueSoon.map((rule, index) => (
            <View
              key={rule.id}
              style={[styles.dueRow, index > 0 && styles.dueRowDivided]}
            >
              <IconSymbol name="clock-outline" size={17} color={theme.textMuted} />
              <Text style={styles.dueName} numberOfLines={1}>
                {rule.name}
              </Text>
              <Text style={styles.dueDate}>{formatDate(rule.nextDueDate)}</Text>
              <Text style={styles.dueAmount}>{formatMinor(rule.amountMinor)}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.title}>Recent activity</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.link}
          onPress={() =>
            navigation.navigate('Transactions', { screen: 'TransactionsList' })
          }
        >
          <Text style={styles.action}>See all</Text>
        </Pressable>
      </View>
      {recent.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.dueDate}>
            Nothing yet — add your first transaction.
          </Text>
        </View>
      ) : (
        recent.map((transaction) => (
          <TransactionListItem
            key={transaction.id}
            transaction={transaction}
            ledger
            showDate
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
      <View style={styles.sectionHeader}>
        <Text style={styles.title}>Accounts</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.link}
          onPress={() => navigation.navigate('Settings', { screen: 'AccountsList' })}
        >
          <Text style={styles.action}>Manage</Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
      >
        {accountsWithBalance.map(({ account, balanceMinor }) => (
          <AccountTile
            key={account.id}
            account={account}
            balanceMinor={balanceMinor}
            onPress={() =>
              rootNavigation?.navigate('ManageAccount', { accountId: account.id })
            }
          />
        ))}
      </ScrollView>

      {summary && (
        <Text style={styles.detail}>
          Income in {monthLabel(summary.month)} ·{' '}
          {formatMinor(summary.monthlyIncomeMinor)}
        </Text>
      )}
    </ScrollView>
  );
}

export default DashboardScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: { flex: 1, backgroundColor: theme.background },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center' as const,
  },
  emptyAction: { padding: 20 },
  hero: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: theme.primarySoft,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  brand: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6 },
  wordmark: {
    ...font(theme, 'bold'),
    color: theme.text,
    fontSize: 23,
    letterSpacing: -0.9,
  },
  gear: {
    width: 48,
    height: 48,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginRight: -12,
  },
  period: {
    ...font(theme, 'semibold'),
    fontSize: 16,
    color: theme.text,
    marginTop: 20,
  },
  remaining: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 6,
    marginTop: 16,
  },
  accounts: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  flex: { flex: 1 },
  balance: {
    ...font(theme, 'bold'),
    fontSize: 18,
    color: theme.text,
    fontVariant: ['tabular-nums' as const],
  },
  negative: { color: theme.danger },
  detail: { ...font(theme, 'medium'), fontSize: 14, color: theme.text },
  sectionHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginTop: 12,
    minHeight: 52,
  },
  title: {
    ...font(theme, 'bold'),
    fontSize: 20,
    color: theme.text,
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  link: { minHeight: 48, justifyContent: 'center' as const },
  action: { ...font(theme, 'bold'), fontSize: 14, color: theme.primary },
  strip: { gap: 12, paddingBottom: 16 },
  card: { paddingVertical: 10 },
  dueRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    paddingVertical: 12,
  },
  dueRowDivided: { borderTopWidth: 1, borderTopColor: theme.border },
  dueName: { ...font(theme, 'medium'), fontSize: 15, color: theme.text, flex: 1 },
  dueDate: { ...font(theme), fontSize: 13, color: theme.textMuted },
  dueAmount: {
    ...font(theme, 'semibold'),
    color: theme.text,
    fontSize: 14,
    maxWidth: '40%',
  },
}));
