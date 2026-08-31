import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import BudgetVsActualList from '../../components/BudgetVsActualList';
import CategoryDonut from '../../components/CategoryDonut';
import MonthlyTrendBar from '../../components/MonthlyTrendBar';
import Card from '../../../../components/ui/Card';
import EmptyState from '../../../../components/ui/EmptyState';
import SegmentedControl from '../../../../components/ui/SegmentedControl';
import CategoryPicker from '../../../categories/components/CategoryPicker';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useAccountsStore } from '../../../../stores/useAccountsStore';
import { useAnalyticsData } from '../../hooks/useAnalyticsData';
import { formatMinor } from '../../../../utils/currency';

const RANGE_OPTIONS = [
  { label: 'This month', value: 'month' },
  { label: '3 months', value: 'quarter' },
  { label: 'This year', value: 'year' },
  { label: 'All', value: 'all' },
];

function rangeStart(range: string): string | null {
  const now = new Date();
  switch (range) {
    case 'month':
      return new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1)).toISOString();
    case 'quarter':
      return new Date(Date.UTC(now.getFullYear(), now.getMonth() - 2, 1)).toISOString();
    case 'year':
      return new Date(Date.UTC(now.getFullYear(), 0, 1)).toISOString();
    default:
      return null;
  }
}

function AnalyticsScreen() {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accounts = useAccountsStore((state) => state.accounts);

  const [range, setRange] = useState('month');
  // Empty selection = all accounts.
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [focusCategoryId, setFocusCategoryId] = useState<string | null>(null);

  const data = useAnalyticsData(selectedAccountIds, focusCategoryId, rangeStart(range));

  function toggleAccountHandler(accountId: string) {
    setSelectedAccountIds((selected) =>
      selected.includes(accountId)
        ? selected.filter((id) => id !== accountId)
        : [...selected, accountId],
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SegmentedControl options={RANGE_OPTIONS} value={range} onChange={setRange} />

      <Text style={styles.filterLabel}>Accounts (tap to combine)</Text>
      <View style={styles.chips}>
        <Pressable
          onPress={() => setSelectedAccountIds([])}
          style={[
            styles.chip,
            selectedAccountIds.length === 0 && styles.chipActive,
          ]}
        >
          <Text
            style={[
              styles.chipLabel,
              selectedAccountIds.length === 0 && styles.chipLabelActive,
            ]}
          >
            All accounts
          </Text>
        </Pressable>
        {accounts.map((account) => {
          const selected = selectedAccountIds.includes(account.id);
          return (
            <Pressable
              key={account.id}
              onPress={() => toggleAccountHandler(account.id)}
              style={[styles.chip, selected && styles.chipActive]}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelActive]}>
                {account.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.filterLabel}>Category focus</Text>
      <View style={styles.chips}>
        <Pressable
          onPress={() => setFocusCategoryId(null)}
          style={[styles.chip, focusCategoryId === null && styles.chipActive]}
        >
          <Text
            style={[
              styles.chipLabel,
              focusCategoryId === null && styles.chipLabelActive,
            ]}
          >
            All categories
          </Text>
        </Pressable>
      </View>
      <CategoryPicker
        value={focusCategoryId}
        onChange={(categoryId) =>
          setFocusCategoryId(categoryId === focusCategoryId ? null : categoryId)
        }
      />

      <Text style={styles.sectionTitle}>
        {focusCategoryId ? 'Breakdown of selected category' : 'Spending by category'}
      </Text>
      <Card>
        {data.donutTotals.length === 0 ? (
          <EmptyState title="No spending in this range" />
        ) : (
          <CategoryDonut totals={data.donutTotals} />
        )}
      </Card>

      <Text style={styles.sectionTitle}>Income vs expense (6 months)</Text>
      <Card>
        <MonthlyTrendBar trend={data.monthlyTrend} />
      </Card>

      <Text style={styles.sectionTitle}>Spending by account</Text>
      <Card>
        {data.accountTotals.length === 0 ? (
          <EmptyState title="No spending in this range" />
        ) : (
          data.accountTotals.map(({ account, totalMinor }) => (
            <View key={account.id} style={styles.accountRow}>
              <Text style={styles.accountName}>{account.name}</Text>
              <Text style={styles.accountAmount}>{formatMinor(totalMinor)}</Text>
            </View>
          ))
        )}
      </Card>

      <Text style={styles.sectionTitle}>Budgets this month</Text>
      <Card>
        {data.budgetRows.length === 0 ? (
          <EmptyState
            title="No budgets set"
            message="Add a monthly budget to a category to track it here."
          />
        ) : (
          <BudgetVsActualList rows={data.budgetRows} />
        )}
      </Card>
    </ScrollView>
  );
}

export default AnalyticsScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  filterLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 6,
  },
  chips: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 6,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  chipLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.text,
  },
  chipLabelActive: {
    color: theme.onPrimary,
  },
  sectionTitle: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 12,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
  },
  accountRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    paddingVertical: 4,
  },
  accountName: {
    ...font(theme),
    fontSize: 14,
    color: theme.text,
  },
  accountAmount: {
    ...font(theme, 'semibold'),
    fontSize: 14,
    color: theme.text,
  },
}));
