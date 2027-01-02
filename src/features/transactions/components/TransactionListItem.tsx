import { Pressable, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { formatDate } from '../../../utils/date';
import { formatMinor } from '../../../utils/currency';
import type { Transaction } from '../../../types';

type TransactionListItemProps = {
  transaction: Transaction;
  ledger?: boolean;
  showDate?: boolean;
  onPress: () => void;
};

function TransactionListItem({
  transaction,
  onPress,
  ledger = false,
  showDate = false,
}: TransactionListItemProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accounts = useAccountsStore((state) => state.accounts);
  const categories = useCategoriesStore((state) => state.categories);

  const account = accounts.find((item) => item.id === transaction.accountId);
  const toAccount = accounts.find((item) => item.id === transaction.toAccountId);
  const category = categories.find((item) => item.id === transaction.categoryId);
  const isSplit = transaction.splits.length > 0;

  let iconName = 'help-circle';
  let iconColor = theme.textMuted;
  let subtitle = account?.name ?? 'Unknown account';
  if (transaction.type === 'transfer') {
    iconName = 'bank-transfer';
    iconColor = theme.transfer;
    subtitle = `${account?.name ?? '?'} → ${toAccount?.name ?? '?'}`;
  } else if (isSplit) {
    iconName = 'call-split';
    iconColor = ledger ? theme.primary : theme.accent;
  } else if (category) {
    iconName = category.iconName;
    iconColor = category.colorHex;
    if (ledger) {
      subtitle = showDate ? category.name : category.name + ' · ' + subtitle;
    }
  }

  const signedAmount =
    transaction.type === 'income'
      ? `+${formatMinor(transaction.amountMinor)}`
      : formatMinor(-transaction.amountMinor);

  return (
    <View style={!ledger && styles.container}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [
          styles.row,
          ledger && styles.ledgerRow,
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            ledger && styles.ledgerIcon,
            { backgroundColor: ledger ? iconColor + '25' : iconColor },
          ]}
        >
          <IconSymbol
            name={iconName}
            size={ledger ? 21 : 18}
            color={ledger ? theme.text : '#FFFFFF'}
          />
        </View>
        <View style={styles.details}>
          <Text
            style={[styles.description, ledger && styles.ledgerTitle]}
            numberOfLines={ledger ? 2 : 1}
          >
            {transaction.title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={ledger ? 2 : 1}>
            {subtitle}
            {showDate ? ' · ' + formatDate(transaction.date) : ''}
            {isSplit ? ` · split ×${transaction.splits.length}` : ''}
          </Text>
        </View>
        <Text
          numberOfLines={ledger ? 1 : undefined}
          adjustsFontSizeToFit={ledger}
          style={[
            styles.amount,
            ledger && styles.ledgerMoney,
            transaction.type === 'income' && styles.amountIncome,
            transaction.type === 'expense' && styles.amountExpense,
          ]}
        >
          {transaction.type === 'transfer'
            ? formatMinor(transaction.amountMinor)
            : signedAmount}
        </Text>
      </Pressable>
    </View>
  );
}

export default TransactionListItem;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    borderRadius: theme.radii.card,
    overflow: 'hidden' as const,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.card,
    padding: 12,
  },
  ledgerRow: {
    backgroundColor: theme.background,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderRadius: 0,
    paddingHorizontal: 0,
    minHeight: 72,
  },
  ledgerTitle: { ...font(theme, 'bold'), fontSize: 16 },
  ledgerMoney: {
    fontVariant: ['tabular-nums' as const],
    fontSize: 16,
    maxWidth: '52%',
    textAlign: 'right' as const,
  },
  pressed: {
    opacity: 0.75,
  },
  ledgerIcon: { width: 42, height: 42, borderRadius: 21 },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginRight: 10,
  },
  details: {
    flex: 1,
    marginRight: 8,
  },
  description: {
    ...font(theme),
    fontSize: 15,
    color: theme.text,
  },
  subtitle: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
  },
  amount: {
    ...font(theme, 'semibold'),
    fontSize: 15,
    color: theme.transfer,
  },
  amountIncome: {
    color: theme.income,
  },
  amountExpense: {
    color: theme.expense,
  },
}));
