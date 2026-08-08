import { Pressable, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import ScreenContainer from '../../../components/ui/ScreenContainer';
import SegmentedControl from '../../../components/ui/SegmentedControl';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { useTheme } from '../../../theme/useTheme';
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

  return (
    <ScreenContainer>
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
    </ScreenContainer>
  );
}

export default SettingsScreen;

const themedStyles = makeThemedStyles((theme) => ({
  rowContainer: {
    borderRadius: 10,
    overflow: 'hidden' as const,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    padding: 14,
    gap: 12,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    flex: 1,
    fontSize: 15,
    color: theme.text,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: theme.textMuted,
    marginTop: 16,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
  },
}));
