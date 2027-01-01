# SpendWell

React Native expense tracker built with Expo SDK 57.

See the [React Native style guide](docs/react-native-style-guide.md) for
component, theme, state and navigation conventions.

## Local device testing

How the app gets onto a physical phone for development.

### Android

EAS dev-client build. Install the APK from the internal-distribution link EAS
prints when the build finishes, then start Metro with `npm start`.

```bash
eas build --platform android --profile development
```

### iOS

Built locally over USB with Xcode against a free personal Apple team. Replace
the UDID with your own device's (`xcrun xctrace list devices`). Free
provisioning expires after 7 days — re-run the command to refresh it.

```bash
npx expo run:ios --device 00008140-000E156A3E29801C
```

`plugins/withoutPushEntitlement.js` strips the `aps-environment` entitlement
that `expo-notifications` adds during prebuild, so the project stays signable
without a paid Apple Developer account. The app only schedules local
notifications, so nothing is lost.

#### Troubleshooting iOS device builds

Both failures below happen *after* a clean compile — if the log says
`Build Succeeded` / `0 error(s)`, the project is fine and the problem is the
device connection, not the code.

**`The developer disk image could not be mounted on this device`**, surfaced as
`xcodebuild exited with error code 70` and `Timed out waiting for all
destinations`. The phone was locked. Mounting the DDI needs the device unlocked
*at that moment* — `unlockedSinceBoot` is not enough. Unlock it, set
Settings → Display & Brightness → Auto-Lock → **Never** so it doesn't re-lock
mid-build, and re-run.

Check device health with:

```bash
xcrun devicectl device info details --device <UDID> | grep -iE "developerMode|pairing|tunnelState|bootState"
xcrun devicectl device info lockState --device <UDID>
```

Ignore `xcrun xctrace list devices` reporting the phone as **Offline** — Xcode
drives physical devices through CoreDevice now, and `devicectl` is the accurate
view.

**`CommandError: APIInternalError`** during the install step. Transient, and it
does not require a rebuild — the signed `.app` is already in DerivedData, so
install and launch it directly:

```bash
xcrun devicectl device install app --device 00008140-000E156A3E29801C \
  ~/Library/Developer/Xcode/DerivedData/expensetrackerRNapp-*/Build/Products/Debug-iphoneos/expensetrackerRNapp.app

xcrun devicectl device process launch --device 00008140-000E156A3E29801C tech.rezasal.ExpenseTracker
```

Then start Metro separately, since the failed `run:ios` won't have kept it
alive. The dev launcher on the phone connects to it over the LAN:

```bash
npx expo start --dev-client
```

#### Known warning

`Script has ambiguous dependencies causing it to run on every build`, pointing
at `[Expo Dev Launcher] Strip Local Network Keys for Release`. Harmless — the
build phase declares no output files, so Xcode re-runs it every time. Costs a
little build time and nothing else.
