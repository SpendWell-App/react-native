import type { NavigatorScreenParams } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  ManageTransaction: { transactionId?: string } | undefined;
  TransferFunds: { transactionId?: string } | undefined;
  ManageAccount: { accountId?: string } | undefined;
  ManageCategory: { categoryId?: string; parentId?: string } | undefined;
  ManageRecurring: { recurringId?: string } | undefined;
  InvoicePlaceholder: { transactionId: string };
};

export type TabParamList = {
  Dashboard: undefined;
  Transactions: NavigatorScreenParams<TransactionsStackParamList>;
  Budgets: undefined;
  Analytics: undefined;
  Settings: NavigatorScreenParams<SettingsStackParamList>;
};

export type TransactionsStackParamList = {
  TransactionsList: undefined;
  TransactionDetail: { transactionId: string };
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  AccountsList: undefined;
  CategoryList: undefined;
  RecurringList: undefined;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof TabParamList> = BottomTabScreenProps<
  TabParamList,
  T
>;

export type TransactionsStackScreenProps<
  T extends keyof TransactionsStackParamList,
> = NativeStackScreenProps<TransactionsStackParamList, T>;

export type SettingsStackScreenProps<T extends keyof SettingsStackParamList> =
  NativeStackScreenProps<SettingsStackParamList, T>;

// For opening root modals from nested screens via navigation.getParent().
export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;
