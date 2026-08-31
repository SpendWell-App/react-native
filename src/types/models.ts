// ---------- Accounts ----------

export type AccountType =
  | 'bank'
  | 'cash'
  | 'card'
  | 'savings'
  | 'wallet'
  | 'debit'
  | 'credit';

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  currencyCode: string;
  initialBalanceMinor: number;
  colorHex: string;
  iconName: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AccountData = Omit<Account, 'id' | 'createdAt' | 'updatedAt'>;

// The icons an account can be given, served as artwork by the backend.
// `name` is what an account stores in `iconName`.
export type AccountIcon = {
  name: string;
  label: string;
  url: string;
};

// ---------- Categories ----------

export type Category = {
  id: string;
  name: string;
  parentId: string | null;
  iconName: string;
  colorHex: string;
  monthlyBudgetMinor: number | null;
  budgetCurrencyCode: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CategoryData = Omit<Category, 'id' | 'createdAt' | 'updatedAt'>;

// ---------- Transactions ----------

export type TransactionType = 'expense' | 'income' | 'transfer';

export type Split = {
  id: string;
  categoryId: string;
  amountMinor: number;
  note: string | null;
};

export type AttachmentStatus = 'placeholder' | 'captured';

export type Attachment = {
  id: string;
  kind: 'invoice';
  uri: string | null;
  status: AttachmentStatus;
  createdAt: string;
};

export type Transaction = {
  id: string;
  type: TransactionType;
  accountId: string;
  toAccountId: string | null;
  amountMinor: number;
  toAmountMinor: number | null;
  currencyCode: string;
  categoryId: string | null;
  splits: Split[];
  // The label every transaction needs. `description` is the optional longer
  // text, null when the user left it blank — which is how the backend stores it.
  title: string;
  description: string | null;
  date: string;
  recurringRuleId: string | null;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
};

export type TransactionData = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>;

export type TransactionFilter = {
  accountId?: string;
  type?: TransactionType;
  categoryId?: string;
  from?: string;
  to?: string;
};

// ---------- Recurring ----------

export type RecurringKind = 'one_off_debit' | 'direct_debit';

export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type RecurringRule = {
  id: string;
  name: string;
  kind: RecurringKind;
  type: 'expense' | 'income';
  accountId: string;
  categoryId: string;
  amountMinor: number;
  currencyCode: string;
  frequency: Frequency;
  interval: number;
  nextDueDate: string;
  endDate: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type RecurringRuleData = Omit<RecurringRule, 'id' | 'createdAt' | 'updatedAt'>;

// ---------- Budget & summary ----------

export type Budget = {
  // Laravel casts monthly_budget as decimal:2, so it arrives as a string.
  monthlyBudget: string | null;
};

export type Summary = {
  // Opening balances plus net flow, across every account including archived.
  balanceMinor: number;
  // 'YYYY-MM'.
  month: string;
  monthlyIncomeMinor: number;
  monthlyExpenseMinor: number;
  monthlyBudgetMinor: number | null;
  budgetRemainingMinor: number | null;
};

// ---------- Auth ----------

export type User = {
  id: number;
  name: string;
  email: string;
  // Laravel casts monthly_budget as decimal:2, so it arrives as a string.
  monthlyBudget: string | null;
  createdAt: string;
};

export type Credentials = {
  email: string;
  password: string;
};

export type RegisterData = Credentials & {
  name: string;
};

export type AuthSession = {
  user: User;
  token: string;
};

// ---------- Settings ----------

export type ThemeMode = 'system' | 'light' | 'dark';

// Which visual language the app renders in. Chosen by a PostHog flag at
// startup, not by the user, so it is not part of stored settings.
export type UiVariant = 'classic' | 'ledger';
