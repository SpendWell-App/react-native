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
