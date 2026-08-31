import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { formatMinor } from '../../../utils/currency';
import type { TransactionType } from '../../../types';

export type DatePreset = 'all' | 'month' | 'days30' | 'year';

const TYPES: { label: string; value: TransactionType | null }[] = [
  { label: 'All', value: null },
  { label: 'Expense', value: 'expense' },
  { label: 'Income', value: 'income' },
  { label: 'Transfer', value: 'transfer' },
];

const DATES: { label: string; value: DatePreset }[] = [
  { label: 'Any time', value: 'all' },
  { label: 'This month', value: 'month' },
  { label: 'Last 30 days', value: 'days30' },
  { label: 'This year', value: 'year' },
];

type LedgerFilterSheetProps = {
  visible: boolean;
  type: TransactionType | null;
  accountId: string | null;
  datePreset: DatePreset;
  search: string;
  resultCount: number;
  outTotalMinor: number;
  onChangeType: (type: TransactionType | null) => void;
  onChangeAccount: (accountId: string | null) => void;
  onChangeDatePreset: (preset: DatePreset) => void;
  onChangeSearch: (search: string) => void;
  onReset: () => void;
  onClose: () => void;
};

// Everything that used to sit permanently above the list. Results update
// underneath as each control is touched, so the button at the bottom confirms
// rather than applies.
function LedgerFilterSheet({
  visible,
  type,
  accountId,
  datePreset,
  search,
  resultCount,
  outTotalMinor,
  onChangeType,
  onChangeAccount,
  onChangeDatePreset,
  onChangeSearch,
  onReset,
  onClose,
}: LedgerFilterSheetProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accounts = useAccountsStore((state) => state.accounts);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.grabber} />

        <View style={styles.header}>
          <Pressable onPress={onReset} hitSlop={8}>
            <Text style={styles.reset}>Reset</Text>
          </Pressable>
          <Text style={styles.title}>Filters</Text>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close filters"
            style={styles.close}
          >
            <IconSymbol name="close" size={16} color={theme.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.eyebrow}>Search</Text>
          <View style={styles.searchRow}>
            <IconSymbol name="magnify" size={17} color={theme.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={onChangeSearch}
              placeholder="Title, note or category"
              placeholderTextColor={theme.textMuted}
            />
            {search ? (
              <Pressable onPress={() => onChangeSearch('')} hitSlop={8}>
                <IconSymbol name="close-circle" size={17} color={theme.textMuted} />
              </Pressable>
            ) : null}
          </View>

          <Text style={styles.eyebrow}>Type</Text>
          <View style={styles.chips}>
            {TYPES.map((option) => (
              <Pressable
                key={option.label}
                onPress={() => onChangeType(option.value)}
                style={[styles.chip, option.value === type && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipLabel,
                    option.value === type && styles.chipLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.eyebrow}>Accounts</Text>
          <View style={styles.chips}>
            <Pressable
              onPress={() => onChangeAccount(null)}
              style={[styles.chip, accountId === null && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipLabel,
                  accountId === null && styles.chipLabelActive,
                ]}
              >
                All accounts
              </Text>
            </Pressable>
            {accounts.map((account) => (
              <Pressable
                key={account.id}
                onPress={() => onChangeAccount(account.id)}
                style={[styles.chip, accountId === account.id && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipLabel,
                    accountId === account.id && styles.chipLabelActive,
                  ]}
                >
                  {account.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.eyebrow}>Date</Text>
          <View style={styles.chips}>
            {DATES.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => onChangeDatePreset(option.value)}
                style={[
                  styles.chip,
                  option.value === datePreset && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipLabel,
                    option.value === datePreset && styles.chipLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <Pressable
          onPress={onClose}
          android_ripple={{ color: theme.ripple }}
          style={({ pressed }) => [styles.confirm, pressed && styles.pressed]}
        >
          <Text style={styles.confirmLabel}>
            Show {resultCount} {resultCount === 1 ? 'result' : 'results'}
          </Text>
          <Text style={styles.confirmTotal}>{formatMinor(outTotalMinor)} out</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

export default LedgerFilterSheet;

const themedStyles = makeThemedStyles((theme) => ({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 16, 12, 0.45)',
  },
  sheet: {
    maxHeight: '82%',
    backgroundColor: theme.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  grabber: {
    alignSelf: 'center' as const,
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.border,
    marginTop: 9,
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingVertical: 12,
  },
  title: {
    ...font(theme, 'display'),
    fontSize: 22,
    color: theme.text,
  },
  reset: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
  },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  body: {
    gap: 9,
    paddingBottom: 16,
  },
  eyebrow: {
    ...font(theme, 'semibold'),
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase' as const,
    color: theme.textMuted,
    marginTop: 8,
  },
  searchRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 4,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.field,
  },
  searchInput: {
    ...font(theme),
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.text,
  },
  chips: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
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
    color: theme.textMuted,
  },
  chipLabelActive: {
    ...font(theme, 'semibold'),
    color: theme.onPrimary,
  },
  confirm: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 9,
    paddingVertical: 16,
    borderRadius: theme.radii.control,
    backgroundColor: theme.primary,
  },
  confirmLabel: {
    ...font(theme, 'bold'),
    fontSize: 16,
    color: theme.onPrimary,
  },
  confirmTotal: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.onPrimary,
    opacity: 0.75,
  },
  pressed: {
    opacity: 0.75,
  },
}));
