import { Text, View } from 'react-native';

import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { formatMinor } from '../../../utils/currency';
import type { BudgetRow } from '../hooks/useAnalyticsData';

type BudgetVsActualListProps = {
  rows: BudgetRow[];
};

function BudgetVsActualList({ rows }: BudgetVsActualListProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View>
      {rows.map(({ category, budgetMinor, spentMinor }) => {
        const ratio = budgetMinor > 0 ? spentMinor / budgetMinor : 0;
        const over = spentMinor > budgetMinor;
        return (
          <View key={category.id} style={styles.row}>
            <View style={styles.header}>
              <Text style={styles.name}>{category.name}</Text>
              <Text style={[styles.amounts, over && styles.amountsOver]}>
                {formatMinor(spentMinor)} / {formatMinor(budgetMinor)}
              </Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.min(ratio, 1) * 100}%` },
                  { backgroundColor: over ? theme.danger : category.colorHex },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

export default BudgetVsActualList;

const themedStyles = makeThemedStyles((theme) => ({
  row: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 4,
  },
  name: {
    ...font(theme),
    fontSize: 14,
    color: theme.text,
  },
  amounts: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
  amountsOver: {
    ...font(theme, 'semibold'),
    color: theme.danger,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.border,
    overflow: 'hidden' as const,
  },
  fill: {
    height: 8,
    borderRadius: 4,
  },
}));
