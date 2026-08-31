import { Pressable, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { useTheme } from '../../../theme/useTheme';

type IconPickerProps = {
  icons: string[];
  value: string;
  onChange: (iconName: string) => void;
};

function IconPicker({ icons, value, onChange }: IconPickerProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View style={styles.row}>
      {icons.map((iconName) => (
        <Pressable
          key={iconName}
          onPress={() => onChange(iconName)}
          style={[styles.icon, iconName === value && styles.selected]}
        >
          <IconSymbol
            name={iconName}
            size={22}
            color={iconName === value ? theme.primary : theme.textMuted}
          />
        </Pressable>
      ))}
    </View>
  );
}

export default IconPicker;

const themedStyles = makeThemedStyles((theme) => ({
  row: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: theme.radii.control,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  selected: {
    borderColor: theme.primary,
    borderWidth: 2,
  },
}));
