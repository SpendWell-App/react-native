import { useLayoutEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';

import AmountKeypad from '../../components/AmountKeypad';
import ReceiptPicker from '../../components/ReceiptPicker';
import SplitEditor, { splitsTotalMinor } from '../../components/SplitEditor';
import type { SplitDraft } from '../../components/SplitRow';
import Button from '../../../../components/ui/Button';
import DateTimeField from '../../../../components/ui/DateTimeField';
import FormRow from '../../../../components/ui/FormRow';
import TextField from '../../../../components/ui/TextField';
import AccountPicker from '../../../accounts/components/AccountPicker';
import CategoryPicker from '../../../categories/components/CategoryPicker';
import { CURRENCY } from '../../../../constants/currencies';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useAccountsStore } from '../../../../stores/useAccountsStore';
import { useTransactionsStore } from '../../../../stores/useTransactionsStore';
import { formatMinor, parseAmountInput } from '../../../../utils/currency';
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
  // Open on a new entry, because the amount is the first thing anyone types.
  const [keypadOpen, setKeypadOpen] = useState(transactionId === undefined);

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

  useLayoutEffect(() => {
    navigation.setOptions({
      title: transactionId ? 'Edit entry' : 'New entry',
    });
  }, [navigation, transactionId]);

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
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.toggle}>
          <Pressable
            onPress={() => setType('expense')}
            style={[styles.toggleOption, type === 'expense' && styles.toggleActive]}
          >
            <Text
              style={[
                styles.toggleLabel,
                type === 'expense' && styles.toggleLabelActive,
              ]}
            >
              Expense
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setType('income')}
            style={[styles.toggleOption, type === 'income' && styles.toggleActive]}
          >
            <Text
              style={[
                styles.toggleLabel,
                type === 'income' && styles.toggleLabelActive,
              ]}
            >
              Income
            </Text>
          </Pressable>
        </View>

        {/* The amount is the screen, not a field in it. */}
        <Pressable
          onPress={() => setKeypadOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Edit amount"
          style={styles.amountArea}
        >
          <Text
            style={[
              styles.amount,
              amountMinor === null && styles.amountEmpty,
              type === 'income' && amountMinor !== null && styles.amountIncome,
            ]}
          >
            {amountMinor === null ? formatMinor(0) : formatMinor(amountMinor)}
          </Text>
          <Text style={styles.amountHint}>
            {keypadOpen ? 'Tap Done when finished' : 'Tap to edit'}
          </Text>
        </Pressable>

        <TextField
          label="Title"
          value={title}
          onChangeText={setTitle}
          placeholder="Lunch"
        />
        <FormRow label="Account">
          <AccountPicker value={accountId} onChange={setAccountId} />
        </FormRow>
        <DateTimeField label="Date & time" value={date} onChange={setDate} />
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
          title={transactionId ? 'Save changes' : 'Add entry'}
          onPress={saveHandler}
          disabled={!canSave || saving}
        />
      </ScrollView>

      {keypadOpen ? (
        <AmountKeypad
          value={amount}
          onChange={setAmount}
          onDone={() => setKeypadOpen(false)}
        />
      ) : null}
    </View>
  );
}

export default ManageTransactionScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  toggle: {
    flexDirection: 'row' as const,
    gap: 3,
    padding: 3,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.border,
  },
  toggleOption: {
    flex: 1,
    alignItems: 'center' as const,
    paddingVertical: 9,
    borderRadius: theme.radii.pill,
  },
  toggleActive: {
    backgroundColor: theme.surface,
  },
  toggleLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
  toggleLabelActive: {
    ...font(theme, 'bold'),
    color: theme.text,
  },
  amountArea: {
    alignItems: 'center' as const,
    gap: 6,
    paddingVertical: 24,
  },
  amount: {
    ...font(theme, 'display'),
    fontSize: 56,
    color: theme.text,
  },
  amountEmpty: {
    color: theme.textMuted,
  },
  amountIncome: {
    color: theme.income,
  },
  amountHint: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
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
