import { Text, useWindowDimensions } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';
import { formatMinor } from '../../utils/currency';

type MoneyHeadingProps = {
  amountMinor: number;
  size: number;
  color?: string;
};

function MoneyHeading({ amountMinor, size, color }: MoneyHeadingProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const { width } = useWindowDimensions();
  const amount = formatMinor(amountMinor);
  // Reserve room for the widest screen gutters and panel padding. Native
  // auto-fit handles font scaling and differences in glyph measurements.
  const available = Math.min(width, 680) - 72;
  const fontSize = Math.min(size, available / (amount.length * 0.6));

  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      style={[styles.amount, { fontSize, color: color ?? theme.text }]}
    >
      {amount}
    </Text>
  );
}

export default MoneyHeading;

const themedStyles = makeThemedStyles((theme) => ({
  amount: {
    ...font(theme, 'display'),
    fontVariant: ['tabular-nums' as const],
    letterSpacing: -1,
    marginVertical: 4,
  },
}));
