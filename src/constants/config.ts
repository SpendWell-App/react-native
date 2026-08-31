import { Platform } from 'react-native';

// Android emulators reach the host machine on 10.0.2.2; a physical device needs
// the LAN address, so override with EXPO_PUBLIC_API_URL in .env when testing there.
const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';

// Sail publishes the backend on APP_PORT, which defaults to 80.
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? `http://${DEV_HOST}/api`;

// A PostHog project API key is a publishable client key, but it still comes
// from the environment so each build profile can point at its own project.
// Unset means analytics stays switched off rather than failing at startup.
export const POSTHOG_API_KEY = process.env.EXPO_PUBLIC_POSTHOG_API_KEY ?? null;

// EU cloud, matching the region Sentry already reports this project to.
export const POSTHOG_HOST =
  process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://eu.i.posthog.com';

// PostHog flag deciding which visual language the app renders in. A boolean
// flag, or a multivariate one whose variant key is 'ledger'.
export const UI_VARIANT_FLAG = 'ui-ledger';

// Flags are fetched over the network and can be slow or absent offline. The
// splash waits this long for an answer before settling on the classic UI.
export const UI_VARIANT_TIMEOUT_MS = 2000;
