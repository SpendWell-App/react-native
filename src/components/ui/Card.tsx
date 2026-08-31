import { View } from 'react-native';
import type { ReactNode } from 'react';

import { makeThemedStyles } from '../../theme/themedStyles';
import { useTheme } from '../../theme/useTheme';

type CardProps = {
  children: ReactNode;
};

function Card({ children }: CardProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  return <View style={styles.card}>{children}</View>;
}

export default Card;

const themedStyles = makeThemedStyles((theme) => ({
  card: {
    backgroundColor: theme.surface,
    borderRadius: theme.radii.card,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
}));
