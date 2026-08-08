import { View } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { useTheme } from '../../theme/useTheme';

function ListSeparator() {
  const theme = useTheme();
  const styles = themedStyles(theme);
  return <View style={styles.separator} />;
}

export default ListSeparator;

const themedStyles = makeThemedStyles((theme) => ({
  separator: {
    height: 1,
    backgroundColor: theme.border,
  },
}));
