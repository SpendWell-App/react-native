# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# Branch and PR per task

Every new task gets its own branch and its own pull request. Never commit
directly to `main`, and never add an unrelated change to a branch that already
has one.

Start each task from an up-to-date `main`:

```bash
git checkout main && git pull
git checkout -b <prefix>/<short-kebab-description>
```

Prefixes: `feat/` for new behaviour, `fix/` for bugs, `docs/` for documentation,
`chore/` for config, tooling and dependencies.

Finish it by pushing and opening the PR:

```bash
git push -u origin <branch>
gh pr create --base main --title "<imperative summary>" --body "<what and why>"
```

The PR body should say what changed and why, call out anything that was
deliberately left out, and state what was actually verified — commands run,
tests passed — rather than claiming it works.

When a task genuinely depends on another that is still open, stack it: branch
off the open branch and pass `--base <that-branch>` so the PR diff stays limited
to the new work. GitHub retargets it to `main` once the parent merges.

One exception, and only when asked: follow-up commits that address review on an
open PR belong on that PR's branch, not a new one.

# Local device testing

These are the two commands used to get the app onto Reza's personal phones. Use
them as-is rather than suggesting alternatives.

Android — EAS dev-client build, installed from the internal-distribution link:

```bash
eas build --platform android --profile development
```

iOS — built locally over USB against a free personal Apple team (the UDID is
Reza's iPhone; `plugins/withoutPushEntitlement.js` exists so this stays
signable without a paid developer account):

```bash
npx expo run:ios --device 00008140-000E156A3E29801C
```

# Expense Tracker design standards

Make the selected time period, spending total and next action easy to find. Keep transaction entry quick and the ledger easy to scan.

- Align money by the decimal point where practical. Use tabular figures, explicit currency and consistent locale formatting. Preserve stored precision, calculation rules and date boundaries.
- Distinguish refunds, expenses and income with text or signs as well as colour. Label chart units and give an accessible summary of the same data.
- Keep amount, date, merchant and category legible at narrow widths. Show validation next to its field and retain entered values on errors.
- Test zero balances, negative values, long merchant names, large amounts, empty filters and month boundaries. Use fictional transactions only.

## Design workflow

Read existing styles, components and project instructions first. For a new visual direction, consider three approaches and choose the one that best fits the audience and task. Keep small fixes scoped.

- Use Frontend Design for new layouts and Impeccable for critique and refinement when available. Reuse the project's type scale, spacing, colours and components.
- Establish hierarchy with alignment, typography and whitespace. Avoid decorative cards, gradients and shadows that obscure structure. Use consistent icons and purposeful imagery.
- Support touch, keyboard navigation, visible focus, high contrast and reduced motion. Keep animations brief and tied to state changes.
- Review with Web Design Guidelines. Apply Vercel React Best Practices when the project uses React or Next.js.

## Verification

Run the relevant project checks. For UI work, use Visual QA or follow these steps manually.

1. Render the affected flow in a browser with test data. Inspect screenshots at mobile, tablet and desktop widths, such as 390, 768 and 1440 CSS pixels.
2. Exercise the main interaction with keyboard and pointer. Check text wrapping, focus, contrast, spacing, overflow and empty or error states.
3. Make a refinement pass, fix issues within scope and inspect the same views again.
4. Report what was verified and any remaining limitations. If a browser or a named skill is unavailable, complete the checks you can and identify what remains unverified.
