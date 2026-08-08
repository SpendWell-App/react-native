import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SettingsScreen from '../features/settings/screens/SettingsScreen';
import AccountsListScreen from '../features/accounts/screens/AccountsListScreen';
import CategoryListScreen from '../features/categories/screens/CategoryListScreen';
import RecurringListScreen from '../features/recurring/screens/RecurringListScreen';
import { useTheme } from '../theme/useTheme';
import type { SettingsStackParamList } from '../types';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

function SettingsStack() {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Screen
        name="SettingsHome"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen
        name="AccountsList"
        component={AccountsListScreen}
        options={{ title: 'Accounts' }}
      />
      <Stack.Screen
        name="CategoryList"
        component={CategoryListScreen}
        options={{ title: 'Categories' }}
      />
      <Stack.Screen
        name="RecurringList"
        component={RecurringListScreen}
        options={{ title: 'Recurring' }}
      />
    </Stack.Navigator>
  );
}

export default SettingsStack;
