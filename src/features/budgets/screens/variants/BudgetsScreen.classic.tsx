import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import BudgetVsActualList from '../../../analytics/components/BudgetVsActualList';
import { useAnalyticsData } from '../../../analytics/hooks/useAnalyticsData';
import Button from '../../../../components/ui/Button';
import Card from '../../../../components/ui/Card';
import EmptyState from '../../../../components/ui/EmptyState';
import IconSymbol from '../../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useCategoriesStore } from '../../../../stores/useCategoriesStore';
import { formatMinor } from '../../../../utils/currency';
import type { RootStackNavigationProp } from '../../../../types';

function BudgetsScreen() {
  const theme = useTheme();
  const styles = themedStyles(theme);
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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {budgetRows.length > 0 ? (
        <Card>
          <Text style={styles.summaryLabel}>This month</Text>
          <Text style={styles.summaryAmount}>
            {formatMinor(totalSpent)}{' '}
            <Text style={styles.summaryOf}>of {formatMinor(totalBudget)}</Text>
          </Text>
          <Text
            style={[
              styles.summaryRemaining,
              remaining < 0 && styles.summaryOver,
            ]}
          >
            {remaining >= 0
              ? `${formatMinor(remaining)} left to spend`
              : `${formatMinor(-remaining)} over budget`}
          </Text>
        </Card>
      ) : null}

      <Text style={styles.sectionTitle}>Category budgets</Text>
      <Card>
        {budgetRows.length === 0 ? (
          <EmptyState
            title="No budgets yet"
            message="Set a monthly limit on a category below to start tracking."
          />
        ) : (
          <BudgetVsActualList rows={budgetRows} />
        )}
      </Card>

      {unbudgeted.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Not budgeted yet</Text>
          <Card>
            {unbudgeted.map((category) => (
              <Pressable
                key={category.id}
                onPress={() =>
                  rootNavigation?.navigate('ManageCategory', {
                    categoryId: category.id,
                  })
                }
                style={({ pressed }) => [styles.unbudgetedRow, pressed && styles.pressed]}
              >
                <View
                  style={[styles.dot, { backgroundColor: category.colorHex }]}
                />
                <Text style={styles.unbudgetedName}>{category.name}</Text>
                <Text style={styles.setBudget}>Set budget</Text>
                <IconSymbol name="chevron-right" size={18} color={theme.textMuted} />
              </Pressable>
            ))}
          </Card>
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
    padding: 16,
    paddingBottom: 32,
  },
  summaryLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
  summaryAmount: {
    ...font(theme, 'bold'),
    fontSize: 26,
    color: theme.text,
    marginTop: 2,
  },
  summaryOf: {
    ...font(theme),
    fontSize: 15,
    color: theme.textMuted,
  },
  summaryRemaining: {
    ...font(theme),
    fontSize: 14,
    color: theme.income,
    marginTop: 4,
  },
  summaryOver: {
    color: theme.danger,
  },
  sectionTitle: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 12,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
  },
  unbudgetedRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: 8,
    gap: 8,
  },
  pressed: {
    opacity: 0.75,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  unbudgetedName: {
    ...font(theme),
    flex: 1,
    fontSize: 15,
    color: theme.text,
  },
  setBudget: {
    ...font(theme),
    fontSize: 13,
    color: theme.primary,
  },
}));
