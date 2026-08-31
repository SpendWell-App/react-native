import { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Button from '../../../../components/ui/Button';
import EmptyState from '../../../../components/ui/EmptyState';
import IconSymbol from '../../../../components/ui/IconSymbol';
import AccountTile from '../../../accounts/components/AccountTile';
import { useAccountBalances } from '../../../accounts/hooks/useAccountBalances';
import { useDueSoon } from '../../../recurring/hooks/useDueSoon';
import TransactionListItem from '../../../transactions/components/TransactionListItem';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useAuthStore } from '../../../../stores/useAuthStore';
import { useSummaryStore } from '../../../../stores/useSummaryStore';
import { useTransactionsStore } from '../../../../stores/useTransactionsStore';
import { formatMinor } from '../../../../utils/currency';
import { formatDate } from '../../../../utils/date';
import type { RootStackNavigationProp, TabScreenProps } from '../../../../types';

type Props = TabScreenProps<'Dashboard'>;

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}

function DashboardScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accountsWithBalance = useAccountBalances().filter(
    (item) => !item.account.isArchived,
  );
  const dueSoon = useDueSoon();
  const transactions = useTransactionsStore((state) => state.transactions);
  const recent = transactions.slice(0, 4);
  const user = useAuthStore((state) => state.user);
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

  // Where a month spent at an even rate would have reached by today. It is the
  // difference between the two bars that answers "am I going too fast".
  const now = new Date();
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  ).getDate();
  const pacePercent = (now.getDate() / daysInMonth) * 100;
  const spentPercent =
    budgetMinor && budgetMinor > 0
      ? Math.min((spentMinor / budgetMinor) * 100, 100)
      : 0;
  const onTrack = spentPercent <= pacePercent;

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
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>{formatDate(now.toISOString())}</Text>
          <Text style={styles.greeting}>
            {greeting()}
            {user ? `, ${user.name.split(' ')[0]}` : ''}
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate('Settings', { screen: 'SettingsHome' })}
          accessibilityRole="button"
          accessibilityLabel="Settings"
          android_ripple={{ color: theme.ripple, borderless: true }}
          style={({ pressed }) => [styles.gear, pressed && styles.pressed]}
        >
          <IconSymbol name="cog-outline" size={19} color={theme.textMuted} />
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>
          Total balance · {accountsWithBalance.length} accounts
        </Text>
        <Text style={[styles.total, totalMinor < 0 && styles.negative]}>
          {formatMinor(totalMinor)}
        </Text>
        {summary ? (
          <View style={styles.pills}>
            <View style={[styles.pill, styles.pillIn]}>
              <IconSymbol name="arrow-up" size={13} color={theme.income} />
              <Text style={[styles.pillLabel, styles.pillLabelIn]}>
                {formatMinor(summary.monthlyIncomeMinor)} in
              </Text>
            </View>
            <View style={styles.pill}>
              <IconSymbol name="arrow-down" size={13} color={theme.text} />
              <Text style={styles.pillLabel}>{formatMinor(spentMinor)} out</Text>
            </View>
          </View>
        ) : null}
      </View>

      {budgetMinor !== null ? (
        <View style={styles.card}>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetAmount}>
              {remainingMinor < 0
                ? `${formatMinor(-remainingMinor)} over`
                : `${formatMinor(remainingMinor)} left`}
            </Text>
            <Text style={styles.budgetOf}>of {formatMinor(budgetMinor)}</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${spentPercent}%` }]} />
            <View style={[styles.pace, { left: `${pacePercent}%` }]} />
          </View>
          <Text style={styles.budgetNote}>
            {onTrack
              ? `On track — day ${now.getDate()} of ${daysInMonth}`
              : `Spending faster than the month — day ${now.getDate()} of ${daysInMonth}`}
          </Text>
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>Accounts</Text>
        <Pressable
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
        <Text style={styles.eyebrow}>Recent</Text>
        <Pressable
          onPress={() =>
            navigation.navigate('Transactions', { screen: 'TransactionsList' })
          }
        >
          <Text style={styles.action}>See all</Text>
        </Pressable>
      </View>
      {recent.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.dueDate}>Nothing yet — add your first transaction.</Text>
        </View>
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
    padding: 20,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 14,
  },
  emptyAction: {
    padding: 24,
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  headerText: {
    gap: 2,
  },
  greeting: {
    ...font(theme, 'display'),
    fontSize: 24,
    color: theme.text,
  },
  gear: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  eyebrow: {
    ...font(theme, 'semibold'),
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase' as const,
    color: theme.textMuted,
  },
  hero: {
    gap: 8,
  },
  total: {
    ...font(theme, 'display'),
    fontSize: 52,
    color: theme.text,
  },
  negative: {
    color: theme.danger,
  },
  pills: {
    flexDirection: 'row' as const,
    gap: 8,
  },
  pill: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  pillIn: {
    backgroundColor: theme.primarySoft,
    borderColor: theme.primarySoft,
  },
  pillLabel: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.text,
  },
  pillLabelIn: {
    color: theme.income,
  },
  card: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.card,
    padding: 16,
    gap: 10,
  },
  budgetRow: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    justifyContent: 'space-between' as const,
  },
  budgetAmount: {
    ...font(theme, 'semibold'),
    fontSize: 15,
    color: theme.text,
  },
  budgetOf: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.border,
    justifyContent: 'center' as const,
  },
  fill: {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 5,
    backgroundColor: theme.primary,
  },
  // The tick a steady month would have reached by today.
  pace: {
    position: 'absolute' as const,
    top: -4,
    bottom: -4,
    width: 2,
    opacity: 0.45,
    backgroundColor: theme.text,
  },
  budgetNote: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
  },
  sectionHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  action: {
    ...font(theme, 'semibold'),
    fontSize: 12,
    color: theme.primary,
  },
  strip: {
    flexDirection: 'row' as const,
    gap: 10,
    paddingRight: 20,
  },
  dueRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    paddingVertical: 4,
  },
  dueRowDivided: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: 12,
  },
  dueName: {
    ...font(theme, 'semibold'),
    flex: 1,
    fontSize: 14,
    color: theme.text,
  },
  dueDate: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
  },
  dueAmount: {
    ...font(theme, 'semibold'),
    fontSize: 14,
    color: theme.text,
  },
  pressed: {
    opacity: 0.7,
  },
}));
