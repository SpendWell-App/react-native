import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

import Button from '../../../components/ui/Button';
import FormRow from '../../../components/ui/FormRow';
import SegmentedControl from '../../../components/ui/SegmentedControl';
import TextField from '../../../components/ui/TextField';
import AccountIconPicker from '../components/AccountIconPicker';
import ColorPicker from '../../categories/components/ColorPicker';
import { PALETTE } from '../../../constants/colors';
import { CURRENCY } from '../../../constants/currencies';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { useTheme } from '../../../theme/useTheme';
import { parseAmountInput } from '../../../utils/currency';
import type { AccountType, RootStackScreenProps } from '../../../types';

const ACCOUNT_TYPES: { label: string; value: AccountType }[] = [
  { label: 'Bank', value: 'bank' },
  { label: 'Cash', value: 'cash' },
  { label: 'Card', value: 'card' },
  { label: 'Savings', value: 'savings' },
  { label: 'Wallet', value: 'wallet' },
  { label: 'Debit', value: 'debit' },
  { label: 'Credit', value: 'credit' },
];

type Props = RootStackScreenProps<'ManageAccount'>;

function ManageAccountScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accountId = route.params?.accountId;
  const accounts = useAccountsStore((state) => state.accounts);
  const icons = useAccountsStore((state) => state.icons);
  const { addAccount, updateAccount, removeAccount } = useAccountsStore();
  const editedAccount = accounts.find((account) => account.id === accountId);
  const transactionCount = useTransactionsStore(
    (state) =>
      state.transactions.filter(
        (transaction) =>
          transaction.accountId === accountId ||
          transaction.toAccountId === accountId,
      ).length,
  );

  const [name, setName] = useState(editedAccount?.name ?? '');
  const [type, setType] = useState<AccountType>(editedAccount?.type ?? 'bank');
  const [initialBalance, setInitialBalance] = useState(
    editedAccount ? (editedAccount.initialBalanceMinor / 100).toFixed(2) : '0',
  );
  const [colorHex, setColorHex] = useState(editedAccount?.colorHex ?? PALETTE[0]);
  const [iconName, setIconName] = useState(
    editedAccount?.iconName ?? icons[0]?.name ?? '',
  );

  async function saveHandler() {
    const initialBalanceMinor = parseAmountInput(initialBalance);
    if (!name.trim() || initialBalanceMinor === null) {
      Alert.alert('Invalid input', 'Enter a name and a valid starting balance.');
      return;
    }
    if (!iconName) {
      Alert.alert('Invalid input', 'Pick an icon for the account.');
      return;
    }
    const data = {
      name: name.trim(),
      type,
      currencyCode: CURRENCY,
      initialBalanceMinor,
      colorHex,
      iconName,
      isArchived: editedAccount?.isArchived ?? false,
    };
    try {
      if (accountId) {
        await updateAccount(accountId, data);
      } else {
        await addAccount(data);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save', (error as Error).message);
    }
  }

  async function setArchivedHandler(isArchived: boolean) {
    if (!accountId || !editedAccount) {
      return;
    }
    const { id, createdAt, updatedAt, ...data } = editedAccount;
    await updateAccount(accountId, { ...data, isArchived });
    navigation.goBack();
  }

  function deleteHandler() {
    if (!accountId) {
      return;
    }
    Alert.alert(
      'Delete account?',
      transactionCount > 0
        ? `This will also delete its ${transactionCount} transaction${
            transactionCount === 1 ? '' : 's'
          } (including transfers) and any direct debits. Archiving hides the account but keeps everything.`
        : 'This account has no transactions.',
      [
        { text: 'Cancel', style: 'cancel' },
        ...(editedAccount?.isArchived
          ? []
          : [{ text: 'Archive instead', onPress: () => setArchivedHandler(true) }]),
        {
          text: transactionCount > 0 ? 'Delete everything' : 'Delete',
          style: 'destructive' as const,
          onPress: async () => {
            await removeAccount(accountId);
            navigation.goBack();
          },
        },
      ],
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <TextField label="Name" value={name} onChangeText={setName} />
      <FormRow label="Type">
        <SegmentedControl
          options={ACCOUNT_TYPES}
          value={type}
          onChange={(value) => setType(value as AccountType)}
        />
      </FormRow>
      <TextField
        label="Starting balance (£)"
        value={initialBalance}
        onChangeText={setInitialBalance}
        keyboardType="decimal-pad"
        invalid={parseAmountInput(initialBalance) === null}
      />
      <FormRow label="Color">
        <ColorPicker value={colorHex} onChange={setColorHex} />
      </FormRow>
      <FormRow label="Icon">
        <AccountIconPicker value={iconName} onChange={setIconName} />
      </FormRow>
      <View style={styles.actions}>
        <Button title={accountId ? 'Save changes' : 'Add account'} onPress={saveHandler} />
        {accountId ? (
          <>
            <Button
              title={editedAccount?.isArchived ? 'Unarchive account' : 'Archive account'}
              mode="flat"
              onPress={() => setArchivedHandler(!editedAccount?.isArchived)}
            />
            <Button title="Delete account" mode="flat" onPress={deleteHandler} />
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

export default ManageAccountScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
  },
  actions: {
    marginTop: 12,
    gap: 8,
  },
}));
