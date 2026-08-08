import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TransactionsListScreen from '../features/transactions/screens/TransactionsListScreen';
import TransactionDetailScreen from '../features/transactions/screens/TransactionDetailScreen';
import { useTheme } from '../theme/useTheme';
import type { TransactionsStackParamList } from '../types';

const Stack = createNativeStackNavigator<TransactionsStackParamList>();

function TransactionsStack() {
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
        name="TransactionsList"
        component={TransactionsListScreen}
        options={{ title: 'Transactions' }}
      />
      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{ title: 'Transaction' }}
      />
    </Stack.Navigator>
  );
}

export default TransactionsStack;
