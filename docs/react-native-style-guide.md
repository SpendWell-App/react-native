# How we write React Native in SpendWell

Start with the screen. A reader should be able to follow a tap from the
control to its handler, then to the code that changes the data. Keep each
piece as small as the interaction allows. Match the surrounding file when
editing existing code.

## Where a change belongs

[App.tsx](../App.tsx) handles startup, fonts, session and data loading, and
the navigation container. Most changes start in [src/features](../src/features).

| If you're changing… | Start here |
| --- | --- |
| A route's layout, draft values or actions | `src/features/<feature>/screens/` |
| A transaction row, amount keypad or receipt picker | `src/features/transactions/components/` |
| Filtering or other derived data that reads stores | The feature's `hooks/` |
| A generic button, card, field or empty state | [src/components/ui](../src/components/ui) |
| A calculation or parser | The feature's `utils/`, or [src/utils](../src/utils) for shared logic |
| Records or settings shared across screens | [src/stores](../src/stores) |
| Network, storage or device operations | [src/services](../src/services) |
| Route registration and parameters | [src/navigation](../src/navigation) and [src/types/navigation.ts](../src/types/navigation.ts) |

Keep domain knowledge in the owning feature. For example, the transaction
form imports `AccountPicker` from accounts. The picker still belongs to
accounts even though another feature uses it.

## File layout and naming

- Use strict TypeScript, `.tsx` for JSX and `.ts` otherwise. Use two spaces,
  single quotes, semicolons and trailing commas in multiline literals.
- Import named React hooks, then React Native and third-party packages.
  Separate local imports with a blank line. Use relative paths and
  `import type` for types.
- Put local types, constants and pure helpers above the component. Use
  `type` for props, named after the component (`AccountCardProps`) or
  `Props` for a screen. Let TypeScript infer obvious locals and JSX returns.
- Declare components with `function`, destructure props in the signature
  and put the default export after the function. Use named exports for
  hooks, stores and utilities. Put the themed style factory at the bottom.
- Use PascalCase for components and types, camelCase for functions and
  style keys, and `use` for hooks. Pair callback props like `onSave` with
  handlers like `saveHandler`. Pass the callback directly when it already
  has the right signature.
- Call hooks before early returns. Derive cheap values during render.
  Clean up subscriptions and timers in the effect that creates them.

## Styling a shared component

Read `useTheme()` once per component and pass the result to
`themedStyles(theme)`. Call [makeThemedStyles](../src/theme/themedStyles.ts)
at module scope when creating the stylesheet so its cache survives renders.
Keep values that vary per record, such as a category's `colorHex`, in the
style array at the call site.

| Element | Use |
| --- | --- |
| Screen and raised content | `theme.background` and `theme.surface` |
| Labels and supporting text | `theme.text` and `theme.textMuted` |
| Filled action | `theme.primary` with `theme.onPrimary` |
| Money and destructive actions | `theme.income`, `theme.expense`, `theme.transfer` and `theme.danger` according to meaning |
| Corners | `theme.radii.card`, `.control`, `.field` or `.pill` |

Use [font](../src/theme/typography.ts) for text. Classic uses system weights.
Ledger uses Space Grotesk for body text and Instrument Serif for `display`.
Adding `fontWeight` to a loaded family can make Android apply the weight
twice. Use `theme.isDark` when a platform API needs the colour scheme.

For example, a filter chip in `src/features/transactions/components/` can
leave selection with the screen. The label, selected state and press
feedback all come from props or the theme.

```tsx
import { Pressable, Text } from 'react-native';

import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function FilterChip({ label, selected, onPress }: FilterChipProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      android_ripple={{ color: theme.ripple }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default FilterChip;

const themedStyles = makeThemedStyles((theme) => ({
  chip: {
    backgroundColor: theme.surface,
    borderRadius: theme.radii.pill,
    overflow: 'hidden' as const,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selected: { backgroundColor: theme.primary },
  pressed: { opacity: 0.75 },
  label: { ...font(theme, 'medium'), color: theme.text },
  selectedLabel: { color: theme.onPrimary },
}));
```

