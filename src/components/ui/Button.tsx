import { Pressable, Text, View } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  mode?: 'filled' | 'flat';
  disabled?: boolean;
};

function Button({ title, onPress, mode = 'filled', disabled = false }: ButtonProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View style={[styles.container, disabled && styles.disabled]}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        disabled={disabled}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [
          styles.button,
          mode === 'filled' && styles.filled,
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.title, mode === 'flat' && styles.flatTitle]}>
          {title}
        </Text>
      </Pressable>
    </View>
  );
}

export default Button;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    borderRadius: theme.radii.control,
    overflow: 'hidden' as const,
  },
  disabled: {
    opacity: 0.5,
  },
  button: {
    minHeight: 48,
    justifyContent: 'center' as const,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center' as const,
  },
  filled: {
    backgroundColor: theme.primary,
  },
  pressed: {
    opacity: 0.75,
  },
  title: {
    ...font(theme, 'semibold'),
    color: theme.onPrimary,
    fontSize: 16,
  },
  flatTitle: {
    color: theme.primary,
  },
}));
