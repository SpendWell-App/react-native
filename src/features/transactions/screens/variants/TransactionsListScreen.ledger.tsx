import { useLayoutEffect, useState } from 'react';
import { Pressable, SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TransactionListItem from '../../components/TransactionListItem';
import LedgerFilterSheet from '../../components/LedgerFilterSheet';
import EmptyState from '../../../../components/ui/EmptyState';
import IconSymbol from '../../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useAccountsStore } from '../../../../stores/useAccountsStore';
import { useFilteredTransactions } from '../../hooks/useFilteredTransactions';
import { formatMinor } from '../../../../utils/currency';
import type { DatePreset } from '../../components/LedgerFilterSheet';
import type {
  Transaction,
  TransactionType,
  TransactionsStackScreenProps,
} from '../../../../types';

type Props = TransactionsStackScreenProps<'TransactionsList'>;

const TYPE_LABELS: Record<TransactionType, string> = {
  expense: 'Expense',
  income: 'Income',
  transfer: 'Transfer',
};

const DATE_LABELS: Record<DatePreset, string> = {
  all: 'Any time',
  month: 'This month',
  days30: 'Last 30 days',
  year: 'This year',
};

function rangeFor(preset: DatePreset): { fromIso: string | null } {
  const now = new Date();
  switch (preset) {
    case 'month':
      return { fromIso: new Date(now.getFullYear(), now.getMonth(), 1).toISOString() };
    case 'days30': {
      const from = new Date(now);
      from.setDate(from.getDate() - 30);
      return { fromIso: from.toISOString() };
    }
    case 'year':
      return { fromIso: new Date(now.getFullYear(), 0, 1).toISOString() };
    default:
      return { fromIso: null };
  }
}

function outTotal(transactions: Transaction[]): number {
  return transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + transaction.amountMinor, 0);
}

function TransactionsListScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  // The stack header is hidden below, so the screen owns its top inset.
  const insets = useSafeAreaInsets();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [type, setType] = useState<TransactionType | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const accounts = useAccountsStore((state) => state.accounts);

  const sections = useFilteredTransactions({
    accountId,
    type,
    search,
    fromIso: rangeFor(datePreset).fromIso,
    toIso: null,
  });

  const matches = sections.flatMap((section) => section.data);
  const activeCount =
    (type ? 1 : 0) +
    (accountId ? 1 : 0) +
    (datePreset === 'all' ? 0 : 1) +
    (search.trim() ? 1 : 0);

  function resetHandler() {
    setSearch('');
    setType(null);
    setAccountId(null);
    setDatePreset('all');
  }

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
        <Pressable
          onPress={() => setFiltersOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Search and filter"
          android_ripple={{ color: theme.ripple, borderless: true }}
          style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
        >
          <IconSymbol name="magnify" size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* One row of state, so the list itself starts near the top of the
          screen rather than below a permanent block of controls. */}
      <View style={styles.chipRow}>
        <Pressable
          onPress={() => setFiltersOpen(true)}
          style={({ pressed }) => [styles.filterPill, pressed && styles.pressed]}
        >
          <IconSymbol name="tune-variant" size={14} color={theme.onPrimary} />
          <Text style={styles.filterPillLabel}>Filters</Text>
          {activeCount > 0 ? (
            <Text style={styles.filterCount}>{activeCount}</Text>
          ) : null}
        </Pressable>

        {type ? (
          <Pressable onPress={() => setType(null)} style={styles.activeChip}>
            <Text style={styles.activeChipLabel}>{TYPE_LABELS[type]}</Text>
            <IconSymbol name="close" size={12} color={theme.text} />
          </Pressable>
        ) : null}

        {accountId ? (
          <Pressable onPress={() => setAccountId(null)} style={styles.activeChip}>
            <Text style={styles.activeChipLabel}>
              {accounts.find((account) => account.id === accountId)?.name ??
                'Account'}
            </Text>
            <IconSymbol name="close" size={12} color={theme.text} />
          </Pressable>
        ) : null}

        {datePreset !== 'all' ? (
          <Pressable onPress={() => setDatePreset('all')} style={styles.activeChip}>
            <Text style={styles.activeChipLabel}>{DATE_LABELS[datePreset]}</Text>
            <IconSymbol name="close" size={12} color={theme.text} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryCount}>
          {matches.length} {matches.length === 1 ? 'result' : 'results'}
        </Text>
        <Text style={styles.summaryTotal}>{formatMinor(outTotal(matches))} out</Text>
      </View>

      {sections.length === 0 ? (
        <EmptyState
          title="Nothing matches"
          message="Clear a filter to widen the search."
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionTotal}>
                {formatMinor(outTotal(section.data))}
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <TransactionListItem
              ledger
              transaction={item}
              onPress={() =>
                navigation.navigate('TransactionDetail', { transactionId: item.id })
              }
            />
          )}
        />
      )}

      <LedgerFilterSheet
        visible={filtersOpen}
        type={type}
        accountId={accountId}
        datePreset={datePreset}
        search={search}
        resultCount={matches.length}
        outTotalMinor={outTotal(matches)}
        onChangeType={setType}
        onChangeAccount={setAccountId}
        onChangeDatePreset={setDatePreset}
        onChangeSearch={setSearch}
        onReset={resetHandler}
        onClose={() => setFiltersOpen(false)}
      />
    </View>
  );
}

export default TransactionsListScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center' as const,
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    ...font(theme, 'display'),
    fontSize: 30,
    color: theme.text,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 7,
    paddingHorizontal: 20,
  },
  filterPill: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.primary,
  },
  filterPillLabel: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.onPrimary,
  },
  filterCount: {
    ...font(theme, 'bold'),
    fontSize: 11,
    color: theme.primary,
    backgroundColor: theme.accent,
    borderRadius: 9,
    paddingHorizontal: 6,
    paddingVertical: 1,
    overflow: 'hidden' as const,
  },
  activeChip: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.text,
  },
  activeChipLabel: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.text,
  },
  summary: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    justifyContent: 'space-between' as const,
    marginHorizontal: 20,
    marginTop: 12,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  summaryCount: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
  summaryTotal: {
    ...font(theme, 'semibold'),
    fontSize: 14,
    color: theme.text,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    justifyContent: 'space-between' as const,
    backgroundColor: theme.background,
    paddingTop: 12,
    paddingBottom: 6,
  },
  sectionTitle: {
    ...font(theme, 'semibold'),
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase' as const,
    color: theme.textMuted,
  },
  sectionTotal: {
    ...font(theme, 'semibold'),
    fontSize: 11,
    color: theme.textMuted,
  },
  pressed: {
    opacity: 0.7,
  },
}));
