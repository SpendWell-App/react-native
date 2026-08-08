# Laravel Backend Plan — Expense Tracker

Companion backend for the React Native app in this repo. The app already talks to a
complete API-shaped contract (`src/services/api/types.ts`); this plan mirrors that
contract so the swap is: implement `src/services/http/*`, flip one export in
`src/services/index.ts`.

**No authentication** — single-user personal API by design. No users table, no
tokens, no login screen in the app. One caveat worth writing down: an open API
holding financial data should never be exposed to the public internet. Run it on
localhost / home network / VPN (e.g. Tailscale), or put it behind a reverse-proxy
basic-auth or a single static bearer token in an env var if it must be reachable
remotely. Adding real auth later is additive (a middleware + `user_id` columns),
nothing in this plan blocks it.

## 1. Stack & principles

- **Laravel 12, PHP 8.3+**.
- **PostgreSQL** (MySQL fine too). **UUID primary keys** (`HasUuids`) — the app
  already works with string ids.
- **Money = integer pence** (`bigInteger amount_minor`). Never floats/decimals.
  Mirrors the app exactly; equality checks on split sums stay exact.
- **Balances derived, never stored** — same rule as the frontend. No `balance`
  column; compute with SQL aggregates when needed.
- **snake_case JSON** (Laravel-idiomatic). The RN `http/` layer owns
  snake→camel mapping; models on both sides stay untouched.
- Currency is fixed **GBP** today, but keep the `currency_code` column
  (`char(3)`, default 'GBP') — the app models carry it and it future-proofs.

## 2. Code structure & best practices

Directory layout (only what deviates from a stock skeleton is interesting):

```
app/
  Actions/                     # single-purpose domain operations, one class each
    MaterializeDueRecurringRules.php
    DeleteAccountWithCascade.php
  Enums/                       # PHP backed enums, cast on models
    AccountType.php            # bank|cash|card|savings|wallet
    TransactionType.php        # expense|income|transfer
    Frequency.php              # daily|weekly|monthly|yearly
    RecurringKind.php          # one_off_debit|direct_debit
  Http/
    Controllers/Api/           # thin resource controllers, nothing else
    Requests/                  # one FormRequest per write endpoint
    Resources/                 # one JsonResource per model
  Models/                      # relationships, casts, scopes — no business logic
  Observers/
    AttachmentObserver.php     # delete stored file when the row goes away
routes/api.php                 # apiResource routes + the two custom POSTs
database/
  migrations/  factories/  seeders/
tests/Feature/                 # Pest, one file per resource + invariants
```

Practices to hold to:

- **Thin controllers.** A controller method is: authorize-nothing (no auth),
  validate via FormRequest, call a model/Action, return a Resource. If a method
  grows past ~15 lines, the logic belongs in an Action.
- **FormRequests own all validation** — including the domain invariants (§4).
  Custom rules (`SplitsSumToTotal`, `OneLevelNesting`) live in `app/Rules/`.
  Controllers never re-check what the request already guaranteed.
- **Actions for multi-step domain operations** (materialization, account
  cascade). Invokable classes, injected, unit-testable without HTTP.
- **API Resources for every response.** Never `return $model` — the resource is
  the contract with the RN app; changing it is a deliberate act. Nest
  `SplitResource` and `AttachmentResource` inside `TransactionResource`.
- **Backed enums cast on models** (`protected $casts`). Validation references
  `Rule::enum(...)` — one source of truth for the allowed values, matching the
  union types in `src/types/models.ts`.
- **DB transactions around multi-table writes** (transaction + splits;
  materialization; account cascade). `lockForUpdate()` where concurrent runs
  could double-fire (recurring rules).
- **Route model binding with `apiResource`** routes; UUIDs bind natively.
  Missing model → 404 automatically, mirroring the mock's `ApiError('… not found')`.
- **Eloquent hygiene**: `Model::preventLazyLoading(!app()->isProduction())` in
  `AppServiceProvider` to catch N+1 in dev; eager-load `splits`/`attachments`
  on transaction lists; `$model->getChanges()` never needed — updates are
  full-payload PUTs (the app sends complete DTOs).
- **`declare(strict_types=1)`** everywhere; typed properties and return types.
- **Tooling**: Pint (style, zero-config), Larastan level 8 (static analysis),
  Pest (tests). Run all three in CI (or a git hook) from day one.
- **Factories for every model** — the invariant tests (§8) become trivial.
- **Config over `env()`**: `env()` only inside `config/*.php`.
- **Human-readable 422 messages.** The RN app surfaces `message` verbatim in
  alerts via `ApiError` — write messages for the user, not the developer
  ("Split amounts must add up to the transaction total.", same strings as
  `src/utils/validation.ts`).
