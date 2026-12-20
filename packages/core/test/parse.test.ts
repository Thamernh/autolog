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
