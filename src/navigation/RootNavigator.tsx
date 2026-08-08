import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TabNavigator from './TabNavigator';
import ManageTransactionScreen from '../features/transactions/screens/ManageTransactionScreen';
import TransferFundsScreen from '../features/transactions/screens/TransferFundsScreen';
import InvoicePlaceholderScreen from '../features/transactions/screens/InvoicePlaceholderScreen';
import ManageAccountScreen from '../features/accounts/screens/ManageAccountScreen';
import ManageCategoryScreen from '../features/categories/screens/ManageCategoryScreen';
import ManageRecurringScreen from '../features/recurring/screens/ManageRecurringScreen';
import { useTheme } from '../theme/useTheme';
import type { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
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
        name="Tabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen
          name="ManageTransaction"
          component={ManageTransactionScreen}
          options={{ title: 'Transaction' }}
        />
        <Stack.Screen
          name="TransferFunds"
          component={TransferFundsScreen}
          options={{ title: 'Transfer' }}
        />
        <Stack.Screen
          name="ManageAccount"
          component={ManageAccountScreen}
          options={{ title: 'Account' }}
        />
        <Stack.Screen
          name="ManageCategory"
          component={ManageCategoryScreen}
          options={{ title: 'Category' }}
        />
        <Stack.Screen
          name="ManageRecurring"
          component={ManageRecurringScreen}
          options={{ title: 'Recurring' }}
        />
        <Stack.Screen
          name="InvoicePlaceholder"
          component={InvoicePlaceholderScreen}
          options={{ title: 'Invoices' }}
        />
      </Stack.Group>
    </Stack.Navigator>
  );
}

export default RootNavigator;