Check the existing [Button](../src/components/ui/Button.tsx) and
[SegmentedControl](../src/components/ui/SegmentedControl.tsx) before
adding a control. Give icon-only actions a meaningful accessibility label.
Pair financial colours with signs or text so the meaning survives without
colour.

### Classic and Ledger

Light and dark mode apply independently to each UI variant. For a change
to colour, font or corner radius, start with the four themes in
[colors.ts](../src/constants/colors.ts). Keep a single layout when tokens
can express the difference.

When the layout really differs, keep the public screen path as a
[resolver](../src/features/transactions/screens/TransactionsListScreen.tsx).
Use `byVariant` with sibling implementations in `variants/`. Classic is the
fallback when Ledger is absent. Keep stores, hooks, services and types
shared. The app selects the variant once at startup so an incoming flag
cannot replace an open form. See [UI variants](ui-variants.md) for details.

## Following a transaction through the app

### Search and open a record

The [Classic list](../src/features/transactions/screens/variants/TransactionsListScreen.classic.tsx)
shows filters inline. The [Ledger list](../src/features/transactions/screens/variants/TransactionsListScreen.ledger.tsx)
opens a sheet. Each screen owns its search and filter state. Both call
[useFilteredTransactions](../src/features/transactions/hooks/useFilteredTransactions.ts)
and render a `SectionList` keyed by transaction ID. To change which split
categories match a search, edit the hook once.

The screen passes an `onPress` callback to
[TransactionListItem](../src/features/transactions/components/TransactionListItem.tsx).
It opens `TransactionDetail` with `{ transactionId: item.id }`. Pass stable
IDs so the destination can read the current record from the store.

Use `type Props = TransactionsStackScreenProps<'TransactionsList'>` for
the list. Import the helper from [src/types](../src/types/index.ts).
`ManageTransaction` is a root modal. From inside the transactions stack,
reach it through the tab navigator with
`navigation.getParent()?.getParent<RootStackNavigationProp>()`. Check the
starting navigator before reusing that chain.

### Edit and save

1. Keep editable strings and pending state in the
   [form](../src/features/transactions/screens/variants/ManageTransactionScreen.classic.tsx).
   Use [parseAmountInput](../src/utils/currency.ts) to turn `12,50` into
   `1250` pence. Check for `null` and require a positive transaction amount.
   Use `formatMinor` for display. The monthly budget API is an exception
   that takes a decimal string or `null`.
2. Build a plain [TransactionData](../src/types/models.ts) value. It omits
   the record ID and timestamps. Trim the title, map a blank description to
   `null` and check that splits sum to the total. A split transaction has
   no direct category. Transfers use two different accounts and have
   neither categories nor splits.
3. Select the Zustand action you need, for example
   `useTransactionsStore((state) => state.addTransaction)`. Await the write
   before leaving the screen. Disable repeat saves while pending. On failure,
   preserve the draft, re-enable saving and show the message returned by
   [reportError](../src/utils/reporting.ts) with a stable context such as
   `transaction.save`.
4. Let [useTransactionsStore](../src/stores/useTransactionsStore.ts) update
   the list from the saved record and refresh the server summary. Keep
   balance recalculation out of the form.
5. For API changes, follow the [service contract](../src/services/api/types.ts).
   [services/index.ts](../src/services/index.ts) currently selects HTTP.
   Translate `amount_minor` to `amountMinor` in the
   [HTTP service](../src/services/http/transactionService.ts). Keep the
   [mock](../src/services/mock) aligned when a shared contract changes.

## Before finishing

- Read the [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/)
  before writing code. Use `npx expo install <package>` for Expo dependencies.
- With dependencies installed, run `npx tsc --noEmit` for TypeScript changes.
  [package.json](../package.json) has no typecheck, lint, test or formatting
  scripts. Report which checks actually ran.
- For shared UI, check Classic and Ledger in light and dark mode. Check large
  text, screen-reader labels, keyboard overlap and safe areas. When a screen
  hides the native header, account for the top inset as the Ledger list does.
- For transaction changes, try a split expense, a transfer and a failed save.
  Check that the draft survives failure and that totals refresh after success.
- Follow the [device instructions](../README.md#local-device-testing) for
  physical builds. Report type checks, builds and device observations separately.
