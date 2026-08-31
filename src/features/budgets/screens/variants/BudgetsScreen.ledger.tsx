import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAnalyticsData } from '../../../analytics/hooks/useAnalyticsData';
import Button from '../../../../components/ui/Button';
import EmptyState from '../../../../components/ui/EmptyState';
import IconSymbol from '../../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useCategoriesStore } from '../../../../stores/useCategoriesStore';
import { formatMinor } from '../../../../utils/currency';
import type { BudgetRow } from '../../../analytics/hooks/useAnalyticsData';
import type { RootStackNavigationProp } from '../../../../types';

function percentOf(spentMinor: number, budgetMinor: number): number {
  if (budgetMinor <= 0) {
    return 0;
  }
  return Math.min((spentMinor / budgetMinor) * 100, 100);
}

function BudgetsScreen() {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const insets = useSafeAreaInsets();
  const categories = useCategoriesStore((state) => state.categories);
  const { budgetRows } = useAnalyticsData([], null, null);
  const navigation = useNavigation();
  const rootNavigation = navigation.getParent<RootStackNavigationProp>();

  const totalBudget = budgetRows.reduce((sum, row) => sum + row.budgetMinor, 0);
  const totalSpent = budgetRows.reduce((sum, row) => sum + row.spentMinor, 0);
  const remaining = totalBudget - totalSpent;
  const unbudgeted = categories.filter(
    (category) => !category.parentId && category.monthlyBudgetMinor === null,
  );

  // A limit only means something against how much of the month is gone, so
  // every bar is read against the same tick.
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const pacePercent = (now.getDate() / daysInMonth) * 100;
  const totalPercent = percentOf(totalSpent, totalBudget);

  function categoryRow(row: BudgetRow) {
    const percent = percentOf(row.spentMinor, row.budgetMinor);
    const over = row.spentMinor > row.budgetMinor;
    const ahead = !over && percent > pacePercent;
    const left = row.budgetMinor - row.spentMinor;

    return (
      <Pressable
        key={row.category.id}
        onPress={() =>
          rootNavigation?.navigate('ManageCategory', { categoryId: row.category.id })
        }
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={styles.rowHeader}>
          <View style={[styles.dot, { backgroundColor: row.category.colorHex }]} />
          <Text style={styles.rowName} numberOfLines={1}>
            {row.category.name}
          </Text>
          <Text style={[styles.rowAmount, over && styles.rowAmountOver]}>
            {formatMinor(row.spentMinor)} of {formatMinor(row.budgetMinor)}
          </Text>
        </View>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${percent}%` },
              { backgroundColor: over ? theme.danger : row.category.colorHex },
            ]}
          />
          <View style={[styles.pace, { left: `${pacePercent}%` }]} />
        </View>
        {over || ahead ? (
          <View style={styles.note}>
            <IconSymbol name="alert-outline" size={13} color={theme.danger} />
            <Text style={styles.noteLabel}>
              {over
                ? `${formatMinor(-left)} over with ${daysInMonth - now.getDate()} days to go`
                : `${formatMinor(left)} left with ${daysInMonth - now.getDate()} days to go`}
            </Text>
          </View>
        ) : null}
      </Pressable>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
    >
      <Text style={styles.title}>Budgets</Text>

      {budgetRows.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryText}>
              <Text style={styles.eyebrow}>Spent this month</Text>
              <Text style={styles.summaryAmount}>{formatMinor(totalSpent)}</Text>
            </View>
            <View style={styles.summaryRight}>
              <Text
                style={[styles.summaryLeft, remaining < 0 && styles.rowAmountOver]}
              >
                {remaining < 0
                  ? formatMinor(-remaining)
                  : formatMinor(remaining)}
              </Text>
              <Text style={styles.eyebrowQuiet}>
                {remaining < 0 ? 'over' : 'left'} of {formatMinor(totalBudget)}
              </Text>
            </View>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${totalPercent}%` },
                { backgroundColor: remaining < 0 ? theme.danger : theme.primary },
              ]}
            />
            <View style={[styles.pace, { left: `${pacePercent}%` }]} />
          </View>
          <View style={styles.summaryFooter}>
            <Text style={styles.footerNote}>
              Day {now.getDate()} of {daysInMonth} — the tick is an even month
            </Text>
            <Text
              style={[
                styles.badge,
                totalPercent > pacePercent && styles.badgeBehind,
              ]}
            >
              {totalPercent > pacePercent ? 'Too fast' : 'On track'}
            </Text>
          </View>
        </View>
      ) : null}

      <Text style={styles.eyebrow}>By category</Text>
      {budgetRows.length === 0 ? (
        <View style={styles.card}>
          <EmptyState
            title="No budgets yet"
            message="Set a monthly limit on a category to start tracking."
          />
        </View>
      ) : (
        <View style={styles.rows}>{budgetRows.map(categoryRow)}</View>
      )}

      {unbudgeted.length > 0 ? (
        <>
          <Text style={styles.eyebrow}>No limit set</Text>
          <View style={styles.card}>
            {unbudgeted.map((category, index) => (
              <Pressable
                key={category.id}
                onPress={() =>
                  rootNavigation?.navigate('ManageCategory', {
                    categoryId: category.id,
                  })
                }
                style={({ pressed }) => [
                  styles.unbudgetedRow,
                  index > 0 && styles.divided,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.dot, { backgroundColor: category.colorHex }]} />
                <Text style={styles.rowName}>{category.name}</Text>
                <Text style={styles.action}>Set budget</Text>
                <IconSymbol name="chevron-right" size={17} color={theme.textMuted} />
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      <Button
        title="New category with budget"
        mode="flat"
        onPress={() => rootNavigation?.navigate('ManageCategory')}
      />
    </ScrollView>
  );
}

export default BudgetsScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 14,
  },
  title: {
    ...font(theme, 'display'),
    fontSize: 30,
    color: theme.text,
  },
  eyebrow: {
    ...font(theme, 'semibold'),
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase' as const,
    color: theme.textMuted,
  },
  eyebrowQuiet: {
    ...font(theme),
    fontSize: 11,
    color: theme.textMuted,
  },
  card: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.card,
    padding: 16,
    gap: 11,
  },
  summaryHeader: {
    flexDirection: 'row' as const,
    alignItems: 'flex-end' as const,
    justifyContent: 'space-between' as const,
  },
  summaryText: {
    gap: 3,
  },
  summaryAmount: {
    ...font(theme, 'display'),
    fontSize: 38,
    color: theme.text,
  },
  summaryRight: {
    alignItems: 'flex-end' as const,
    gap: 2,
  },
  summaryLeft: {
    ...font(theme, 'semibold'),
    fontSize: 15,
    color: theme.text,
  },
  summaryFooter: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 10,
  },
  footerNote: {
    ...font(theme),
    flex: 1,
    fontSize: 12,
    color: theme.textMuted,
  },
  badge: {
    ...font(theme, 'bold'),
    fontSize: 11,
    color: theme.income,
    backgroundColor: theme.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    overflow: 'hidden' as const,
  },
  badgeBehind: {
    color: theme.danger,
    backgroundColor: 'transparent',
  },
  rows: {
    gap: 16,
  },
  row: {
    gap: 7,
  },
  rowHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 9,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },
  rowName: {
    ...font(theme, 'semibold'),
    flex: 1,
    fontSize: 14,
    color: theme.text,
  },
  rowAmount: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
  rowAmountOver: {
    ...font(theme, 'semibold'),
    color: theme.danger,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.border,
    justifyContent: 'center' as const,
  },
  fill: {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 5,
  },
  pace: {
    position: 'absolute' as const,
    top: -4,
    bottom: -4,
    width: 2,
    opacity: 0.45,
    backgroundColor: theme.text,
  },
  note: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
  },
  noteLabel: {
    ...font(theme, 'medium'),
    fontSize: 12,
    color: theme.danger,
  },
  unbudgetedRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 9,
    paddingVertical: 10,
  },
  divided: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  action: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.primary,
  },
  pressed: {
    opacity: 0.7,
  },
}));
