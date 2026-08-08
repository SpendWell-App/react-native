import { Pressable, Text, View } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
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
    borderRadius: 8,
    overflow: 'hidden' as const,
  },
  disabled: {
    opacity: 0.5,
  },
  button: {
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
    color: theme.onPrimary,
    fontSize: 16,
    fontWeight: '600' as const,
  },
  flatTitle: {
    color: theme.primary,
  },
}));
