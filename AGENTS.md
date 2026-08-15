# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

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
