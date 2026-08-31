import { Text, View } from 'react-native';
import type { ReactNode } from 'react';

import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

type FormRowProps = {
  label: string;
  children: ReactNode;
};

function FormRow({ label, children }: FormRowProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.control}>{children}</View>
    </View>
  );
}

export default FormRow;

const themedStyles = makeThemedStyles((theme) => ({
  row: {
    marginBottom: 12,
  },
  label: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 4,
  },
  // Deliberately not a row: a control that wants its children side by side
  // lays them out itself. Forcing a row here collapsed any full-width control
  // (SegmentedControl sizes its segments with flex: 1) to zero width.
  control: {
    alignItems: 'stretch' as const,
  },
}));
