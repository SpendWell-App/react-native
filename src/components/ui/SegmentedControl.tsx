import { Pressable, Text, View } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { useTheme } from '../../theme/useTheme';

type SegmentedControlProps = {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
};

function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          android_ripple={{ color: theme.ripple }}
          style={({ pressed }) => [
            styles.segment,
            option.value === value && styles.segmentActive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.label,
              option.value === value && styles.labelActive,
            ]}
          >
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default SegmentedControl;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    flexDirection: 'row' as const,
    backgroundColor: theme.border,
    borderRadius: 8,
    padding: 2,
    marginBottom: 12,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center' as const,
    borderRadius: 6,
  },
  segmentActive: {
    backgroundColor: theme.surface,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    fontSize: 14,
    color: theme.textMuted,
  },
  labelActive: {
    color: theme.text,
    fontWeight: '600' as const,
  },
}));
