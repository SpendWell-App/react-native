import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  InstrumentSerif_400Regular,
  useFonts,
} from '@expo-google-fonts/instrument-serif';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  createNavigationContainerRef,
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import { PostHogProvider, useFeatureFlag, usePostHog } from 'posthog-react-native';

import Button from './src/components/ui/Button';
import AuthNavigator from './src/navigation/AuthNavigator';
import RootNavigator from './src/navigation/RootNavigator';
import {
  POSTHOG_API_KEY,
  POSTHOG_HOST,
  UI_VARIANT_FLAG,
  UI_VARIANT_TIMEOUT_MS,
} from './src/constants/config';
import { useAccountsStore } from './src/stores/useAccountsStore';
import { useAuthStore } from './src/stores/useAuthStore';
import { useCategoriesStore } from './src/stores/useCategoriesStore';
import { useTransactionsStore } from './src/stores/useTransactionsStore';
import { useRecurringStore } from './src/stores/useRecurringStore';
import { useSettingsStore } from './src/stores/useSettingsStore';
import { useSummaryStore } from './src/stores/useSummaryStore';
import { useUiVariantStore } from './src/stores/useUiVariantStore';
import { makeThemedStyles } from './src/theme/themedStyles';
import { font } from './src/theme/typography';
import { useTheme } from './src/theme/useTheme';
import type { AuthStackParamList, RootStackParamList } from './src/types';

// Module scope so the SDK is installed before any screen can throw. The ref is
// here rather than in a hook because App returns early while loading, and a
// hook would have to sit above those returns to stay legal.
const navigationRef =
  createNavigationContainerRef<RootStackParamList & AuthStackParamList>();
const navigationIntegration = Sentry.reactNavigationIntegration();

Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  integrations: [navigationIntegration],
  // Enough of a sample to spot slow screens without spending the quota on a
  // personal app; breadcrumbs, which are the useful part, are unsampled.
  tracesSampleRate: 0.2,
});

function App() {
  const [settingsReady, setSettingsReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const status = useAuthStore((state) => state.status);
  // Typed as PostHog, but the context default is undefined, so this is
  // genuinely absent when the provider is skipped for a missing key.
  const posthog = usePostHog();
  const lastScreen = useRef<string | null>(null);
  // Bundled with the app rather than fetched, so this resolves quickly. The
  // faces load whichever variant wins: the hook cannot be called
  // conditionally, and the flag is not settled this early anyway.
  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
  const uiFlag = useFeatureFlag(UI_VARIANT_FLAG);
  const variantResolved = useUiVariantStore((state) => state.resolved);
  const resolveVariant = useUiVariantStore((state) => state.resolve);
  const theme = useTheme();
  const styles = themedStyles(theme);
  const isDark = theme.isDark;

  // undefined means the flags have not landed yet. Multivariate flags report
  // their variant key, boolean ones report true.
  useEffect(() => {
    if (uiFlag === undefined) {
      return;
    }
    resolveVariant(uiFlag === true || uiFlag === 'ledger' ? 'ledger' : 'classic');
  }, [uiFlag, resolveVariant]);

  // Offline, or with a slow network, the flags may never arrive. Settling on
  // the classic UI is better than holding the splash indefinitely; resolve()
  // ignores this once a real answer has landed.
  useEffect(() => {
    const timer = setTimeout(
      () => resolveVariant('classic'),
      UI_VARIANT_TIMEOUT_MS,
    );
    return () => clearTimeout(timer);
  }, [resolveVariant]);

  useEffect(() => {
    async function bootstrap() {
      await useSettingsStore.getState().hydrate();
      setSettingsReady(true);
      // Restores the stored token and verifies it against /api/user.
      await useAuthStore.getState().hydrate();
    }
    bootstrap();
  }, []);

  const loadData = useCallback(async () => {
    setDataError(null);

    // Materialize due recurring transactions before hydrating. Best-effort:
    // it is a periodic mutation, so failing it must not lock the user out.
    await useRecurringStore.getState().processDue().catch(() => undefined);

    const [core] = await Promise.all([
      Promise.allSettled([
        useAccountsStore.getState().hydrate(),
        useCategoriesStore.getState().hydrate(),
        useTransactionsStore.getState().hydrate(),
        useRecurringStore.getState().hydrate(),
      ]),
      // Also best-effort: every screen reading the summary renders without it.
      useSummaryStore.getState().hydrate().catch(() => undefined),
    ]);

    const failure = core.find(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    );
    if (failure) {
      setDataError(
        failure.reason instanceof Error
          ? failure.reason.message
          : 'Could not load your data.',
      );
      return;
    }
    setDataReady(true);
  }, []);

  useEffect(() => {
    if (status !== 'authenticated') {
      setDataReady(false);
      setDataError(null);
      return;
    }
    loadData();
  }, [status, loadData]);

  // React Navigation v7 broke the SDK's own screen autocapture, so screens are
  // reported by hand. State changes fire on param changes too, hence the guard.
  function screenChangeHandler() {
    const current = navigationRef.getCurrentRoute()?.name ?? null;
    if (!current || current === lastScreen.current) {
      return;
    }
    lastScreen.current = current;
    posthog?.screen(current);
  }

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      primary: theme.primary,
      background: theme.background,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
    },
  };

  // Checked before `loading`, which is still true after a failed load and
  // would otherwise leave the spinner up forever.
  if (status === 'authenticated' && dataError) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorTitle}>Could not load your data</Text>
        <Text style={styles.errorMessage}>{dataError}</Text>
        <View style={styles.errorActions}>
          <Button title="Try again" onPress={loadData} />
          <Button title="Log out" mode="flat" onPress={useAuthStore.getState().logout} />
        </View>
      </View>
    );
  }

  // Waiting on the variant here keeps the whole app from visibly repainting a
  // moment after launch.
  const loading =
    !settingsReady ||
    !fontsLoaded ||
    !variantResolved ||
    status === 'loading' ||
    (status === 'authenticated' && !dataReady);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer
        theme={navTheme}
        ref={navigationRef}
        onReady={() => {
          navigationIntegration.registerNavigationContainer(navigationRef);
          // onStateChange only fires on changes, so the opening screen of each
          // session would otherwise go unreported.
          screenChangeHandler();
        }}
        onStateChange={screenChangeHandler}
      >
        {status === 'authenticated' ? <RootNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </>
  );
}

function Root() {
  if (!POSTHOG_API_KEY) {
    return <App />;
  }

  return (
    <PostHogProvider
      apiKey={POSTHOG_API_KEY}
      options={{ host: POSTHOG_HOST, captureAppLifecycleEvents: true }}
      autocapture={{
        // Touches carry the labels of whatever was pressed, which here means
        // transaction titles and amounts. Screens are captured by hand below.
        captureTouches: false,
        captureScreens: false,
      }}
    >
      <App />
    </PostHogProvider>
  );
}

export default Sentry.wrap(Root);

const themedStyles = makeThemedStyles((theme) => ({
  loading: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.background,
    padding: 24,
  },
  errorTitle: {
    ...font(theme, 'semibold'),
    fontSize: 18,
    color: theme.text,
    textAlign: 'center' as const,
  },
  errorMessage: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
    textAlign: 'center' as const,
    marginTop: 8,
  },
  errorActions: {
    alignSelf: 'stretch' as const,
    marginTop: 20,
  },
}));
