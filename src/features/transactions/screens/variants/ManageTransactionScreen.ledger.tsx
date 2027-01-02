import { useLayoutEffect, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';

import AmountKeypad from '../../components/AmountKeypad';
import ReceiptPicker from '../../components/ReceiptPicker';
import SplitEditor, { splitsTotalMinor } from '../../components/SplitEditor';
import type { SplitDraft } from '../../components/SplitRow';
import Button from '../../../../components/ui/Button';
import DateTimeField from '../../../../components/ui/DateTimeField';
import MoneyHeading from '../../../../components/ui/MoneyHeading';
import IconSymbol from '../../../../components/ui/IconSymbol';
import AccountPicker from '../../../accounts/components/AccountPicker';
import CategoryShortcuts from '../../../categories/components/CategoryShortcuts';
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
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const transactionId = route.params?.transactionId;
  const accounts = useAccountsStore((state) => state.accounts);
  const transactions = useTransactionsStore((state) => state.transactions);
  const addTransaction = useTransactionsStore((state) => state.addTransaction);
  const updateTransaction = useTransactionsStore((state) => state.updateTransaction);
  const edited = transactions.find((item) => item.id === transactionId);

  const [type, setType] = useState<'expense' | 'income'>(
    edited && edited.type !== 'transfer' ? edited.type : 'expense',
  );
  const [amount, setAmount] = useState(
    edited ? (edited.amountMinor / 100).toFixed(2) : '',
  );
  const [accountId, setAccountId] = useState<string | null>(
    edited?.accountId ?? accounts.find((item) => !item.isArchived)?.id ?? null,
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    edited?.categoryId ?? null,
  );
  const [splitEnabled, setIsSplit] = useState((edited?.splits.length ?? 0) > 0);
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

  const [accountsOpen, setAccountsOpen] = useState(false);
  const [receiptsOpen, setReceiptsOpen] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const amountMinor = parseAmountInput(amount);
  const account = accounts.find((item) => item.id === accountId);
  // Keep the split draft when switching tabs, but only apply it to expenses.
  const isSplit = type === 'expense' && splitEnabled;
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
    Keyboard.dismiss();
    setAttempted(true);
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
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}
      style={[styles.screen, { paddingBottom: insets.bottom }]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.toggle}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: type === 'expense' }}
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
            accessibilityRole="button"
            accessibilityState={{ selected: type === 'income' }}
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

        <Pressable
          onPress={() => {
            Keyboard.dismiss();
            setKeypadOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={'Edit amount, ' + formatMinor(amountMinor ?? 0)}
          style={styles.amountArea}
        >
          <MoneyHeading
            amountMinor={amountMinor ?? 0}
            size={52}
            color={
              amountMinor === null
                ? theme.textMuted
                : type === 'income'
                  ? theme.income
                  : theme.text
            }
          />
          <Text style={styles.amountHint}>
            {keypadOpen ? 'Tap Done when finished' : 'Edit amount'}
          </Text>
        </Pressable>

        {attempted && !amountMinor && (
          <Text style={styles.error}>Enter an amount above £0.00.</Text>
        )}
        {!isSplit && (
          <CategoryShortcuts value={categoryId} onChange={setCategoryId} />
        )}
        <View style={styles.field}>
          <IconSymbol name="format-align-left" size={19} color={theme.textMuted} />
          <Text style={styles.label}>Title</Text>
          <TextInput
            accessibilityLabel="Title"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            onFocus={() => setKeypadOpen(false)}
            placeholder="Lunch"
            placeholderTextColor={theme.textMuted}
          />
        </View>
        {attempted && !title.trim() && (
          <Text style={styles.error}>Enter a title.</Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: accountsOpen }}
          style={styles.field}
          onPress={() => setAccountsOpen(!accountsOpen)}
        >
          <IconSymbol name="wallet-outline" size={19} color={theme.textMuted} />
          <Text style={styles.label}>Account</Text>
          <Text style={styles.input}>{account?.name ?? 'Select account'}</Text>
          <IconSymbol
            name={accountsOpen ? 'chevron-up' : 'chevron-right'}
            size={18}
          />
        </Pressable>
        {accountsOpen && (
          <AccountPicker
            value={accountId}
            onChange={(id) => {
              setAccountId(id);
              setAccountsOpen(false);
            }}
          />
        )}
        {attempted && !account && (
          <Text style={styles.error}>Choose an account.</Text>
        )}
        <DateTimeField inline label="Date & time" value={date} onChange={setDate} />
        {type === 'expense' ? (
          <View style={styles.field}>
            <IconSymbol name="call-split" size={19} color={theme.textMuted} />
            <Text style={styles.splitToggleLabel}>Split across categories</Text>
            <Switch
              accessibilityLabel="Split across categories"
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

        {isSplit && (
          <>
            <SplitEditor
              splits={splits}
              onChange={setSplits}
              totalMinor={amountMinor}
            />
            {attempted &&
              (!splits.length || splits.some((split) => !split.categoryId)) && (
                <Text style={styles.error}>Choose a category for each split.</Text>
              )}
          </>
        )}
        <View style={styles.field}>
          <IconSymbol name="note-edit-outline" size={19} color={theme.textMuted} />
          <Text style={styles.label}>Description</Text>
          <TextInput
            accessibilityLabel="Description"
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            onFocus={() => setKeypadOpen(false)}
            placeholder="Add note"
            placeholderTextColor={theme.primary}
          />
        </View>
        <Pressable
          style={styles.field}
          accessibilityRole="button"
          accessibilityState={{ expanded: receiptsOpen }}
          onPress={() => setReceiptsOpen(!receiptsOpen)}
        >
          <IconSymbol name="paperclip" size={19} color={theme.textMuted} />
          <Text style={styles.label}>Receipts</Text>
          <Text style={[styles.input, styles.action]}>
            {receiptsOpen
              ? 'Close'
              : receipts.length
                ? receipts.length + ' attached'
                : 'Attach'}
          </Text>
        </Pressable>
        {receiptsOpen && <ReceiptPicker receipts={receipts} onChange={setReceipts} />}
      </ScrollView>

      {keypadOpen ? (
        <AmountKeypad
          value={amount}
          onChange={setAmount}
          onDone={() => setKeypadOpen(false)}
        />
      ) : (
        <View style={styles.save}>
          <Button
            title={transactionId ? 'Save changes' : 'Add ' + type}
            onPress={saveHandler}
            disabled={saving}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

export default ManageTransactionScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center' as const,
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
    minHeight: 48,
    justifyContent: 'center' as const,
    borderRadius: theme.radii.pill,
  },
  toggleActive: {
    backgroundColor: theme.primary,
  },
  toggleLabel: {
    ...font(theme),
    fontSize: 15,
    color: theme.textMuted,
  },
  toggleLabelActive: {
    ...font(theme, 'bold'),
    color: theme.onPrimary,
  },
  amountArea: {
    alignItems: 'center' as const,
    gap: 6,
    paddingVertical: 14,
    marginVertical: 16,
    backgroundColor: theme.primarySoft,
    borderRadius: theme.radii.card,
  },
  amountHint: {
    ...font(theme),
    fontSize: 14,
    color: theme.primary,
  },

  field: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    minHeight: 54,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  label: { ...font(theme), fontSize: 15, color: theme.textMuted },
  input: {
    ...font(theme, 'semibold'),
    fontSize: 15,
    color: theme.text,
    textAlign: 'right' as const,
    flex: 1,
    paddingVertical: 12,
  },
  splitToggleLabel: { ...font(theme), fontSize: 15, color: theme.textMuted, flex: 1 },
  action: { color: theme.primary },
  save: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center' as const,
  },
  error: {
    ...font(theme, 'medium'),
    color: theme.danger,
    fontSize: 14,
    marginVertical: 6,
  },
}));
