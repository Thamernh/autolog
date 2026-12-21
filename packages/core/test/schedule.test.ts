import { describe, expect, it } from 'vitest';
import { recurringProblems, serviceSchedule, type ServiceRecord } from '../src';

const today = '2026-12-21';
const v = { id: 'v1', make: 'Toyota', model: 'Camry', year: 2022, odometerKm: 60500 };
const rec = (p: Partial<ServiceRecord>): ServiceRecord => ({ id: Math.random().toString(), vehicleId: 'v1', type: 'maintenance', category: 'oil', title: 'x', serviceDate: '2026-10-01', odometerKm: 52000, costSar: 200, source: 'manual', hasInvoice: false, ...p });

describe('serviceSchedule', () => {
  it('uses the latest record and flags km overdue', () => {
    const items = serviceSchedule(v, [rec({ serviceDate: '2026-01-01', odometerKm: 40000 }), rec({ serviceDate: '2026-10-01', odometerKm: 50000 })], today);
    const oil = items.find((i) => i.rule.key === 'oil')!;
    expect(oil).toMatchObject({ dueKm: 60000, kmLeft: -500, dueDate: '2027-04-01', status: 'overdue' });
  });
  it('flags by date when km is fine', () => {
    const items = serviceSchedule(v, [rec({ category: 'ac', serviceDate: '2026-01-10', odometerKm: null })], today);
    expect(items.find((i) => i.rule.key === 'ac')).toMatchObject({ dueDate: '2027-01-10', daysLeft: 20, status: 'soon' });
  });
  it('marks never-done items', () => {
    expect(serviceSchedule(v, [], today).every((i) => i.status === 'never')).toBe(true);
  });
  it('ignores other vehicles', () => {
    expect(serviceSchedule(v, [rec({ vehicleId: 'v2' })], today)[0].status).toBe('never');
  });
});

describe('recurringProblems', () => {
  it('groups repeat repairs of one kind within 12 months', () => {
    const rs = [
      rec({ type: 'repair', category: 'ac', serviceDate: '2026-03-01' }), rec({ type: 'repair', category: 'ac', serviceDate: '2026-09-01' }),
      rec({ type: 'repair', category: 'brakes', serviceDate: '2026-05-01' }),
      rec({ type: 'repair', category: 'engine', serviceDate: '2025-06-01' }), rec({ type: 'repair', category: 'engine', serviceDate: '2026-02-01' }),
      rec({ type: 'maintenance', category: 'oil' }), rec({ type: 'maintenance', category: 'oil' }),
    ];
    const out = recurringProblems(rs, today);
    expect(out.map((x) => [x.category, x.count, x.last.serviceDate])).toEqual([['ac', 2, '2026-09-01']]);
  });
});
