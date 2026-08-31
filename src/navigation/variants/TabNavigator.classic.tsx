import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import DashboardScreen from '../../features/dashboard/screens/DashboardScreen';
import AnalyticsScreen from '../../features/analytics/screens/AnalyticsScreen';
import BudgetsScreen from '../../features/budgets/screens/BudgetsScreen';
import TransactionsStack from '../TransactionsStack';
import SettingsStack from '../SettingsStack';
import IconSymbol from '../../components/ui/IconSymbol';
import { useTheme } from '../../theme/useTheme';
import type { TabParamList } from '../../types';

const Tab = createBottomTabNavigator<TabParamList>();

function TabNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        tabBarStyle: { backgroundColor: theme.surface, borderTopColor: theme.border },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <IconSymbol name="view-dashboard" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsStack}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <IconSymbol name="swap-horizontal" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Budgets"
        component={BudgetsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <IconSymbol name="piggy-bank" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <IconSymbol name="chart-donut" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStack}
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <IconSymbol name="cog" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default TabNavigator;
