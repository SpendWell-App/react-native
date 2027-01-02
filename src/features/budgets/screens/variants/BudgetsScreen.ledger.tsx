import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAnalyticsData } from '../../../analytics/hooks/useAnalyticsData';
import BudgetPace, { monthLabel } from '../../components/BudgetPace';
import EmptyState from '../../../../components/ui/EmptyState';
import MoneyHeading from '../../../../components/ui/MoneyHeading';
import IconSymbol from '../../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../../theme/themedStyles';
import { font } from '../../../../theme/typography';
import { useTheme } from '../../../../theme/useTheme';
import { useCategoriesStore } from '../../../../stores/useCategoriesStore';
import { formatMinor } from '../../../../utils/currency';
import { monthKey } from '../../../../utils/date';
import type { RootStackNavigationProp } from '../../../../types';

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

  const month = monthKey(new Date().toISOString());
  function editHandler(categoryId?: string) {
    rootNavigation?.navigate('ManageCategory', { categoryId });
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
        <Text style={styles.label}>{monthLabel(month)}</Text>
      </View>
      {budgetRows.length > 0 && (
        <View style={styles.summary}>
          <Text style={styles.label}>
            {remaining < 0 ? 'Over category budgets' : 'Left across category budgets'}
          </Text>
          <MoneyHeading
            amountMinor={Math.abs(remaining)}
            size={40}
            color={remaining < 0 ? theme.danger : theme.text}
          />
          <BudgetPace spent={totalSpent} limit={totalBudget} month={month} />
          <View style={styles.totals}>
            <Text style={styles.label}>{formatMinor(totalSpent)} spent</Text>
            <Text style={styles.label}>{formatMinor(totalBudget)} limit</Text>
          </View>
        </View>
      )}
      <View style={styles.header}>
        <Text style={styles.section}>By category</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => editHandler()}
          style={styles.link}
        >
          <Text style={styles.action}>+ New budget</Text>
        </Pressable>
      </View>
      {budgetRows.length === 0 && (
        <EmptyState
          title="No budgets yet"
          message="Set a monthly limit on a category to start tracking."
        />
      )}
      {budgetRows.map(({ category, spentMinor, budgetMinor }) => {
        const left = budgetMinor - spentMinor;
        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            style={styles.item}
            onPress={() => editHandler(category.id)}
          >
            <View
              style={[styles.icon, { backgroundColor: category.colorHex + '25' }]}
            >
              <IconSymbol name={category.iconName} size={21} />
            </View>
            <View style={styles.flex}>
              <View style={styles.line}>
                <Text style={styles.name}>{category.name}</Text>
                <Text style={[styles.value, left < 0 && styles.warn]}>
                  {formatMinor(spentMinor)}{' '}
                  <Text style={styles.note}>of {formatMinor(budgetMinor)}</Text>
                </Text>
              </View>
              <BudgetPace
                spent={spentMinor}
                limit={budgetMinor}
                month={month}
                color={category.colorHex}
              />
              <View style={styles.line}>
                <Text style={[styles.note, left < 0 && styles.warn]}>
                  {formatMinor(Math.abs(left))} {left < 0 ? 'over' : 'left'}
                </Text>
                {budgetMinor > 0 && (
                  <Text style={styles.note}>
                    {Math.round((100 * spentMinor) / budgetMinor)}%
                  </Text>
                )}
              </View>
            </View>
          </Pressable>
        );
      })}
      {unbudgeted.length > 0 && <Text style={styles.section}>No limit set</Text>}
      {unbudgeted.map((category) => (
        <Pressable
          key={category.id}
          accessibilityRole="button"
          style={styles.item}
          onPress={() => editHandler(category.id)}
        >
          <IconSymbol name={category.iconName} size={21} />
          <Text style={[styles.name, styles.flex]}>{category.name}</Text>
          <Text style={styles.action}>Set budget</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export default BudgetsScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: { flex: 1, backgroundColor: theme.background },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center' as const,
  },
  header: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    minHeight: 52,
    gap: 6,
  },
  title: {
    ...font(theme, 'bold'),
    fontSize: 30,
    letterSpacing: -1,
    color: theme.text,
  },
  section: {
    ...font(theme, 'bold'),
    fontSize: 20,
    letterSpacing: -0.5,
    color: theme.text,
    marginVertical: 12,
  },
  summary: {
    backgroundColor: theme.primarySoft,
    borderRadius: theme.radii.card,
    padding: 16,
    marginVertical: 6,
  },
  label: { ...font(theme, 'medium'), fontSize: 14, color: theme.text },
  totals: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'space-between' as const,
    marginTop: 12,
    gap: 4,
  },
  link: { minHeight: 48, justifyContent: 'center' as const },
  action: { ...font(theme, 'bold'), fontSize: 14, color: theme.primary },
  item: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    paddingVertical: 8,
    minHeight: 52,
  },
  icon: {
    width: 42,
    height: 42,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: 21,
  },
  flex: { flex: 1 },
  line: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'baseline' as const,
    justifyContent: 'space-between' as const,
    columnGap: 6,
  },
  name: { ...font(theme, 'bold'), fontSize: 16, color: theme.text },
  value: {
    ...font(theme, 'semibold'),
    fontSize: 14,
    color: theme.text,
    fontVariant: ['tabular-nums' as const],
  },
  note: { ...font(theme, 'medium'), fontSize: 13, color: theme.textMuted },
  warn: { color: theme.danger },
}));
