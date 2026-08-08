import { Pressable, Switch, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { useTheme } from '../../../theme/useTheme';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { formatMinor } from '../../../utils/currency';
import { formatDate } from '../../../utils/date';
import type { RecurringRule } from '../../../types';

const UNIT_BY_FREQUENCY = {
  daily: 'days',
  weekly: 'weeks',
  monthly: 'months',
  yearly: 'years',
} as const;

function scheduleLabel(rule: RecurringRule): string {
  if (rule.kind === 'one_off_debit') {
    return 'one-off';
  }
  if (rule.interval === 1) {
    return rule.frequency;
  }
  return `every ${rule.interval} ${UNIT_BY_FREQUENCY[rule.frequency]}`;
}

type RecurringListItemProps = {
  rule: RecurringRule;
  onPress: () => void;
  onToggleActive: (isActive: boolean) => void;
};

function RecurringListItem({ rule, onPress, onToggleActive }: RecurringListItemProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const categories = useCategoriesStore((state) => state.categories);
  const category = categories.find((item) => item.id === rule.categoryId);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: category?.colorHex ?? theme.textMuted },
          ]}
        >
          <IconSymbol
            name={rule.kind === 'direct_debit' ? 'refresh' : 'calendar-clock'}
            size={18}
            color="#FFFFFF"
          />
        </View>
        <View style={styles.details}>
          <Text style={styles.name}>{rule.name}</Text>
          <Text style={styles.meta}>
            {rule.isActive ? `Next: ${formatDate(rule.nextDueDate)}` : 'Inactive'}
            {' · '}
            {scheduleLabel(rule)}
          </Text>
        </View>
        <Text style={styles.amount}>{formatMinor(rule.amountMinor)}</Text>
        <Switch
          value={rule.isActive}
          onValueChange={onToggleActive}
          trackColor={{ true: theme.primary }}
        />
      </Pressable>
    </View>
  );
}

export default RecurringListItem;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    borderRadius: 10,
    overflow: 'hidden' as const,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  pressed: {
    opacity: 0.75,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    color: theme.text,
  },
  meta: {
    fontSize: 12,
    color: theme.textMuted,
  },
  amount: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: theme.text,
  },
}));
