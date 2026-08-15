import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';

import AuthNavigator from './src/navigation/AuthNavigator';
import RootNavigator from './src/navigation/RootNavigator';
import { darkTheme } from './src/constants/colors';
import { useAccountsStore } from './src/stores/useAccountsStore';
import { useAuthStore } from './src/stores/useAuthStore';
import { useCategoriesStore } from './src/stores/useCategoriesStore';
import { useTransactionsStore } from './src/stores/useTransactionsStore';
import { useRecurringStore } from './src/stores/useRecurringStore';
import { useSettingsStore } from './src/stores/useSettingsStore';
import { useSummaryStore } from './src/stores/useSummaryStore';
import { makeThemedStyles } from './src/theme/themedStyles';
import { useTheme } from './src/theme/useTheme';

function App() {
  const [settingsReady, setSettingsReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const status = useAuthStore((state) => state.status);
  const theme = useTheme();
  const styles = themedStyles(theme);
  const isDark = theme === darkTheme;

  useEffect(() => {
    async function bootstrap() {
      await useSettingsStore.getState().hydrate();
      setSettingsReady(true);
      // Restores the stored token and verifies it against /api/user.
      await useAuthStore.getState().hydrate();
    }
    bootstrap();
  }, []);

  useEffect(() => {
    if (status !== 'authenticated') {
      setDataReady(false);
      return;
    }
    async function loadData() {
      // Materialize due recurring transactions before hydrating.
      await useRecurringStore.getState().processDue();
      await Promise.all([
        useAccountsStore.getState().hydrate(),
        useCategoriesStore.getState().hydrate(),
        useTransactionsStore.getState().hydrate(),
        useRecurringStore.getState().hydrate(),
        useSummaryStore.getState().hydrate(),
      ]);
      setDataReady(true);
    }
    loadData();
  }, [status]);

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

  const loading =
    !settingsReady || status === 'loading' || (status === 'authenticated' && !dataReady);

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
      <NavigationContainer theme={navTheme}>
        {status === 'authenticated' ? <RootNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </>
  );
}

export default App;

const themedStyles = makeThemedStyles((theme) => ({
  loading: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.background,
  },
}));
