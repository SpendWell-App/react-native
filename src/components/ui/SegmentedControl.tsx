import { Pressable, Text, View } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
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
    borderRadius: theme.radii.control,
    padding: 2,
    marginBottom: 12,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center' as const,
    borderRadius: theme.radii.control - 2,
  },
  segmentActive: {
    backgroundColor: theme.surface,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
  },
  labelActive: {
    ...font(theme, 'semibold'),
    color: theme.text,
  },
}));
