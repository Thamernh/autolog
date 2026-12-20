import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { reminderStatus, type Reminder, type Vehicle } from '@autolog/core';
import type { Dict } from './i18n';

const supported = Platform.OS !== 'web';
if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export async function requestNotifications(): Promise<boolean> {
  if (!supported) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

/**
 * Local notifications (no server needed): date reminders fire at 09:00 on the due day;
 * mileage reminders that are already due or within 1,500 km fire tomorrow at 09:00.
 * Rescheduled from scratch whenever reminders change.
 */
export async function syncReminderNotifications(reminders: Reminder[], vehicles: Vehicle[], today: string, t: Dict) {
  if (!supported) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = Date.now();
  for (const r of reminders.filter((x) => !x.done)) {
    const v = vehicles.find((x) => x.id === r.vehicleId);
    if (!v) continue;
    let when: Date | null = null;
    if (r.dueDate) when = new Date(`${r.dueDate}T09:00:00`);
    else if (r.dueKm != null && reminderStatus(r, v, today).status !== 'upcoming') { when = new Date(); when.setDate(when.getDate() + 1); when.setHours(9, 0, 0, 0); }
    if (!when || when.getTime() <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: r.kind === 'warranty' ? t.notifWarranty : t.notifService, body: `${r.title} · ${v.nickname || v.model}`, data: { vehicleId: v.id } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
    });
  }
}
