import type { CarDocument, MileageLog, Reminder, ServiceRecord, Vehicle, Warranty } from './types';

export interface GarageSnapshot { vehicles: Vehicle[]; records: ServiceRecord[]; warranties: Warranty[]; reminders: Reminder[]; mileage: MileageLog[]; documents: CarDocument[] }

type New<T> = Omit<T, 'id'>;
/** The subset of a storage backend needed to copy a garage into it. */
export interface GarageWriter {
  addVehicle(v: New<Vehicle>): Promise<Vehicle>;
  addRecord(r: New<ServiceRecord>): Promise<ServiceRecord>;
  attachInvoice(recordId: string, uri: string): Promise<void>;
  addWarranty(w: New<Warranty>): Promise<Warranty>;
  addReminder(r: New<Reminder>): Promise<Reminder>;
  logMileage(vehicleId: string, km: number, date: string): Promise<void>;
  addDocument(d: New<CarDocument>): Promise<CarDocument>;
}

export interface CopyReport { vehicles: number; records: number; invoicesFailed: number }

/**
 * Copies a whole garage into another backend (device → cloud on first sign-in).
 * New ids are issued by the target, so links between rows are remapped.
 * Readings that came from records are skipped: the target derives them again.
 * A failed invoice upload does not stop the copy; it is counted in the report.
 */
export async function copyGarage(src: GarageSnapshot, dst: GarageWriter): Promise<CopyReport> {
  const vid = new Map<string, string>();
  const rid = new Map<string, string>();
  let invoicesFailed = 0;
  const strip = <T extends { id: string }>(x: T): New<T> => { const { id: _id, ...rest } = x; return rest; };

  for (const v of src.vehicles) vid.set(v.id, (await dst.addVehicle(strip(v))).id);
  // Oldest first, so odometer bumps on the target end at the latest reading.
  const records = [...src.records].sort((a, b) => (a.serviceDate < b.serviceDate ? -1 : a.serviceDate > b.serviceDate ? 1 : 0));
  for (const r of records) {
    const vehicleId = vid.get(r.vehicleId);
    if (!vehicleId) continue;
    const { invoiceUri, ...rest } = strip(r);
    const created = await dst.addRecord({ ...rest, vehicleId, hasInvoice: false, invoiceUri: null });
    rid.set(r.id, created.id);
    if (r.hasInvoice && invoiceUri) {
      try { await dst.attachInvoice(created.id, invoiceUri); } catch { invoicesFailed++; }
    }
  }
  const rec = (id?: string | null) => (id ? rid.get(id) ?? null : null);
  for (const w of src.warranties) { const vehicleId = vid.get(w.vehicleId); if (vehicleId) await dst.addWarranty({ ...strip(w), vehicleId, recordId: rec(w.recordId) }); }
  for (const m of src.reminders) { const vehicleId = vid.get(m.vehicleId); if (vehicleId) await dst.addReminder({ ...strip(m), vehicleId, sourceRecordId: rec(m.sourceRecordId) }); }
  for (const l of src.mileage) { const vehicleId = vid.get(l.vehicleId); if (vehicleId && l.source === 'manual') await dst.logMileage(vehicleId, l.odometerKm, l.loggedOn); }
  for (const d of src.documents) {
    const vehicleId = d.vehicleId ? vid.get(d.vehicleId) ?? null : null;
    if (d.vehicleId && !vehicleId) continue;
    await dst.addDocument({ ...strip(d), vehicleId });
  }
  return { vehicles: vid.size, records: rid.size, invoicesFailed };
}
