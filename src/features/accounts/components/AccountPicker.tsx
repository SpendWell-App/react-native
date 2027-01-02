import { Pressable, Text, View } from 'react-native';

import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAccountsStore } from '../../../stores/useAccountsStore';

type AccountPickerProps = {
  value: string | null;
  onChange: (accountId: string) => void;
  excludeId?: string;
};

function AccountPicker({ value, onChange, excludeId }: AccountPickerProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accounts = useAccountsStore((state) => state.accounts);
  const selectable = accounts.filter(
    (account) => !account.isArchived && account.id !== excludeId,
  );

  return (
    <View style={styles.row}>
      {selectable.map((account) => (
        <Pressable
          key={account.id}
          accessibilityRole="button"
          accessibilityState={{ selected: account.id === value }}
          onPress={() => onChange(account.id)}
          style={[styles.chip, account.id === value && styles.chipActive]}
        >
          <Text style={[styles.label, account.id === value && styles.labelActive]}>
            {account.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default AccountPicker;

const themedStyles = makeThemedStyles((theme) => ({
  row: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 6,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center' as const,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  label: {
    ...font(theme),
    fontSize: 13,
    color: theme.text,
  },
  labelActive: {
    color: theme.onPrimary,
  },
}));
