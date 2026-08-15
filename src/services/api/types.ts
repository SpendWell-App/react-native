import type {
  Account,
  AccountData,
  AccountIcon,
  Attachment,
  AuthSession,
  Budget,
  Category,
  CategoryData,
  Credentials,
  RecurringRule,
  RecurringRuleData,
  RegisterData,
  Summary,
  Transaction,
  TransactionData,
  TransactionFilter,
  User,
} from '../../types';

// Thrown by every implementation (mock now, Laravel HTTP later) for
// validation and not-found failures. `errors` mirrors a Laravel 422 body's
// `errors` object; it is empty for everything else.
export class ApiError extends Error {
  readonly errors: Record<string, string[]>;

  constructor(message: string, errors: Record<string, string[]> = {}) {
    super(message);
    this.errors = errors;
  }
}

export type AuthService = {
  login(credentials: Credentials): Promise<AuthSession>;
  register(data: RegisterData): Promise<AuthSession>;
  // Revokes the current Sanctum token server-side.
  logout(): Promise<void>;
  me(): Promise<User>;
};

export type AccountService = {
  list(): Promise<Account[]>;
  // The icon catalogue, which is reference data rather than the user's own.
  listIcons(): Promise<AccountIcon[]>;
  create(data: AccountData): Promise<Account>;
  update(id: string, data: AccountData): Promise<Account>;
  remove(id: string): Promise<void>;
};

export type CategoryService = {
  list(): Promise<Category[]>;
  create(data: CategoryData): Promise<Category>;
  update(id: string, data: CategoryData): Promise<Category>;
  remove(id: string): Promise<void>;
};

export type TransactionService = {
  list(filter?: TransactionFilter): Promise<Transaction[]>;
  create(data: TransactionData): Promise<Transaction>;
  update(id: string, data: TransactionData): Promise<Transaction>;
  remove(id: string): Promise<void>;
};

export type RecurringService = {
  list(): Promise<RecurringRule[]>;
  create(data: RecurringRuleData): Promise<RecurringRule>;
  update(id: string, data: RecurringRuleData): Promise<RecurringRule>;
  remove(id: string): Promise<void>;
  // Materializes every due occurrence into real transactions and advances
  // nextDueDate. Returns the created transactions.
  processDue(now: string): Promise<Transaction[]>;
};

export type AttachmentService = {
  // Takes the picker's temporary uri, stores the image durably, and returns
  // the stored attachment. The whole record rather than the uri, because the
  // server mints the id a transaction later claims the upload by.
  upload(tempUri: string): Promise<Attachment>;
  // Takes the record rather than the uri for the same reason: the HTTP
  // implementation deletes by id, the mock by uri.
  remove(attachment: Attachment): Promise<void>;
};

export type BudgetService = {
  get(): Promise<Budget>;
  // Null clears the budget; the value is a decimal string, matching the
  // column's decimal:2 cast rather than the minor units used elsewhere.
  update(monthlyBudget: string | null): Promise<Budget>;
};

export type SummaryService = {
  // `month` is 'YYYY-MM' and defaults to the current month.
  get(month?: string): Promise<Summary>;
};

export type Api = {
  accounts: AccountService;
  categories: CategoryService;
  transactions: TransactionService;
  recurring: RecurringService;
  attachments: AttachmentService;
  budget: BudgetService;
  summary: SummaryService;
};
