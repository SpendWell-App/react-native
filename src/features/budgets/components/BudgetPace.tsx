import { Text, View } from 'react-native';

import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';

type BudgetPaceProps = {
  spent: number;
  limit: number;
  month: string;
  color?: string;
};

export function monthLabel(month: string) {
  return new Date(month + '-01T00:00:00Z').toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const ticks = Array.from({ length: 50 }, (_, index) => index);

function BudgetPace({ spent, limit, month, color }: BudgetPaceProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const now = new Date();
  const [year, number] = month.split('-').map(Number);
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const current = now.toISOString().slice(0, 7) === month;
  const elapsed = now.getUTCDate() / days;
  const ratio = limit > 0 ? spent / limit : 0;
  const filledTicks = Math.round(ratio * ticks.length);
  const fill = spent > limit ? theme.danger : (color ?? theme.primary);
  const usage = limit > 0 ? Math.round(ratio * 100) + '% spent' : 'Zero limit';
  const pace = current ? Math.round(elapsed * 100) + '% of month elapsed' : '';

  return (
    <View>
      <View style={[styles.track, color && styles.compact]}>
        {ticks.map((index) => (
          <View
            key={index}
            style={[
              styles.tick,
              {
                backgroundColor: fill,
                opacity: index < filledTicks ? 1 : 0.18,
              },
            ]}
          />
        ))}
        {current && limit > 0 && (
          <View style={[styles.marker, { left: `${elapsed * 100}%` }]} />
        )}
      </View>
      {!color && (
        <View style={styles.labels}>
          <Text style={styles.text}>{usage}</Text>
          <Text style={styles.text}>{pace}</Text>
        </View>
      )}
    </View>
  );
}

export default BudgetPace;

const themedStyles = makeThemedStyles((theme) => ({
  track: { flexDirection: 'row' as const, gap: 3, height: 32, marginVertical: 10 },
  compact: { height: 8, gap: 2, marginVertical: 7 },
  tick: { flex: 1, borderRadius: 4 },
  marker: {
    position: 'absolute' as const,
    width: 2,
    top: -4,
    bottom: -4,
    marginLeft: -1,
    backgroundColor: theme.text,
  },
  labels: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    flexWrap: 'wrap' as const,
    gap: 4,
  },
  text: { ...font(theme, 'medium'), fontSize: 13, color: theme.text },
}));
