import notifee, { AlarmType, AndroidImportance, TimestampTrigger, TriggerType } from '@notifee/react-native';
import { getNotificationsEnabled } from './preferences';

/** Schedules two local notifications for a saved show: a 5-minutes-before
 * nudge, and a more prominent one right at start time. Replaces the web
 * app's .ics-download reminder flow with native notifications, since RN
 * has direct access to the OS notification scheduler. Respects the Profile
 * screen's notification preference toggle.
 *
 * Both triggers use AlarmType.SET_AND_ALLOW_WHILE_IDLE (not the *_EXACT_*
 * variant) — this keeps delivery reasonably prompt even under Doze without
 * requiring Android 12+'s SCHEDULE_EXACT_ALARM permission, which a plain
 * "stronger notification" (as opposed to a true alarm-clock override)
 * shouldn't need to ask for. */
export async function scheduleShowReminder(showId: number, title: string, start: Date): Promise<void> {
  if (!(await getNotificationsEnabled())) return;
  await notifee.requestPermission();

  const nudgeChannelId = await notifee.createChannel({
    id: 'show-reminders',
    name: 'Show reminders',
    importance: AndroidImportance.HIGH,
  });
  const startChannelId = await notifee.createChannel({
    id: 'show-start',
    name: 'Show starting now',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [300, 500, 300, 500],
  });

  const nudgeTimestamp = start.getTime() - 5 * 60_000;
  if (nudgeTimestamp > Date.now()) {
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: nudgeTimestamp,
      alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE },
    };
    await notifee.createTriggerNotification(
      {
        id: `show-${showId}-${start.getTime()}`,
        title: 'Starting in 5 minutes',
        body: title,
        android: { channelId: nudgeChannelId, pressAction: { id: 'default' } },
      },
      trigger,
    );
  }

  if (start.getTime() > Date.now()) {
    const startTrigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: start.getTime(),
      alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE },
    };
    await notifee.createTriggerNotification(
      {
        id: `show-start-${showId}-${start.getTime()}`,
        title: `${title} is starting now`,
        body: 'Tap to tune in to Redemption Radio.',
        android: {
          channelId: startChannelId,
          pressAction: { id: 'default' },
          importance: AndroidImportance.HIGH,
          vibrationPattern: [300, 500, 300, 500],
        },
      },
      startTrigger,
    );
  }
}

export async function cancelShowReminder(showId: number, startMs: number): Promise<void> {
  await notifee.cancelTriggerNotification(`show-${showId}-${startMs}`);
  await notifee.cancelTriggerNotification(`show-start-${showId}-${startMs}`);
}
