import { Pressable, Text, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

import IconSymbol from '../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';
import type { RootStackNavigationProp } from '../../types';

// Settings is deliberately absent: it keeps its route so nothing that
// navigates to it breaks, but reaches the bar's centre slot to the add
// button instead and is opened from the gear on the home header.
const TABS: Record<string, { label: string; icon: string }> = {
  Dashboard: { label: 'Home', icon: 'home-variant-outline' },
  Transactions: { label: 'Activity', icon: 'swap-horizontal' },
  Budgets: { label: 'Budgets', icon: 'wallet-outline' },
  Analytics: { label: 'Insights', icon: 'chart-bar' },
};

function LedgerTabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const insets = useSafeAreaInsets();
  const rootNavigation = navigation.getParent<RootStackNavigationProp>();

  const visible = state.routes.filter((route) => route.name in TABS);
  const activeKey = state.routes[state.index].key;

  function renderTab(route: (typeof state.routes)[number]) {
    const focused = route.key === activeKey;
    const { label, icon } = TABS[route.name];

    function pressHandler() {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (focused || event.defaultPrevented) {
        return;
      }
      navigation.dispatch({
        ...CommonActions.navigate(route.name, route.params),
        target: state.key,
      });
    }

    return (
      <Pressable
        key={route.key}
        onPress={pressHandler}
        accessibilityRole="button"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        android_ripple={{ color: theme.ripple, borderless: true }}
        style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
      >
        <IconSymbol
          name={icon}
          size={22}
          color={focused ? theme.primary : theme.textMuted}
        />
        <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom || 12 }]}>
      {visible.slice(0, 2).map(renderTab)}

      <View style={styles.centre}>
        <Pressable
          onPress={() => rootNavigation?.navigate('ManageTransaction')}
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
          android_ripple={{ color: theme.ripple, borderless: true }}
          style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
        >
          <IconSymbol name="plus" size={26} color={theme.onPrimary} />
        </Pressable>
      </View>

      {visible.slice(2).map(renderTab)}
    </View>
  );
}

export default LedgerTabBar;

const themedStyles = makeThemedStyles((theme) => ({
  bar: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    backgroundColor: theme.surface,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center' as const,
    gap: 4,
    paddingVertical: 4,
  },
  centre: {
    flex: 1,
    alignItems: 'center' as const,
  },
  // Lifted out of the bar so the bar itself stays a thin rule of controls.
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginTop: -26,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.primary,
    borderWidth: 4,
    borderColor: theme.surface,
  },
  label: {
    ...font(theme),
    fontSize: 10,
    color: theme.textMuted,
  },
  labelActive: {
    ...font(theme, 'bold'),
    color: theme.primary,
  },
  pressed: {
    opacity: 0.7,
  },
}));
