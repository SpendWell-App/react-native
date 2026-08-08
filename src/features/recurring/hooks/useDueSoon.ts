import { useRecurringStore } from '../../../stores/useRecurringStore';
import type { RecurringRule } from '../../../types';

const DUE_SOON_DAYS = 7;

export function useDueSoon(): RecurringRule[] {
  const rules = useRecurringStore((state) => state.rules);
  const horizon = new Date();
  horizon.setDate(horizon.getDate() + DUE_SOON_DAYS);
  const horizonIso = horizon.toISOString();

  return rules
    .filter((rule) => rule.isActive && rule.nextDueDate <= horizonIso)
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
}
