import { describe, expect, it } from 'vitest';
import { copyGarage, documentAlertDates, documentStatus, type GarageSnapshot, type GarageWriter } from '../src';

const today = '2026-12-21';

describe('documentStatus', () => {
  it('is valid more than 30 days out', () => expect(documentStatus({ expiryDate: '2027-02-01' }, today)).toEqual({ status: 'valid', daysLeft: 42 }));
  it('is expiring within 30 days, including the last day', () => {
    expect(documentStatus({ expiryDate: '2027-01-20' }, today).status).toBe('expiring');
    expect(documentStatus({ expiryDate: today }, today)).toEqual({ status: 'expiring', daysLeft: 0 });
  });
  it('is expired the day after', () => expect(documentStatus({ expiryDate: '2026-12-20' }, today)).toEqual({ status: 'expired', daysLeft: -1 }));
});

describe('documentAlertDates', () => {
  it('alerts 30 days, 7 days and on the day', () => {
    expect(documentAlertDates({ expiryDate: '2027-03-31' }, today)).toEqual([
      { date: '2027-03-01', daysBefore: 30 }, { date: '2027-03-24', daysBefore: 7 }, { date: '2027-03-31', daysBefore: 0 },
    ]);
  });
  it('drops alerts already in the past', () => {
    expect(documentAlertDates({ expiryDate: '2026-12-25' }, today).map((x) => x.daysBefore)).toEqual([0]);
  });
});

describe('copyGarage', () => {
  const src: GarageSnapshot = {
    vehicles: [{ id: 'lv1', make: 'Toyota', model: 'Land Cruiser', year: 2021, odometerKm: 90000 }, { id: 'lv2', make: 'Hyundai', model: 'Sonata', year: 2019, odometerKm: 60000 }],
    records: [
      { id: 'lr2', vehicleId: 'lv1', type: 'maintenance', category: 'oil', title: 'Oil', serviceDate: '2026-11-01', odometerKm: 90000, costSar: 280, source: 'voice', hasInvoice: true, invoiceUri: 'data:image/jpeg;base64,AAA' },
      { id: 'lr1', vehicleId: 'lv1', type: 'maintenance', category: 'battery', title: 'Battery', serviceDate: '2026-05-01', odometerKm: 80000, costSar: 450, source: 'manual', hasInvoice: false },
      { id: 'lr3', vehicleId: 'gone', type: 'repair', category: 'ac', title: 'Orphan', serviceDate: '2026-01-01', odometerKm: null, costSar: null, source: 'manual', hasInvoice: false },
    ],
    warranties: [{ id: 'lw', vehicleId: 'lv1', recordId: 'lr1', item: 'Battery', startDate: '2026-05-01', months: 24 }],
    reminders: [{ id: 'lm', vehicleId: 'lv1', sourceRecordId: 'lr2', kind: 'service', title: 'Oil', dueKm: 100000, done: false }],
    mileage: [{ id: 'l1', vehicleId: 'lv1', odometerKm: 85000, loggedOn: '2026-08-01', source: 'manual' }, { id: 'l2', vehicleId: 'lv1', odometerKm: 90000, loggedOn: '2026-11-01', source: 'record' }],
    documents: [
      { id: 'ld1', vehicleId: 'lv2', kind: 'insurance', provider: 'Tawuniya', expiryDate: '2027-04-01' },
      { id: 'ld2', vehicleId: null, kind: 'license', expiryDate: '2029-01-01' },
    ],
  };

  it('recreates everything with remapped links', async () => {
    let n = 0;
    const log: any[] = [];
    const next = (p: string) => `${p}${++n}`;
    const dst: GarageWriter = {
      addVehicle: async (v) => { const x = { ...v, id: next('cv') }; log.push(['v', x]); return x; },
      addRecord: async (r) => { const x = { ...r, id: next('cr') }; log.push(['r', x]); return x; },
      attachInvoice: async (id, uri) => { log.push(['i', id, uri]); },
      addWarranty: async (w) => { const x = { ...w, id: next('cw') }; log.push(['w', x]); return x; },
      addReminder: async (m) => { const x = { ...m, id: next('cm') }; log.push(['m', x]); return x; },
      logMileage: async (vehicleId, km, date) => { log.push(['l', vehicleId, km, date]); },
      addDocument: async (d) => { const x = { ...d, id: next('cd') }; log.push(['d', x]); return x; },
    };
    const report = await copyGarage(src, dst);
    expect(report).toEqual({ vehicles: 2, records: 2, invoicesFailed: 0 });
    const recs = log.filter((x) => x[0] === 'r').map((x) => x[1]);
    expect(recs.map((r) => r.title)).toEqual(['Battery', 'Oil']); // oldest first, orphan skipped
    expect(recs.every((r) => r.vehicleId === 'cv1' && !('id' in r && r.id.startsWith('l')))).toBe(true);
    const oil = recs.find((r) => r.title === 'Oil');
    expect(log.find((x) => x[0] === 'i')).toEqual(['i', oil.id, 'data:image/jpeg;base64,AAA']);
    expect(log.find((x) => x[0] === 'w')[1].recordId).toBe(recs[0].id);
    expect(log.find((x) => x[0] === 'm')[1].sourceRecordId).toBe(oil.id);
    expect(log.filter((x) => x[0] === 'l')).toEqual([['l', 'cv1', 85000, '2026-08-01']]);
    const docs = log.filter((x) => x[0] === 'd').map((x) => x[1]);
    expect(docs.map((d) => d.vehicleId)).toEqual(['cv2', null]);
  });

  it('keeps going when an invoice upload fails', async () => {
    let n = 0;
    const id = () => String(++n);
    const dst: GarageWriter = {
      addVehicle: async (v) => ({ ...v, id: id() }), addRecord: async (r) => ({ ...r, id: id() }),
      attachInvoice: async () => { throw new Error('upload'); },
      addWarranty: async (w) => ({ ...w, id: id() }), addReminder: async (m) => ({ ...m, id: id() }),
      logMileage: async () => {}, addDocument: async (d) => ({ ...d, id: id() }),
    };
    expect(await copyGarage(src, dst)).toEqual({ vehicles: 2, records: 2, invoicesFailed: 1 });
  });
});
