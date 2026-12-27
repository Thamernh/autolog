import type { Category, ServiceRecord, Vehicle } from './types';
import { addMonths, daysBetween } from './dates';

/**
 * Recommended service intervals for KSA driving (heat, dust, short city trips),
 * which manufacturers class as "severe": shorter than the brochure intervals.
 * Whichever of km or months comes first.
 */
export interface ScheduleRule { key: string; category: Category; everyKm?: number; everyMonths?: number }
export const KSA_SCHEDULE: ScheduleRule[] = [
  { key: 'oil', category: 'oil', everyKm: 10000, everyMonths: 6 },
  { key: 'tyres', category: 'tyres', everyKm: 10000, everyMonths: 12 },
  { key: 'brakes', category: 'brakes', everyKm: 20000, everyMonths: 12 },
  { key: 'ac', category: 'ac', everyMonths: 12 },
  { key: 'battery', category: 'battery', everyMonths: 24 },
  { key: 'fluids', category: 'fluids', everyKm: 40000, everyMonths: 24 },
];

export type ScheduleStatus = 'overdue' | 'soon' | 'ok' | 'never';
export interface ScheduleItem {
  rule: ScheduleRule;
  last: ServiceRecord | null;
  dueKm: number | null;
  dueDate: string | null;
  kmLeft: number | null;
  daysLeft: number | null;
  status: ScheduleStatus;
}

export function serviceSchedule(vehicle: Vehicle, records: ServiceRecord[], today: string, rules = KSA_SCHEDULE): ScheduleItem[] {
  const mine = records.filter((r) => r.vehicleId === vehicle.id);
  return rules.map((rule) => {
    const last = mine.filter((r) => r.category === rule.category).sort((a, b) => (a.serviceDate < b.serviceDate ? 1 : -1))[0] ?? null;
    if (!last) return { rule, last, dueKm: null, dueDate: null, kmLeft: null, daysLeft: null, status: 'never' as const };
    const dueKm = rule.everyKm && last.odometerKm != null ? last.odometerKm + rule.everyKm : null;
    const dueDate = rule.everyMonths ? addMonths(last.serviceDate, rule.everyMonths) : null;
    const kmLeft = dueKm != null ? dueKm - vehicle.odometerKm : null;
    const daysLeft = dueDate ? daysBetween(today, dueDate) : null;
    const over = (kmLeft != null && kmLeft < 0) || (daysLeft != null && daysLeft < 0);
    const soon = (kmLeft != null && kmLeft <= 1500) || (daysLeft != null && daysLeft <= 30);
    return { rule, last, dueKm, dueDate, kmLeft, daysLeft, status: over ? 'overdue' : soon ? 'soon' : 'ok' };
  });
}

/** Same kind of repair on the same car at least twice within `months`: worth a proper diagnosis. */
export function recurringProblems(records: ServiceRecord[], today: string, months = 12): { vehicleId: string; category: Category; count: number; last: ServiceRecord }[] {
  const since = addMonths(today, -months);
  const groups = new Map<string, ServiceRecord[]>();
  for (const r of records) {
    if (r.type !== 'repair' || r.serviceDate < since) continue;
    const k = `${r.vehicleId}|${r.category}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups.values()].filter((g) => g.length >= 2).map((g) => {
    const sorted = [...g].sort((a, b) => (a.serviceDate < b.serviceDate ? 1 : -1));
    return { vehicleId: g[0].vehicleId, category: g[0].category, count: g.length, last: sorted[0] };
  }).sort((a, b) => b.count - a.count);
}
