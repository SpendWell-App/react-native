import { useState } from 'react';
import { Alert, ScrollView, Switch, Text, View } from 'react-native';

import AmountInput from '../../components/AmountInput';
import ReceiptPicker from '../../components/ReceiptPicker';
import SplitEditor, { splitsTotalMinor } from '../../components/SplitEditor';
import type { SplitDraft } from '../../components/SplitRow';
import Button from '../../../../components/ui/Button';
import DateTimeField from '../../../../components/ui/DateTimeField';
import FormRow from '../../../../components/ui/FormRow';
import SegmentedControl from '../../../../components/ui/SegmentedControl';
import TextField from '../../../../components/ui/TextField';
import AccountPicker from '../../../accounts/components/AccountPicker';
import CategoryPicker from '../../../categories/components/CategoryPicker';
import { CURRENCY } from '../../../../constants/currencies';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useAccountsStore } from '../../../../stores/useAccountsStore';
import { useTransactionsStore } from '../../../../stores/useTransactionsStore';
import { parseAmountInput } from '../../../../utils/currency';
import { newId } from '../../../../utils/id';
import { reportError } from '../../../../utils/reporting';
import { saveReceipts, toReceiptDrafts } from '../../utils/receipts';
import type { ReceiptDraft } from '../../utils/receipts';
import type { RootStackScreenProps, Split } from '../../../../types';

type Props = RootStackScreenProps<'ManageTransaction'>;

function ManageTransactionScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const transactionId = route.params?.transactionId;
  const accounts = useAccountsStore((state) => state.accounts);
  const transactions = useTransactionsStore((state) => state.transactions);
  const { addTransaction, updateTransaction } = useTransactionsStore();
  const edited = transactions.find((item) => item.id === transactionId);

  const [type, setType] = useState<'expense' | 'income'>(
    edited && edited.type !== 'transfer' ? edited.type : 'expense',
  );
  const [amount, setAmount] = useState(
    edited ? (edited.amountMinor / 100).toFixed(2) : '',
  );
  const [accountId, setAccountId] = useState<string | null>(
    edited?.accountId ?? accounts[0]?.id ?? null,
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    edited?.categoryId ?? null,
  );
  const [isSplit, setIsSplit] = useState((edited?.splits.length ?? 0) > 0);
  const [splits, setSplits] = useState<SplitDraft[]>(
    edited?.splits.map((split) => ({
      id: split.id,
      categoryId: split.categoryId,
      amount: (split.amountMinor / 100).toFixed(2),
      note: split.note ?? '',
    })) ?? [],
  );
  const [date, setDate] = useState(edited?.date ?? new Date().toISOString());
  const [title, setTitle] = useState(edited?.title ?? '');
  const [description, setDescription] = useState(edited?.description ?? '');
  const [receipts, setReceipts] = useState<ReceiptDraft[]>(
    toReceiptDrafts(edited?.attachments ?? []),
  );
  const [saving, setSaving] = useState(false);

  const amountMinor = parseAmountInput(amount);
  const account = accounts.find((item) => item.id === accountId);
  const splitsAssigned = splitsTotalMinor(splits);
  const splitsValid =
    !isSplit ||
    (splits.length > 0 &&
      splits.every((split) => split.categoryId !== null) &&
      splitsAssigned !== null &&
      splitsAssigned === amountMinor);
  const canSave =
    amountMinor !== null &&
    amountMinor > 0 &&
    account !== undefined &&
    title.trim() !== '' &&
    splitsValid;

  async function saveHandler() {
    if (!canSave || !account || amountMinor === null) {
      return;
    }
    const splitData: Split[] = isSplit
      ? splits.map((split) => ({
          id: split.id,
          categoryId: split.categoryId as string,
          amountMinor: parseAmountInput(split.amount) as number,
          note: split.note.trim() || null,
        }))
      : [];
    setSaving(true);
    try {
      const data = {
        type,
        accountId: account.id,
        toAccountId: null,
        amountMinor,
        toAmountMinor: null,
        currencyCode: CURRENCY,
        categoryId: isSplit ? null : categoryId,
        splits: splitData,
        title: title.trim(),
        description: description.trim() || null,
        date,
        recurringRuleId: edited?.recurringRuleId ?? null,
        attachments: await saveReceipts(receipts),
      };
      if (transactionId) {
        await updateTransaction(transactionId, data);
      } else {
        await addTransaction(data);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save', reportError(error, 'transaction.save'));
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SegmentedControl
        options={[
          { label: 'Expense', value: 'expense' },
          { label: 'Income', value: 'income' },
        ]}
        value={type}
        onChange={(value) => setType(value as 'expense' | 'income')}
      />
      <AmountInput label="Amount (£)" value={amount} onChangeText={setAmount} />
      <FormRow label="Account">
        <AccountPicker value={accountId} onChange={setAccountId} />
      </FormRow>
      <DateTimeField label="Date & time" value={date} onChange={setDate} />
      <TextField label="Title" value={title} onChangeText={setTitle} placeholder="Lunch" />
      <TextField
        label="Description (optional)"
        value={description}
        onChangeText={setDescription}
      />
      {type === 'expense' ? (
        <View style={styles.splitToggle}>
          <Text style={styles.splitToggleLabel}>Split across categories</Text>
          <Switch
            value={isSplit}
            onValueChange={(value) => {
              setIsSplit(value);
              if (value && splits.length === 0) {
                setSplits([{ id: newId(), categoryId, amount: '', note: '' }]);
              }
            }}
            trackColor={{ true: theme.primary }}
          />
        </View>
      ) : null}
      {isSplit && type === 'expense' ? (
        <SplitEditor splits={splits} onChange={setSplits} totalMinor={amountMinor} />
      ) : (
        <FormRow label="Category">
          <CategoryPicker value={categoryId} onChange={setCategoryId} />
        </FormRow>
      )}
      <FormRow label="Receipts">
        <ReceiptPicker receipts={receipts} onChange={setReceipts} />
      </FormRow>
      <Button
        title={transactionId ? 'Save changes' : 'Add transaction'}
        onPress={saveHandler}
        disabled={!canSave || saving}
      />
    </ScrollView>
  );
}

export default ManageTransactionScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  splitToggle: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 12,
  },
  splitToggleLabel: {
    ...font(theme),
    fontSize: 15,
    color: theme.text,
  },
}));
