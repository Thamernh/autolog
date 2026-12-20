import type { Category, Extraction, ServiceRecord, Vehicle } from './types';

export type Period = 'year' | '12m' | 'all';

export function inPeriod(iso: string, period: Period, today: string): boolean {
  if (period === 'all') return true;
  if (period === 'year') return iso.slice(0, 4) === today.slice(0, 4);
  const [y, m] = today.split('-').map(Number);
  const start = `${y - 1}-${String(m).padStart(2, '0')}-01`;
  return iso >= start && iso <= today;
}

export interface SpendSummary {
  total: number;
  count: number;
  byCategory: { key: Category; total: number }[];
  byVehicle: { key: string; total: number }[];
  byWorkshop: { key: string; total: number; visits: number }[];
  byMonth: { key: string; total: number }[]; // yyyy-mm, oldest first, 12 entries
}

export function summariseSpend(records: ServiceRecord[], period: Period, today: string, vehicleId?: string): SpendSummary {
  const rs = records.filter((r) => inPeriod(r.serviceDate, period, today) && (!vehicleId || r.vehicleId === vehicleId));
  const sum = <K extends string>(key: (r: ServiceRecord) => K | null | undefined) => {
    const m = new Map<K, { total: number; visits: number }>();
    for (const r of rs) { const k = key(r); if (!k) continue; const e = m.get(k) ?? { total: 0, visits: 0 }; e.total += r.costSar ?? 0; e.visits += 1; m.set(k, e); }
    return [...m.entries()].map(([key, v]) => ({ key, ...v })).sort((a, b) => b.total - a.total);
  };
  const [y, mo] = today.split('-').map(Number);
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(Date.UTC(y, mo - 12 + i, 1)); return d.toISOString().slice(0, 7); });
  const byMonth = months.map((key) => ({ key, total: records.filter((r) => r.serviceDate.startsWith(key) && (!vehicleId || r.vehicleId === vehicleId)).reduce((a, r) => a + (r.costSar ?? 0), 0) }));
  return {
    total: rs.reduce((a, r) => a + (r.costSar ?? 0), 0),
    count: rs.length,
    byCategory: sum((r) => r.category).map(({ key, total }) => ({ key, total })),
    byVehicle: sum((r) => r.vehicleId).map(({ key, total }) => ({ key, total })),
    byWorkshop: sum((r) => r.workshopName?.trim() || null),
    byMonth,
  };
}

/** Answers "when did I last change the battery?" from the user's own records. */
export function findLastRecord(e: Extraction, records: ServiceRecord[], vehicles: Vehicle[]): ServiceRecord | null {
  const vehicle = e.vehicleHint ? vehicles.find((v) => `${v.make} ${v.model} ${v.nickname ?? ''}`.toLowerCase().includes(e.vehicleHint!.toLowerCase())) : undefined;
  const rs = records
    .filter((r) => (!e.category || r.category === e.category) && (!vehicle || r.vehicleId === vehicle.id))
    .sort((a, b) => (a.serviceDate < b.serviceDate ? 1 : -1));
  return rs[0] ?? null;
}
