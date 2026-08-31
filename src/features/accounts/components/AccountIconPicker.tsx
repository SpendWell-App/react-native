import { Image, Pressable, Text, View } from 'react-native';

import { useAccountsStore } from '../../../stores/useAccountsStore';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';

type AccountIconPickerProps = {
  value: string;
  onChange: (iconName: string) => void;
};

function AccountIconPicker({ value, onChange }: AccountIconPickerProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const icons = useAccountsStore((state) => state.icons);

  if (icons.length === 0) {
    return <Text style={styles.empty}>No icons available yet.</Text>;
  }

  return (
    <View style={styles.row}>
      {icons.map((icon) => (
        <Pressable
          key={icon.name}
          onPress={() => onChange(icon.name)}
          android_ripple={{ color: theme.ripple }}
          style={({ pressed }) => [
            styles.tile,
            icon.name === value && styles.selected,
            pressed && styles.pressed,
          ]}
        >
          <Image
            source={{ uri: icon.url }}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel={icon.label}
          />
          <Text style={styles.label} numberOfLines={1}>
            {icon.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default AccountIconPicker;

const themedStyles = makeThemedStyles((theme) => ({
  row: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  tile: {
    width: 72,
    alignItems: 'center' as const,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: theme.radii.control,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  selected: {
    borderColor: theme.primary,
    borderWidth: 2,
  },
  pressed: {
    opacity: 0.75,
  },
  image: {
    width: 32,
    height: 32,
  },
  label: {
    ...font(theme),
    fontSize: 11,
    color: theme.textMuted,
    marginTop: 4,
  },
  empty: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
}));
