import { Pressable, Text, View } from 'react-native';

import MonthlyBudgetField from '../components/MonthlyBudgetField';
import IconSymbol from '../../../components/ui/IconSymbol';
import ScreenContainer from '../../../components/ui/ScreenContainer';
import SegmentedControl from '../../../components/ui/SegmentedControl';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAuthStore } from '../../../stores/useAuthStore';
import { useSettingsStore } from '../../../stores/useSettingsStore';
import type {
  SettingsStackParamList,
  SettingsStackScreenProps,
  ThemeMode,
} from '../../../types';

const SECTIONS: {
  screen: keyof SettingsStackParamList;
  label: string;
  iconName: string;
}[] = [
  { screen: 'AccountsList', label: 'Accounts', iconName: 'bank' },
  { screen: 'CategoryList', label: 'Categories', iconName: 'shape' },
  { screen: 'RecurringList', label: 'Recurring & direct debits', iconName: 'refresh' },
];

type Props = SettingsStackScreenProps<'SettingsHome'>;

function SettingsScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const themeMode = useSettingsStore((state) => state.themeMode);
  const setThemeMode = useSettingsStore((state) => state.setThemeMode);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <ScreenContainer>
      {user ? (
        <View style={styles.account}>
          <Text style={styles.accountName}>{user.name}</Text>
          <Text style={styles.accountEmail}>{user.email}</Text>
        </View>
      ) : null}
      {SECTIONS.map((section) => (
        <View key={section.screen} style={styles.rowContainer}>
          <Pressable
            onPress={() => navigation.navigate(section.screen)}
            android_ripple={{ color: theme.ripple }}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <IconSymbol name={section.iconName} size={22} color={theme.primary} />
            <Text style={styles.label}>{section.label}</Text>
            <IconSymbol name="chevron-right" size={22} color={theme.textMuted} />
          </Pressable>
        </View>
      ))}
      <Text style={styles.themeLabel}>Budget</Text>
      <MonthlyBudgetField />
      <Text style={styles.themeLabel}>Appearance</Text>
      <SegmentedControl
        options={[
          { label: 'System', value: 'system' },
          { label: 'Light', value: 'light' },
          { label: 'Dark', value: 'dark' },
        ]}
        value={themeMode}
        onChange={(value) => setThemeMode(value as ThemeMode)}
      />
      <View style={styles.rowContainer}>
        <Pressable
          onPress={logout}
          android_ripple={{ color: theme.ripple }}
          style={({ pressed }) => [styles.row, styles.logout, pressed && styles.pressed]}
        >
          <IconSymbol name="logout" size={22} color={theme.danger} />
          <Text style={[styles.label, styles.logoutLabel]}>Log out</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

export default SettingsScreen;

const themedStyles = makeThemedStyles((theme) => ({
  account: {
    marginBottom: 16,
  },
  accountName: {
    ...font(theme, 'semibold'),
    fontSize: 18,
    color: theme.text,
  },
  accountEmail: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
    marginTop: 2,
  },
  rowContainer: {
    borderRadius: theme.radii.card,
    overflow: 'hidden' as const,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.card,
    padding: 14,
    gap: 12,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    ...font(theme),
    flex: 1,
    fontSize: 15,
    color: theme.text,
  },
  logout: {
    marginTop: 16,
  },
  logoutLabel: {
    color: theme.danger,
  },
  themeLabel: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 16,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
  },
}));
