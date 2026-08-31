import { Text, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import type { MonthTotals } from '../hooks/useAnalyticsData';

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

type MonthlyTrendBarProps = {
  trend: MonthTotals[];
};

function MonthlyTrendBar({ trend }: MonthlyTrendBarProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const data = trend.flatMap((month) => {
    const label = MONTH_LABELS[parseInt(month.month.slice(5, 7), 10) - 1];
    return [
      {
        value: month.incomeMinor / 100,
        frontColor: theme.income,
        spacing: 2,
        label,
        labelWidth: 40,
      },
      {
        value: month.expenseMinor / 100,
        frontColor: theme.expense,
      },
    ];
  });

  return (
    <View>
      <BarChart
        data={data}
        barWidth={12}
        spacing={16}
        roundedTop
        noOfSections={4}
        yAxisTextStyle={styles.axisText}
        xAxisLabelTextStyle={styles.axisText}
        yAxisThickness={0}
        xAxisThickness={1}
        xAxisColor={theme.border}
        rulesColor={theme.border}
      />
      <View style={styles.legend}>
        <View style={[styles.legendDot, { backgroundColor: theme.income }]} />
        <Text style={styles.legendLabel}>Income</Text>
        <View style={[styles.legendDot, { backgroundColor: theme.expense }]} />
        <Text style={styles.legendLabel}>Expense</Text>
      </View>
    </View>
  );
}

export default MonthlyTrendBar;

const themedStyles = makeThemedStyles((theme) => ({
  axisText: {
    ...font(theme),
    fontSize: 11,
    color: theme.textMuted,
  },
  legend: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginTop: 8,
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
    marginRight: 10,
  },
}));
