import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { formatMinor } from '../utils/currency';
import type { RecurringRule } from '../types';

// Device-local concern (like theme), so this lives beside the API seam rather
// than behind it — Laravel will never own notification scheduling.

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let prepared = false;

async function ensurePrepared(): Promise<boolean> {
  if (!prepared) {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('due-payments', {
        name: 'Due payments',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    prepared = true;
  }
  const permission = await Notifications.requestPermissionsAsync();
  return permission.granted;
}

function dueNotificationDate(rule: RecurringRule): Date {
  // 9:00 local time on the due day.
  const date = new Date(rule.nextDueDate);
  date.setHours(9, 0, 0, 0);
  return date;
}

// One scheduled notification per active rule, keyed by rule id. Cancelling
// everything and rescheduling keeps the schedule consistent with the data no
// matter how rules changed (edits, deletions, cascade removals, processDue).
export async function syncDueNotifications(rules: RecurringRule[]): Promise<void> {
  try {
    const granted = await ensurePrepared();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!granted) {
      return;
    }
    const now = Date.now();
    for (const rule of rules) {
      if (!rule.isActive) {
        continue;
      }
      const date = dueNotificationDate(rule);
      if (date.getTime() <= now) {
        continue;
      }
      await Notifications.scheduleNotificationAsync({
        identifier: `rule-${rule.id}`,
        content: {
          title: `${rule.name} due today`,
          body: `${formatMinor(rule.amountMinor)} will be ${
            rule.type === 'expense' ? 'taken from' : 'added to'
          } your account.`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date,
          channelId: Platform.OS === 'android' ? 'due-payments' : undefined,
        },
      });
    }
  } catch {
    // Notifications are best-effort — never block data operations on them.
  }
}
