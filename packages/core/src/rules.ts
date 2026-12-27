import type { Extraction, Reminder, ServiceRecord, Vehicle, Warranty } from './types';
import { addDays, addMonths, daysBetween } from './dates';

/** Default service intervals for KSA conditions (heat + dust = "severe" schedule). */
export const DEFAULT_INTERVAL_KM: Partial<Record<string, number>> = { oil: 10000, tyres: 40000, brakes: 30000 };
export const WARRANTY_REMINDER_DAYS_BEFORE = 30;

export interface CommitResult {
  record: Omit<ServiceRecord, 'id'>;
  warranty?: Omit<Warranty, 'id' | 'recordId'>;
  reminders: Omit<Reminder, 'id' | 'sourceRecordId'>[];
  newOdometerKm?: number;
}

/** Turn a confirmed extraction into the rows to write. Pure: callers persist the result. */
export function buildFromExtraction(e: Extraction, vehicle: Vehicle, lang: 'en' | 'ar' = 'en'): CommitResult {
  if (!e.category) throw new Error('category required');
  const title = e.title ? e.title[lang] : e.category;
  const parts = [e.brand, e.grade].filter(Boolean).join(' ') || null;
  const date = e.serviceDate!;
  const record: Omit<ServiceRecord, 'id'> = {
    vehicleId: vehicle.id, type: 'maintenance', category: e.category, title, serviceDate: date,
    odometerKm: e.odometerKm ?? null, costSar: e.costSar ?? null, workshopName: e.workshopName ?? null,
    parts, notes: null, source: 'voice', hasInvoice: false,
  };
  const reminders: CommitResult['reminders'] = [];
  let warranty: CommitResult['warranty'];
  if (e.warrantyMonths) {
    const item = [e.brand, title].filter(Boolean).join(' ');
    warranty = { vehicleId: vehicle.id, item, brand: e.brand ?? null, startDate: date, months: e.warrantyMonths };
    const ends = addMonths(date, e.warrantyMonths);
    reminders.push({ vehicleId: vehicle.id, kind: 'warranty', title: lang === 'ar' ? `ينتهي ضمان ${item}` : `${item} warranty ends`, dueDate: addDays(ends, -WARRANTY_REMINDER_DAYS_BEFORE), dueKm: null, done: false });
  }
  const interval = e.nextIntervalKm ?? DEFAULT_INTERVAL_KM[e.category];
  const baseKm = e.odometerKm ?? vehicle.odometerKm;
  if (interval && (e.category === 'oil' || e.nextIntervalKm)) {
    reminders.push({ vehicleId: vehicle.id, kind: 'service', title: lang === 'ar' ? (e.title?.ar ?? title) : (e.title?.en ?? title), dueKm: baseKm + interval, dueDate: null, done: false });
  }
  const newOdometerKm = e.odometerKm && e.odometerKm > vehicle.odometerKm ? e.odometerKm : undefined;
  return { record, warranty, reminders, newOdometerKm };
}

export type ReminderStatus = 'overdue' | 'soon' | 'upcoming';
export function reminderStatus(r: Reminder, vehicle: Vehicle, today: string): { status: ReminderStatus; kmLeft?: number; daysLeft?: number } {
  if (r.dueKm != null) {
    const kmLeft = r.dueKm - vehicle.odometerKm;
    return { status: kmLeft < 0 ? 'overdue' : kmLeft <= 1500 ? 'soon' : 'upcoming', kmLeft };
  }
  const daysLeft = r.dueDate ? daysBetween(today, r.dueDate) : Infinity;
  return { status: daysLeft < 0 ? 'overdue' : daysLeft <= 30 ? 'soon' : 'upcoming', daysLeft };
}

export type WarrantyStatus = 'active' | 'expiring' | 'expired';
export function warrantyStatus(w: Warranty, today: string): { status: WarrantyStatus; endDate: string; daysLeft: number } {
  const endDate = addMonths(w.startDate, w.months);
  const daysLeft = daysBetween(today, endDate);
  return { status: daysLeft < 0 ? 'expired' : daysLeft <= 60 ? 'expiring' : 'active', endDate, daysLeft };
}

/** Odometer must not go backwards; flags likely typos (e.g. 13,800 instead of 138,000). */
export function validateOdometer(newKm: number, lastKm: number): 'ok' | 'lower' | 'jump' {
  if (newKm < lastKm) return 'lower';
  if (newKm - lastKm > 50000) return 'jump';
  return 'ok';
}

export const VAT_RATE = 0.15;
export const splitVat = (gross: number) => { const net = Math.round((gross / (1 + VAT_RATE)) * 100) / 100; return { net, vat: Math.round((gross - net) * 100) / 100 }; };

export type DocStatus = 'valid' | 'expiring' | 'expired';
export const DOC_ALERT_DAYS = [30, 7, 0] as const;
/** Expiring = within 30 days, the window in which Absher and insurers allow renewal without fuss. */
export function documentStatus(d: { expiryDate: string }, today: string): { status: DocStatus; daysLeft: number } {
  const daysLeft = daysBetween(today, d.expiryDate);
  return { status: daysLeft < 0 ? 'expired' : daysLeft <= DOC_ALERT_DAYS[0] ? 'expiring' : 'valid', daysLeft };
}

/** Dates (ISO) on which to alert about a document: 30 and 7 days before, and on the day. Past dates are dropped. */
export function documentAlertDates(d: { expiryDate: string }, today: string): { date: string; daysBefore: number }[] {
  return DOC_ALERT_DAYS.map((n) => ({ date: addDays(d.expiryDate, -n), daysBefore: n })).filter((x) => x.date >= today);
}
