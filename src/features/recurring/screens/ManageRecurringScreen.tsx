import { useState } from 'react';
import { Alert, ScrollView, Switch, Text, View } from 'react-native';

import Button from '../../../components/ui/Button';
import DateTimeField from '../../../components/ui/DateTimeField';
import FormRow from '../../../components/ui/FormRow';
import SegmentedControl from '../../../components/ui/SegmentedControl';
import TextField from '../../../components/ui/TextField';
import AccountPicker from '../../accounts/components/AccountPicker';
import CategoryPicker from '../../categories/components/CategoryPicker';
import AmountInput from '../../transactions/components/AmountInput';
import { CURRENCY } from '../../../constants/currencies';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useRecurringStore } from '../../../stores/useRecurringStore';
import { parseAmountInput } from '../../../utils/currency';
import type { Frequency, RecurringKind, RootStackScreenProps } from '../../../types';

const FREQUENCY_OPTIONS: { label: string; value: Frequency }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
];

type Props = RootStackScreenProps<'ManageRecurring'>;

function ManageRecurringScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const recurringId = route.params?.recurringId;
  const accounts = useAccountsStore((state) => state.accounts);
  const rules = useRecurringStore((state) => state.rules);
  const { addRule, updateRule, removeRule } = useRecurringStore();
  const edited = rules.find((rule) => rule.id === recurringId);

  const [name, setName] = useState(edited?.name ?? '');
  const [kind, setKind] = useState<RecurringKind>(edited?.kind ?? 'direct_debit');
  const [type, setType] = useState<'expense' | 'income'>(edited?.type ?? 'expense');
  const [accountId, setAccountId] = useState<string | null>(
    edited?.accountId ?? accounts[0]?.id ?? null,
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    edited?.categoryId ?? null,
  );
  const [amount, setAmount] = useState(
    edited ? (edited.amountMinor / 100).toFixed(2) : '',
  );
  const [frequency, setFrequency] = useState<Frequency>(
    edited?.frequency ?? 'monthly',
  );
  const [interval, setInterval] = useState(String(edited?.interval ?? 1));
  const [nextDueDate, setNextDueDate] = useState(
    edited?.nextDueDate ?? new Date().toISOString(),
  );
  const [hasEndDate, setHasEndDate] = useState(edited?.endDate !== null && edited !== undefined);
  const [endDate, setEndDate] = useState(
    edited?.endDate ?? new Date().toISOString(),
  );

  const account = accounts.find((item) => item.id === accountId);
  const amountMinor = parseAmountInput(amount);
  const intervalValue = parseInt(interval, 10);
  const canSave =
    name.trim() !== '' &&
    account !== undefined &&
    categoryId !== null &&
    amountMinor !== null &&
    amountMinor > 0 &&
    Number.isInteger(intervalValue) &&
    intervalValue >= 1;

  async function saveHandler() {
    if (!canSave || !account || amountMinor === null || !categoryId) {
      return;
    }
    const data = {
      name: name.trim(),
      kind,
      type,
      accountId: account.id,
      categoryId,
      amountMinor,
      currencyCode: CURRENCY,
      frequency,
      interval: intervalValue,
      nextDueDate,
      endDate: kind === 'direct_debit' && hasEndDate ? endDate : null,
      isActive: edited?.isActive ?? true,
    };
    try {
      if (recurringId) {
        await updateRule(recurringId, data);
      } else {
        await addRule(data);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save', (error as Error).message);
    }
  }

  function deleteHandler() {
    if (!recurringId) {
      return;
    }
    Alert.alert('Delete recurring payment?', 'Past transactions are kept.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeRule(recurringId);
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <TextField label="Name" value={name} onChangeText={setName} />
      <SegmentedControl
        options={[
          { label: 'Direct debit', value: 'direct_debit' },
          { label: 'One-off debit', value: 'one_off_debit' },
        ]}
        value={kind}
        onChange={(value) => setKind(value as RecurringKind)}
      />
      <SegmentedControl
        options={[
          { label: 'Expense', value: 'expense' },
          { label: 'Income', value: 'income' },
        ]}
        value={type}
        onChange={(value) => setType(value as 'expense' | 'income')}
      />
      <FormRow label="Account">
        <AccountPicker value={accountId} onChange={setAccountId} />
      </FormRow>
      <FormRow label="Category">
        <CategoryPicker value={categoryId} onChange={setCategoryId} />
      </FormRow>
      <AmountInput label="Amount (£)" value={amount} onChangeText={setAmount} />
      {kind === 'direct_debit' ? (
        <>
          <FormRow label="Frequency">
            <SegmentedControl
              options={FREQUENCY_OPTIONS}
              value={frequency}
              onChange={(value) => setFrequency(value as Frequency)}
            />
          </FormRow>
          <TextField
            label="Every N periods"
            value={interval}
            onChangeText={setInterval}
            keyboardType="number-pad"
            invalid={!Number.isInteger(intervalValue) || intervalValue < 1}
          />
        </>
      ) : null}
      <DateTimeField
        label={kind === 'direct_debit' ? 'Next due' : 'Due'}
        value={nextDueDate}
        onChange={setNextDueDate}
      />
      {kind === 'direct_debit' ? (
        <>
          <View style={styles.endToggle}>
            <Text style={styles.endToggleLabel}>Has an end date</Text>
            <Switch
              value={hasEndDate}
              onValueChange={setHasEndDate}
              trackColor={{ true: theme.primary }}
            />
          </View>
          {hasEndDate ? (
            <DateTimeField label="Ends" value={endDate} onChange={setEndDate} />
          ) : null}
        </>
      ) : null}
      <Button
        title={recurringId ? 'Save changes' : 'Add recurring payment'}
        onPress={saveHandler}
        disabled={!canSave}
      />
      {recurringId ? (
        <Button title="Delete" mode="flat" onPress={deleteHandler} />
      ) : null}
    </ScrollView>
  );
}

export default ManageRecurringScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  endToggle: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 12,
  },
  endToggleLabel: {
    ...font(theme),
    fontSize: 15,
    color: theme.text,
  },
}));
