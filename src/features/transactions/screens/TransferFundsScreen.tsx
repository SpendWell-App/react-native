import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

import { useHeaderHeight } from '@react-navigation/elements';

import AmountInput from '../components/AmountInput';
import Button from '../../../components/ui/Button';
import DateTimeField from '../../../components/ui/DateTimeField';
import FormRow from '../../../components/ui/FormRow';
import TextField from '../../../components/ui/TextField';
import AccountPicker from '../../accounts/components/AccountPicker';
import { CURRENCY } from '../../../constants/currencies';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { useTheme } from '../../../theme/useTheme';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import { parseAmountInput } from '../../../utils/currency';
import type { RootStackScreenProps } from '../../../types';

type Props = RootStackScreenProps<'TransferFunds'>;

function TransferFundsScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const headerHeight = useHeaderHeight();
  const transactionId = route.params?.transactionId;
  const accounts = useAccountsStore((state) => state.accounts);
  const transactions = useTransactionsStore((state) => state.transactions);
  const { addTransaction, updateTransaction } = useTransactionsStore();
  const edited = transactions.find((item) => item.id === transactionId);

  const [fromId, setFromId] = useState<string | null>(edited?.accountId ?? null);
  const [toId, setToId] = useState<string | null>(edited?.toAccountId ?? null);
  const [amount, setAmount] = useState(
    edited ? (edited.amountMinor / 100).toFixed(2) : '',
  );
  const [date, setDate] = useState(edited?.date ?? new Date().toISOString());
  const [title, setTitle] = useState(edited?.title ?? '');
  const [description, setDescription] = useState(edited?.description ?? '');

  const fromAccount = accounts.find((item) => item.id === fromId);
  const toAccount = accounts.find((item) => item.id === toId);
  const amountMinor = parseAmountInput(amount);
  const canSave =
    fromAccount !== undefined &&
    toAccount !== undefined &&
    amountMinor !== null &&
    amountMinor > 0 &&
    title.trim() !== '';

  async function saveHandler() {
    if (!canSave || !fromAccount || !toAccount || amountMinor === null) {
      return;
    }
    const data = {
      type: 'transfer' as const,
      accountId: fromAccount.id,
      toAccountId: toAccount.id,
      amountMinor,
      toAmountMinor: null,
      currencyCode: CURRENCY,
      categoryId: null,
      splits: [],
      title: title.trim(),
      description: description.trim() || null,
      date,
      recurringRuleId: null,
      attachments: edited?.attachments ?? [],
    };
    try {
      if (transactionId) {
        await updateTransaction(transactionId, data);
      } else {
        await addTransaction(data);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save', (error as Error).message);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      // Without the header's height the padding is measured from the wrong
      // origin, so the fields the keyboard covers stay covered.
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <FormRow label="From account">
          <AccountPicker
            value={fromId}
            onChange={(id) => {
              setFromId(id);
              if (id === toId) {
                setToId(null);
              }
            }}
          />
        </FormRow>
        <FormRow label="To account">
          <AccountPicker
            value={toId}
            onChange={setToId}
            excludeId={fromId ?? undefined}
          />
        </FormRow>
        <AmountInput label="Amount (£)" value={amount} onChangeText={setAmount} />
        <DateTimeField label="Date & time" value={date} onChange={setDate} />
        <TextField
          label="Title"
          value={title}
          onChangeText={setTitle}
          placeholder="To savings"
        />
        <TextField
          label="Description (optional)"
          value={description}
          onChangeText={setDescription}
        />
        <Button
          title={transactionId ? 'Save changes' : 'Transfer'}
          onPress={saveHandler}
          disabled={!canSave}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default TransferFundsScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
}));
