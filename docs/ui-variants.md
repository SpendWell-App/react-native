# UI variants

The app can render in two visual languages. `classic` is the original UI;
`ledger` is the redesign. A PostHog flag decides which one a launch uses.

## How the variant is chosen

`ui-ledger` is read once at startup and latched into `useUiVariantStore`.
It is deliberately not re-read: swapping the navigator mid-session would
tear down whatever screen the user is on, along with any half-filled form.
With no PostHog key there is nothing to ask, so the store starts resolved
on `classic`.

## Where the fork lives

Only presentation forks. Stores, hooks, services, utils and types are
shared and must stay that way — if a redesigned screen needs different
data, the change belongs in the shared layer, not in a copy of it.

A screen or navigator that forks keeps its original path, which becomes a
resolver, and moves its implementations into a `variants/` folder beside
it:

```
screens/DashboardScreen.tsx                    resolver
screens/variants/DashboardScreen.classic.tsx   the original
screens/variants/DashboardScreen.ledger.tsx    the redesign
```

```tsx
export default byVariant({
  classic: ClassicDashboardScreen,
  ledger: LedgerDashboardScreen,
});
```

Import sites never change, so nothing outside the folder knows a screen
forked. A missing `ledger` arm means that screen has not been redesigned
yet and classic stands in for both.

Screens with no `variants/` folder are shared by both variants. Most of
the app is in that state and should stay there — fork a screen only when
its layout genuinely differs, not to change colours or type, which the
theme tokens already handle.

## Theme tokens come first

`Theme` carries colours, `fonts` and `radii`, and both variants have a
light and a dark theme. Anything expressible as a token belongs there
rather than in a forked screen: the fork is for structure, the tokens are
for appearance.

## Retiring a variant

When one wins, delete the other's `variants/*.<variant>.tsx` files, move
the winner's file back to the resolver's path, and delete the resolver.
`byVariant`, `useUiVariantStore` and the `UiVariant` type go with the last
one removed.
