import { Text, View } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

type EmptyStateProps = {
  title: string;
  message?: string;
};

function EmptyState({ title, message }: EmptyStateProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

export default EmptyState;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    padding: 24,
  },
  title: {
    ...font(theme, 'semibold'),
    fontSize: 17,
    color: theme.text,
    marginBottom: 6,
    textAlign: 'center' as const,
  },
  message: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
    textAlign: 'center' as const,
  },
}));
