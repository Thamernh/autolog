import { describe, expect, it } from 'vitest';
import { parseUtterance, missingFields, buildFromExtraction, reminderStatus, warrantyStatus, addMonths, validateOdometer, splitVat } from '../src';

const today = '2026-12-20';
const raptor = { id: 'v1', make: 'Ford', model: 'F-150 Raptor', year: 2017, odometerKm: 137200 };

describe('parseUtterance', () => {
  it('extracts the English battery scenario', () => {
    const e = parseUtterance('I changed the battery today on my Ford Raptor at 138,000 kilometers. It cost 450 riyals, AC Delco, two years warranty.', today);
    expect(e).toMatchObject({ intent: 'record', category: 'battery', odometerKm: 138000, costSar: 450, brand: 'ACDelco', warrantyMonths: 24, serviceDate: today, vehicleHint: 'raptor' });
  });
  it('extracts the Saudi Arabic oil scenario', () => {
    const e = parseUtterance('غيرت زيت الموتر اليوم، ماشي ١٤٠ ألف، حطيت موبيل ون خمسة ثلاثين، وكلفني ٢٨٠ ريال، والتغيير الجاي بعد عشرة آلاف.', today);
    expect(e).toMatchObject({ intent: 'record', category: 'oil', odometerKm: 140000, costSar: 280, brand: 'Mobil 1', grade: '5W-30', nextIntervalKm: 10000 });
  });
  it('detects questions and problems', () => {
    expect(parseUtterance('When did I last change the battery?', today).intent).toBe('find');
    expect(parseUtterance('My Raptor makes a rattle on cold start', today).intent).toBe('problem');
    expect(parseUtterance('السيارة فيها طقطقة اذا شغلتها الصبح', today).intent).toBe('problem');
  });
  it('handles yesterday and k shorthand', () => {
    const e = parseUtterance('Did brakes yesterday at 98k for 520 SAR', today);
    expect(e).toMatchObject({ category: 'brakes', odometerKm: 98000, costSar: 520, serviceDate: '2026-12-19' });
  });
  it('reports missing fields', () => {
    expect(missingFields(parseUtterance('changed the oil', today))).toEqual(['odometerKm', 'costSar']);
  });
});

describe('rules', () => {
  it('builds record, warranty and reminder from battery', () => {
    const r = buildFromExtraction(parseUtterance('battery 138,000 km 450 riyals ACDelco two years warranty', today), raptor);
    expect(r.record).toMatchObject({ category: 'battery', odometerKm: 138000, costSar: 450, parts: 'ACDelco' });
    expect(r.warranty).toMatchObject({ months: 24, startDate: today });
    expect(r.reminders[0]).toMatchObject({ kind: 'warranty', dueDate: '2028-11-20' });
    expect(r.newOdometerKm).toBe(138000);
  });
  it('builds next oil change reminder', () => {
    const r = buildFromExtraction(parseUtterance('oil change 140k 280 riyals next change in 10,000', today), raptor);
    expect(r.reminders).toEqual([expect.objectContaining({ kind: 'service', dueKm: 150000 })]);
  });
  it('statuses', () => {
    expect(reminderStatus({ id: 'm', vehicleId: 'v1', title: 'Oil', kind: 'service', dueKm: 136000, done: false }, raptor, today).status).toBe('overdue');
    expect(warrantyStatus({ id: 'w', vehicleId: 'v1', item: 'x', startDate: '2025-06-30', months: 24 }, today).status).toBe('active');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(validateOdometer(13800, 137200)).toBe('lower');
    expect(splitVat(115)).toEqual({ net: 100, vat: 15 });
  });
});

import { summariseSpend, findLastRecord, inPeriod } from '../src';
describe('insights', () => {
  const recs = [
    { id: 'a', vehicleId: 'v1', type: 'maintenance', category: 'battery', title: 'Battery', serviceDate: '2026-12-01', odometerKm: 138000, costSar: 450, workshopName: 'Desert Torque', source: 'voice', hasInvoice: false },
    { id: 'b', vehicleId: 'v1', type: 'maintenance', category: 'oil', title: 'Oil', serviceDate: '2026-03-10', odometerKm: 130000, costSar: 280, workshopName: 'Desert Torque', source: 'manual', hasInvoice: false },
    { id: 'c', vehicleId: 'v2', type: 'maintenance', category: 'battery', title: 'Battery', serviceDate: '2024-05-10', odometerKm: 60000, costSar: 400, workshopName: null, source: 'manual', hasInvoice: false },
  ] as const;
  it('summarises spend', () => {
    const s = summariseSpend(recs as any, 'year', '2026-12-20');
    expect(s.total).toBe(730);
    expect(s.byWorkshop[0]).toEqual({ key: 'Desert Torque', total: 730, visits: 2 });
    expect(s.byMonth).toHaveLength(12);
    expect(s.byMonth[11]).toEqual({ key: '2026-12', total: 450 });
    expect(summariseSpend(recs as any, 'all', '2026-12-20').total).toBe(1130);
    expect(inPeriod('2026-01-01', '12m', '2026-12-20')).toBe(true);
    expect(inPeriod('2025-11-30', '12m', '2026-12-20')).toBe(false);
  });
  it('finds last record by voice question', () => {
    const e = parseUtterance('When did I last change the battery?', '2026-12-20');
    expect(findLastRecord(e, recs as any, [raptor as any])?.id).toBe('a');
    const ar = parseUtterance('متى آخر مرة غيرت البطارية؟', '2026-12-20');
    expect(ar.intent).toBe('find');
    expect(findLastRecord(ar, recs as any, [])?.id).toBe('a');
  });
});

describe('more categories', () => {
  const today = '2026-12-27';
  it.each([
    ['Transmission fluid change at 90,000 km, 650 riyals', 'fluids', 90000, 650],
    ['غيرت زيت القير على ٩٠ ألف بـ ٦٥٠ ريال', 'fluids', 90000, 650],
    ['New shock absorbers, 1,200 riyals', 'suspension', undefined, 1200],
    ['سويت ميزانية وترصيص ب ١٥٠ ريال', 'suspension', undefined, 150],
    ['Replaced spark plugs at 120k, 400 SAR', 'engine', 120000, 400],
    ['عبيت فريون المكيف ب ٢٠٠ ريال', 'ac', undefined, 200],
    ['Oil change today 140,000 km 280 riyals', 'oil', 140000, 280],
  ])('%s', (text, cat, km, cost) => {
    const e = parseUtterance(text, today);
    expect(e.category).toBe(cat);
    expect(e.odometerKm).toBe(km);
    expect(e.costSar).toBe(cost);
    expect(e.intent).toBe('record');
  });
});
