import { Text, View } from 'react-native';
import type { ReactNode } from 'react';

import { makeThemedStyles } from '../../theme/themedStyles';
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
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 4,
  },
  control: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
  },
}));
