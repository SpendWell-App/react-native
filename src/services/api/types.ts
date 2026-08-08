import type {
  Account,
  AccountData,
  AuthSession,
  Category,
  CategoryData,
  Credentials,
  RecurringRule,
  RecurringRuleData,
  RegisterData,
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
  // the stored uri. The Laravel implementation will POST the file and return
  // the server URL instead.
  upload(tempUri: string): Promise<string>;
  remove(uri: string): Promise<void>;
};

export type Api = {
  accounts: AccountService;
  categories: CategoryService;
  transactions: TransactionService;
  recurring: RecurringService;
  attachments: AttachmentService;
};
