import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LedgerTabBar from './LedgerTabBar';
import DashboardScreen from '../../features/dashboard/screens/DashboardScreen';
import AnalyticsScreen from '../../features/analytics/screens/AnalyticsScreen';
import BudgetsScreen from '../../features/budgets/screens/BudgetsScreen';
import TransactionsStack from '../TransactionsStack';
import SettingsStack from '../SettingsStack';
import { useTheme } from '../../theme/useTheme';
import type { TabParamList } from '../../types';

const Tab = createBottomTabNavigator<TabParamList>();

function TabNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      tabBar={(props) => <LedgerTabBar {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
      }}
    >
      {/* The home screen carries its own header, down to the settings gear
          that replaces the tab this bar no longer shows. */}
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Budgets"
        component={BudgetsScreen}
        options={{ headerShown: false }}
      />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} />
      {/* Still registered, so navigating to Settings works even though the
          bar gives it no button. */}
      <Tab.Screen
        name="Settings"
        component={SettingsStack}
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}

export default TabNavigator;
