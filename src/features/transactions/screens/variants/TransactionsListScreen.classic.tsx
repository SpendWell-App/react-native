import { useLayoutEffect, useState } from 'react';
import { Pressable, SectionList, Text, TextInput, View } from 'react-native';

import TransactionListItem from '../../components/TransactionListItem';
import DateTimeField from '../../../../components/ui/DateTimeField';
import EmptyState from '../../../../components/ui/EmptyState';
import IconSymbol from '../../../../components/ui/IconSymbol';
import SegmentedControl from '../../../../components/ui/SegmentedControl';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useAccountsStore } from '../../../../stores/useAccountsStore';
import { useFilteredTransactions } from '../../hooks/useFilteredTransactions';
import type {
  RootStackNavigationProp,
  TransactionType,
  TransactionsStackScreenProps,
} from '../../../../types';

const TYPE_OPTIONS = [
  { label: 'All', value: 'all' },
  { label: 'Expense', value: 'expense' },
  { label: 'Income', value: 'income' },
  { label: 'Transfer', value: 'transfer' },
];

type Props = TransactionsStackScreenProps<'TransactionsList'>;

function TransactionsListScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState<string | null>(null);
  const [fromIso, setFromIso] = useState<string | null>(null);
  const [toIso, setToIso] = useState<string | null>(null);
  const accounts = useAccountsStore((state) => state.accounts);
  const sections = useFilteredTransactions({
    accountId: accountFilter,
    type: typeFilter === 'all' ? null : (typeFilter as TransactionType),
    search,
    fromIso,
    toIso,
  });
  const rootNavigation = navigation
    .getParent()
    ?.getParent<RootStackNavigationProp>();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: ({ tintColor }) => (
        <Pressable
          onPress={() => rootNavigation?.navigate('ManageTransaction')}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <IconSymbol name="plus" color={tintColor ?? theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, rootNavigation, theme, styles]);

  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        <View style={styles.searchRow}>
          <IconSymbol name="magnify" size={20} color={theme.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search title, description or category"
            placeholderTextColor={theme.textMuted}
          />
          {search ? (
            <Pressable onPress={() => setSearch('')}>
              <IconSymbol name="close-circle" size={18} color={theme.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <SegmentedControl
          options={TYPE_OPTIONS}
          value={typeFilter}
          onChange={setTypeFilter}
        />
        <View style={styles.accountChips}>
          <Pressable
            onPress={() => setAccountFilter(null)}
            style={[styles.chip, accountFilter === null && styles.chipActive]}
          >
            <Text
              style={[
                styles.chipLabel,
                accountFilter === null && styles.chipLabelActive,
              ]}
            >
              All accounts
            </Text>
          </Pressable>
          {accounts.map((account) => (
            <Pressable
              key={account.id}
              onPress={() => setAccountFilter(account.id)}
              style={[
                styles.chip,
                accountFilter === account.id && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipLabel,
                  accountFilter === account.id && styles.chipLabelActive,
                ]}
              >
                {account.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            {fromIso ? (
              <DateTimeField
                label="From"
                mode="date"
                value={fromIso}
                onChange={setFromIso}
              />
            ) : (
              <Pressable
                onPress={() => setFromIso(new Date().toISOString())}
                style={styles.chip}
              >
                <Text style={styles.chipLabel}>From date…</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.dateField}>
            {toIso ? (
              <DateTimeField
                label="To"
                mode="date"
                value={toIso}
                onChange={setToIso}
              />
            ) : (
              <Pressable
                onPress={() => setToIso(new Date().toISOString())}
                style={styles.chip}
              >
                <Text style={styles.chipLabel}>To date…</Text>
              </Pressable>
            )}
          </View>
          {fromIso || toIso ? (
            <Pressable
              onPress={() => {
                setFromIso(null);
                setToIso(null);
              }}
              style={({ pressed }) => [styles.clearDates, pressed && styles.pressed]}
            >
              <IconSymbol name="close-circle" size={20} color={theme.textMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>
      {sections.length === 0 ? (
        <EmptyState
          title="No matching transactions"
          message="Try clearing the search or filters."
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionTitle}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <TransactionListItem
              transaction={item}
              onPress={() =>
                navigation.navigate('TransactionDetail', { transactionId: item.id })
              }
            />
          )}
        />
      )}
    </View>
  );
}

export default TransactionsListScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  filters: {
    padding: 16,
    paddingBottom: 4,
  },
  searchRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.control,
    paddingHorizontal: 10,
    marginBottom: 12,
    gap: 6,
  },
  searchInput: {
    ...font(theme),
    flex: 1,
    paddingVertical: 8,
    fontSize: 15,
    color: theme.text,
  },
  accountChips: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 6,
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
  },
  dateField: {
    flex: 1,
  },
  clearDates: {
    paddingBottom: 8,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionTitle: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 12,
    marginBottom: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    alignSelf: 'flex-start' as const,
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
  pressed: {
    opacity: 0.75,
  },
}));
