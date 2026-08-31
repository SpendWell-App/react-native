import { Text, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { formatMinor } from '../../../utils/currency';
import type { CategoryTotal } from '../hooks/useAnalyticsData';

type CategoryDonutProps = {
  totals: CategoryTotal[];
};

function CategoryDonut({ totals }: CategoryDonutProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const grandTotal = totals.reduce((sum, item) => sum + item.totalMinor, 0);
  const data = totals.map((item) => ({
    value: item.totalMinor,
    color: item.category.colorHex,
  }));

  return (
    <View style={styles.container}>
      <PieChart
        data={data}
        donut
        radius={90}
        innerRadius={58}
        backgroundColor={theme.surface}
        centerLabelComponent={() => (
          <View style={styles.center}>
            <Text style={styles.centerAmount}>{formatMinor(grandTotal)}</Text>
            <Text style={styles.centerLabel}>spent</Text>
          </View>
        )}
      />
      <View style={styles.legend}>
        {totals.map((item) => (
          <View key={item.category.id} style={styles.legendRow}>
            <View
              style={[styles.legendDot, { backgroundColor: item.category.colorHex }]}
            />
            <Text style={styles.legendName}>{item.category.name}</Text>
            <Text style={styles.legendAmount}>{formatMinor(item.totalMinor)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default CategoryDonut;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    alignItems: 'center' as const,
  },
  center: {
    alignItems: 'center' as const,
  },
  centerAmount: {
    ...font(theme, 'bold'),
    fontSize: 16,
    color: theme.text,
  },
  centerLabel: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
  },
  legend: {
    alignSelf: 'stretch' as const,
    marginTop: 12,
  },
  legendRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: 3,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendName: {
    ...font(theme),
    flex: 1,
    fontSize: 14,
    color: theme.text,
  },
  legendAmount: {
    ...font(theme, 'semibold'),
    fontSize: 14,
    color: theme.text,
  },
}));
