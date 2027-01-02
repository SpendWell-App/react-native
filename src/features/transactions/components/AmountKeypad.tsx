import { Pressable, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];

const MAX_LENGTH = 12;

type AmountKeypadProps = {
  value: string;
  onChange: (value: string) => void;
  onDone: () => void;
};

// Entering money is the one thing this app does constantly, so it gets keys
// sized for a thumb instead of the system number pad.
function AmountKeypad({ value, onChange, onDone }: AmountKeypadProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  function pressHandler(key: string) {
    if (key === 'back') {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === '.') {
      if (!value.includes('.')) {
        onChange(value === '' ? '0.' : `${value}.`);
      }
      return;
    }
    const next = `${value}${key}`;
    const decimals = next.split('.')[1];
    if ((decimals && decimals.length > 2) || next.length > MAX_LENGTH) {
      return;
    }
    // Keeps a leading zero from turning into "05".
    onChange(next.replace(/^0(?=\d)/, ''));
  }

  return (
    <View style={styles.panel}>
      <View style={styles.keys}>
        {KEYS.map((key) => (
          <Pressable
            key={key}
            onPress={() => pressHandler(key)}
            accessibilityRole="button"
            accessibilityLabel={key === 'back' ? 'Delete' : key}
            android_ripple={{ color: theme.ripple }}
            style={({ pressed }) => [
              styles.key,
              key === 'back' && styles.keyMuted,
              pressed && styles.pressed,
            ]}
          >
            {key === 'back' ? (
              <IconSymbol name="backspace-outline" size={22} color={theme.text} />
            ) : (
              <Text style={styles.keyLabel}>{key}</Text>
            )}
          </Pressable>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onDone}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [styles.done, pressed && styles.pressed]}
      >
        <Text style={styles.doneLabel}>Done</Text>
      </Pressable>
    </View>
  );
}

export default AmountKeypad;

const themedStyles = makeThemedStyles((theme) => ({
  panel: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center' as const,
    gap: 10,
    padding: 16,
    backgroundColor: theme.background,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  keys: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'space-between' as const,
    gap: 8,
  },
  key: {
    // Three to a row, whatever the screen width.
    width: '31%',
    paddingVertical: 13,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: theme.radii.control,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  keyMuted: {
    backgroundColor: theme.border,
    borderColor: theme.border,
  },
  keyLabel: {
    ...font(theme, 'medium'),
    fontSize: 24,
    color: theme.text,
  },
  done: {
    alignItems: 'center' as const,
    paddingVertical: 12,
    borderRadius: theme.radii.control,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  doneLabel: {
    ...font(theme, 'semibold'),
    fontSize: 15,
    color: theme.primary,
  },
  pressed: {
    opacity: 0.7,
  },
}));
