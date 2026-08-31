import { Pressable, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { formatMinor } from '../../../utils/currency';
import type { Transaction } from '../../../types';

type TransactionListItemProps = {
  transaction: Transaction;
  onPress: () => void;
};

function TransactionListItem({ transaction, onPress }: TransactionListItemProps) {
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
    iconColor = theme.accent;
  } else if (category) {
    iconName = category.iconName;
    iconColor = category.colorHex;
  }

  const signedAmount =
    transaction.type === 'income'
      ? `+${formatMinor(transaction.amountMinor)}`
      : formatMinor(-transaction.amountMinor);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={[styles.iconCircle, { backgroundColor: iconColor }]}>
          <IconSymbol name={iconName} size={18} color="#FFFFFF" />
        </View>
        <View style={styles.details}>
          <Text style={styles.description} numberOfLines={1}>
            {transaction.title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
            {isSplit ? ` · split ×${transaction.splits.length}` : ''}
          </Text>
        </View>
        <Text
          style={[
            styles.amount,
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
  pressed: {
    opacity: 0.75,
  },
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
