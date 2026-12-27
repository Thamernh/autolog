import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { documentAlertDates, reminderStatus, type CarDocument, type Locale, type Reminder, type Vehicle } from '@autolog/core';
import { DOC_LABEL, fill, type Dict } from './i18n';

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
export async function syncReminderNotifications(reminders: Reminder[], vehicles: Vehicle[], today: string, t: Dict, documents: CarDocument[] = [], lang: Locale = 'en') {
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
  // Documents: 30 days before, 7 days before, and on the expiry day, at 09:00.
  for (const d of documents) {
    const v = d.vehicleId ? vehicles.find((x) => x.id === d.vehicleId) : null;
    const name = d.kind === 'other' && d.label ? d.label : DOC_LABEL[d.kind][lang];
    for (const a of documentAlertDates(d, today)) {
      const when = new Date(`${a.date}T09:00:00`);
      if (when.getTime() <= now) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: a.daysBefore ? t.notifDocSoon : t.notifDocToday, body: `${name}${v ? ` · ${v.nickname || v.model}` : ''}${a.daysBefore ? ` · ${fill(t.inDays, { n: a.daysBefore })}` : ''}`, data: { documentId: d.id } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
      });
    }
  }
}