- Prefix routes `/api/v1` — versioning is free now, painful later.

## 3. Database schema

```
accounts
  id uuid PK
  name, type enum(bank|cash|card|savings|wallet)
  currency_code char(3) default 'GBP'
  initial_balance_minor bigint
  color_hex char(7), icon_name string
  is_archived bool default false
  timestamps
  index (is_archived)

categories
  id uuid PK
  name, parent_id uuid nullable FK -> categories (restrict delete)
  icon_name, color_hex
  monthly_budget_minor bigint nullable
  budget_currency_code char(3) nullable
  is_default bool default false
  timestamps
  index (parent_id)

transactions
  id uuid PK
  type enum(expense|income|transfer)
  account_id uuid FK -> accounts (cascade on delete = the app's cascade behavior)
  to_account_id uuid nullable FK -> accounts (cascade)
  amount_minor bigint, to_amount_minor bigint nullable
  currency_code char(3)
  category_id uuid nullable FK -> categories (null on delete)
  description string default ''
  date timestamptz            -- app sends full ISO datetimes
  recurring_rule_id uuid nullable FK (null on delete)
  timestamps
  index (date), index (account_id), index (category_id)

transaction_splits
  id uuid PK, transaction_id FK cascade
  category_id uuid FK -> categories (restrict delete — a split without a
                                     category is invalid in the app)
  amount_minor bigint, note string nullable

attachments
  id uuid PK, transaction_id FK cascade
  kind enum(invoice), path string, original_status enum(placeholder|captured)
  timestamps

recurring_rules
  id uuid PK
  name, kind enum(one_off_debit|direct_debit)
  type enum(expense|income)
  account_id FK cascade, category_id FK
  amount_minor bigint, currency_code char(3)
  frequency enum(daily|weekly|monthly|yearly), interval smallint default 1
  next_due_date timestamptz, end_date timestamptz nullable
  is_active bool default true
  timestamps
  index (is_active, next_due_date)
```

Category deletion: the app blocks deleting categories that still have children
("Delete or move its subcategories first") — `restrict` on `parent_id` enforces
it at the DB layer too; return the same message from the controller.

## 4. Domain invariants (FormRequest validation)

These are exactly the checks in `src/utils/validation.ts` — the API must be the
enforcing side once it's the source of truth:

**StoreTransactionRequest / UpdateTransactionRequest**
- `type=transfer` ⇒ `to_account_id` required and ≠ `account_id`;
  `category_id` null; `splits` empty.
- `type≠transfer` ⇒ `to_account_id` and `to_amount_minor` null.
- `splits` non-empty ⇒ `category_id` null AND `sum(splits.amount_minor) === amount_minor`
  (custom rule; integer equality).
- `amount_minor` integer ≥ 1; referenced accounts/categories must exist.

**StoreCategoryRequest / UpdateCategoryRequest**
- `parent_id` must reference a top-level category (one nesting level only).
- A category that has children cannot itself get a `parent_id`.
- Budget only on top-level categories; when `monthly_budget_minor` set,
  `budget_currency_code` required.

**RecurringRuleRequest**
- `interval` ≥ 1; `end_date` after `next_due_date` when present.

Writes touching transactions + splits are wrapped in `DB::transaction()`.

## 5. Endpoints (mirrors `services/api/types.ts` one-to-one)

All routes open (no auth), prefixed `/api/v1`.

| App service call | Endpoint |
|---|---|
| accounts.list | GET /accounts |
| accounts.create / update / remove | POST /accounts · PUT /accounts/{id} · DELETE /accounts/{id} |
| categories.* | same pattern on /categories |
| transactions.list(filter) | GET /transactions?account_id=&type=&category_id=&from=&to=&search=&cursor= |
| transactions.create/update/remove | POST/PUT/DELETE /transactions(/{id}) — splits nested in body |
| recurring.* | CRUD on /recurring-rules |
| recurring.processDue | POST /recurring-rules/process-due (see §6) |
| attachments.upload | POST /attachments (multipart: `file`, `transaction_id`) → `{id, url}` |
| attachments.remove | DELETE /attachments/{id} |

Details:
- **transactions.list**: order `date desc`, **cursor pagination**. Server-side
  `search` matches description + category name. `account_id` filter must match
  `account_id` OR `to_account_id` (transfers) — same as the mock.
