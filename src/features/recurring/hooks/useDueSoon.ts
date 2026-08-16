import { useRecurringStore } from '../../../stores/useRecurringStore';
import type { RecurringRule } from '../../../types';

const DUE_SOON_DAYS = 7;

export function useDueSoon(): RecurringRule[] {
  const rules = useRecurringStore((state) => state.rules);
  const nowIso = new Date().toISOString();
  const horizon = new Date();
  horizon.setDate(horizon.getDate() + DUE_SOON_DAYS);
  const horizonIso = horizon.toISOString();

  // Past due dates are excluded: the backend materializes them into real
  // transactions on app boot and again nightly, so a rule still sitting in the
  // past is waiting to fire, not upcoming.
  return rules
    .filter(
      (rule) =>
        rule.isActive && rule.nextDueDate >= nowIso && rule.nextDueDate <= horizonIso,
    )
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
}
