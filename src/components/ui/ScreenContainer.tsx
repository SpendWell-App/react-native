import { View } from 'react-native';
import type { ReactNode } from 'react';

import { makeThemedStyles } from '../../theme/themedStyles';
import { useTheme } from '../../theme/useTheme';

type ScreenContainerProps = {
  children: ReactNode;
};

function ScreenContainer({ children }: ScreenContainerProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  return <View style={styles.container}>{children}</View>;
}

export default ScreenContainer;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    padding: 16,
  },
}));
