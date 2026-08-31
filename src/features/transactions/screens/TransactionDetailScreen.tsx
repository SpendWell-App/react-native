import { useLayoutEffect } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import AttachmentSection from '../components/AttachmentSection';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import { formatMinor } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/date';
import type {
  RootStackNavigationProp,
  TransactionsStackScreenProps,
} from '../../../types';

type Props = TransactionsStackScreenProps<'TransactionDetail'>;

function TransactionDetailScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const { transactionId } = route.params;
  const transaction = useTransactionsStore((state) =>
    state.transactions.find((item) => item.id === transactionId),
  );
  const removeTransaction = useTransactionsStore((state) => state.removeTransaction);
  const accounts = useAccountsStore((state) => state.accounts);
  const categories = useCategoriesStore((state) => state.categories);
  const rootNavigation = navigation
    .getParent()
    ?.getParent<RootStackNavigationProp>();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: ({ tintColor }) => (
        <Pressable
          onPress={() => {
            if (!transaction) {
              return;
            }
            if (transaction.type === 'transfer') {
              rootNavigation?.navigate('TransferFunds', { transactionId });
            } else {
              rootNavigation?.navigate('ManageTransaction', { transactionId });
            }
          }}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <IconSymbol name="pencil" color={tintColor ?? theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, rootNavigation, transaction, transactionId, theme, styles]);

  if (!transaction) {
    return <EmptyState title="Transaction not found" />;
  }

  const account = accounts.find((item) => item.id === transaction.accountId);
  const toAccount = accounts.find((item) => item.id === transaction.toAccountId);

  function categoryName(categoryId: string | null): string {
    const category = categories.find((item) => item.id === categoryId);
    if (!category) {
      return 'Uncategorized';
    }
    const parent = categories.find((item) => item.id === category.parentId);
    return parent ? `${parent.name} › ${category.name}` : category.name;
  }

  function deleteHandler() {
    Alert.alert('Delete transaction?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeTransaction(transactionId);
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.amount}>{formatMinor(transaction.amountMinor)}</Text>
        <Text style={styles.title}>{transaction.title}</Text>
        {transaction.description ? (
          <Text style={styles.description}>{transaction.description}</Text>
        ) : null}
        <Text style={styles.meta}>
          {transaction.type} · {formatDateTime(transaction.date)}
        </Text>
        {transaction.recurringRuleId ? (
          <Text style={styles.meta}>Created by a recurring rule</Text>
        ) : null}
      </Card>
      <Card>
        <Text style={styles.label}>Account</Text>
        <Text style={styles.value}>{account?.name ?? 'Unknown'}</Text>
        {transaction.type === 'transfer' ? (
          <>
            <Text style={styles.label}>To account</Text>
            <Text style={styles.value}>{toAccount?.name ?? 'Unknown'}</Text>
          </>
        ) : null}
      </Card>
      {transaction.type !== 'transfer' ? (
        <Card>
          <Text style={styles.label}>
            {transaction.splits.length > 0 ? 'Split categories' : 'Category'}
          </Text>
          {transaction.splits.length > 0 ? (
            transaction.splits.map((split) => (
              <View key={split.id} style={styles.splitRow}>
                <Text style={styles.value}>{categoryName(split.categoryId)}</Text>
                <Text style={styles.splitAmount}>
                  {formatMinor(split.amountMinor)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.value}>{categoryName(transaction.categoryId)}</Text>
          )}
        </Card>
      ) : null}
      <Card>
        <Text style={styles.label}>Invoices</Text>
        <AttachmentSection transaction={transaction} />
      </Card>
      <Button title="Delete transaction" mode="flat" onPress={deleteHandler} />
    </ScrollView>
  );
}

export default TransactionDetailScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
  },
  amount: {
    ...font(theme, 'bold'),
    fontSize: 28,
    color: theme.text,
  },
  title: {
    ...font(theme, 'semibold'),
    fontSize: 16,
    color: theme.text,
    marginTop: 4,
  },
  description: {
    ...font(theme),
    fontSize: 15,
    color: theme.textMuted,
    marginTop: 4,
  },
  meta: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 4,
    textTransform: 'capitalize' as const,
  },
  label: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
    marginTop: 6,
  },
  value: {
    ...font(theme),
    fontSize: 15,
    color: theme.text,
  },
  splitRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    marginTop: 2,
  },
  splitAmount: {
    ...font(theme, 'semibold'),
    fontSize: 15,
    color: theme.text,
  },
  pressed: {
    opacity: 0.75,
  },
}));