- **DELETE /accounts/{id}**: `DeleteAccountWithCascade` action — FK cascade
  covers source-side transactions; the action also deletes `to_account_id`
  transfers and the account's recurring rules in one DB transaction. This is
  the app's "Delete everything" semantics. Archiving is just `PUT` with
  `is_archived`.
- Errors: standard 422 validation shape; 404 from route binding.

## 6. Recurring materialization

Move the job server-side (the client's boot-time `processDue` becomes
call-endpoint-then-refetch, eventually a no-op):

- `MaterializeDueRecurringRules` action: for each active rule with
  `next_due_date <= now` (and within `end_date`), create the transaction
  (tagged `recurring_rule_id`), advance `next_due_date` by frequency×interval,
  deactivate `one_off_debit` after the single fire. Loop until future — same
  algorithm as `src/services/mock/recurringService.ts`.
- Run it twice:
  1. **Scheduler**: `$schedule->call(...)->daily()`.
  2. **POST /recurring-rules/process-due**: same action, so opening the app
     materializes immediately without waiting for cron.
- Idempotency: advance `next_due_date` in the same DB transaction as the insert,
  `lockForUpdate()` on the rule.

## 7. Receipt uploads

- `POST /attachments` multipart; validate `image`, max ~10 MB; store via
  `Storage::disk('local')` (private) — S3/R2 only if the API ever leaves the
  local network.
- Serve through **signed temporary URLs** (private disk) — receipts are
  sensitive and the API has no auth, so unguessable URLs are the minimum bar.
- Response `{ id, url }`; the RN `attachmentService.upload` http implementation
  posts the `file://` uri as `FormData` and stores the returned url. The
  `AttachmentObserver` removes the stored file when the row is deleted
  (directly or via transaction cascade).

## 8. Seeders

- `DefaultCategoriesSeeder`: the same 9 defaults as
  `src/constants/defaultCategories.ts` (icons/colors/budgets identical), run on
  first migrate.
- Dev-only `DemoSeeder` mirroring the app's seed accounts/transactions.

## 9. Testing (Pest feature tests)

Port the invariant suite that already guards the mock services:

- split sum mismatch → 422; valid split → 201.
- split + direct category → 422.
- transfer without/same destination → 422.
- grandchild category → 422; delete parent with children → 422/409.
- process-due: past date materializes N, advances, second call creates 0;
  one-off deactivates after firing; concurrent calls don't double-fire.
- account delete cascades transfers-in and rules; attachment file removed on
  transaction delete.
- balance math: derived totals match hand-computed fixtures.

## 10. Build order

1. **Scaffold**: Laravel skeleton, Pint + Larastan + Pest wired into CI/hooks,
   `/api/v1` route group, CORS for the app origin.
2. **Migrations + models + enums + factories** for all six tables,
   default-categories seeder.
3. **Accounts + categories** CRUD with the nesting/budget invariants + tests.
4. **Transactions + splits** (nested writes in DB transactions, list filters,
   cursor pagination) + tests — the core, take it slow.
5. **Recurring rules** CRUD + materialization action + scheduler + endpoint + tests.
6. **Attachments** upload/delete with private storage + signed URLs + observer.
7. **Hardening**: N+1 audit, rate limiting, backups (`spatie/laravel-backup`
   or pg_dump cron), decide the network-exposure story (§0 caveat).
8. **Deploy**: wherever it lives (home server / VPS behind VPN), Postgres,
   cron `schedule:run`, HTTPS if remotely reachable.

## 11. What changes in the RN app at swap time

- New `src/services/http/`: fetch wrapper (base URL from config, JSON +
  422→`ApiError`), one file per service implementing the same contract,
  snake↔camel mappers. Flip `services/index.ts` to export it.
- No login screen, no token storage — just a base-URL setting (hardcode or a
  Settings field).
- Server assigns ids — remove client-side `newId()` from create paths (the
  returned DTO carries the id, so stores don't change).
- `processDue` http impl: call the endpoint, then refetch transactions.
- Attachment upload: post FormData instead of file copy; keep the local
  picker/permission flow untouched.
- What does **not** change: `types/models.ts`, all stores, screens, navigation,
  theme, notifications.

## Open decisions (fine either way, decide at build time)

- Postgres vs MySQL (plan assumes Postgres).
- Cursor vs page pagination (plan says cursor; app currently loads all —
  pagination can be additive later since `list()` just returns an array).
- Soft deletes (`deleted_at`) for recoverability — nice-to-have; skip in v1.
- If the API ever needs to leave the local network: add Sanctum or a static
  bearer token middleware then (columns and middleware are additive).
