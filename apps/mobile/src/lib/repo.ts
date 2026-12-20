import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { MileageLog, Reminder, ServiceRecord, Vehicle, Warranty } from '@autolog/core';

export interface GarageData { vehicles: Vehicle[]; records: ServiceRecord[]; warranties: Warranty[]; reminders: Reminder[]; mileage: MileageLog[] }
export const EMPTY: GarageData = { vehicles: [], records: [], warranties: [], reminders: [], mileage: [] };

type New<T> = Omit<T, 'id'>;

/** Storage backend. Local (device only) and Supabase (synced) implement the same contract. */
export interface Repo {
  load(): Promise<GarageData>;
  addVehicle(v: New<Vehicle>): Promise<Vehicle>;
  updateVehicle(id: string, patch: Partial<Vehicle>): Promise<void>;
  deleteVehicle(id: string): Promise<void>;
  addRecord(r: New<ServiceRecord>, transcript?: string): Promise<ServiceRecord>;
  updateRecord(id: string, patch: Partial<ServiceRecord>): Promise<void>;
  deleteRecord(id: string): Promise<void>;
  attachInvoice(recordId: string, uri: string, base64?: string | null): Promise<void>;
  addWarranty(w: New<Warranty>): Promise<Warranty>;
  addReminder(r: New<Reminder>): Promise<Reminder>;
  setReminderDone(id: string, done: boolean): Promise<void>;
  deleteReminder(id: string): Promise<void>;
  logMileage(vehicleId: string, km: number, date: string): Promise<void>;
}

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export class LocalRepo implements Repo {
  private key = 'autolog.garage.v1';
  private data: GarageData = EMPTY;
  async load() { const raw = await AsyncStorage.getItem(this.key); this.data = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY; return this.data; }
  private async put(d: GarageData) { this.data = d; await AsyncStorage.setItem(this.key, JSON.stringify(d)); }
  async addVehicle(v: New<Vehicle>) { const x = { ...v, id: uid() }; await this.put({ ...this.data, vehicles: [...this.data.vehicles, x] }); return x; }
  async updateVehicle(id: string, p: Partial<Vehicle>) { await this.put({ ...this.data, vehicles: this.data.vehicles.map((v) => (v.id === id ? { ...v, ...p } : v)) }); }
  async deleteVehicle(id: string) {
    const d = this.data;
    await this.put({ vehicles: d.vehicles.filter((v) => v.id !== id), records: d.records.filter((r) => r.vehicleId !== id), warranties: d.warranties.filter((w) => w.vehicleId !== id), reminders: d.reminders.filter((r) => r.vehicleId !== id), mileage: d.mileage.filter((m) => m.vehicleId !== id) });
  }
  async addRecord(r: New<ServiceRecord>) {
    const x = { ...r, id: uid() };
    const vehicles = this.data.vehicles.map((v) => (v.id === r.vehicleId && r.odometerKm && r.odometerKm > v.odometerKm ? { ...v, odometerKm: r.odometerKm } : v));
    const mileage = r.odometerKm ? [...this.data.mileage, { id: uid(), vehicleId: r.vehicleId, odometerKm: r.odometerKm, loggedOn: r.serviceDate, source: 'record' as const }] : this.data.mileage;
    await this.put({ ...this.data, vehicles, mileage, records: [x, ...this.data.records] }); return x;
  }
  async updateRecord(id: string, p: Partial<ServiceRecord>) {
    const records = this.data.records.map((r) => (r.id === id ? { ...r, ...p } : r));
    const rec = records.find((r) => r.id === id);
    const vehicles = this.data.vehicles.map((v) => (rec && v.id === rec.vehicleId && rec.odometerKm && rec.odometerKm > v.odometerKm ? { ...v, odometerKm: rec.odometerKm } : v));
    await this.put({ ...this.data, records, vehicles });
  }
  async deleteRecord(id: string) { await this.put({ ...this.data, records: this.data.records.filter((r) => r.id !== id), warranties: this.data.warranties.filter((w) => w.recordId !== id) }); }
  async attachInvoice(recordId: string, uri: string, base64?: string | null) {
    const stored = base64 ? `data:image/jpeg;base64,${base64}` : uri;
    await this.updateRecord(recordId, { hasInvoice: true, invoiceUri: stored });
  }
  async addWarranty(w: New<Warranty>) { const x = { ...w, id: uid() }; await this.put({ ...this.data, warranties: [...this.data.warranties, x] }); return x; }
  async addReminder(r: New<Reminder>) { const x = { ...r, id: uid() }; await this.put({ ...this.data, reminders: [...this.data.reminders, x] }); return x; }
  async setReminderDone(id: string, done: boolean) { await this.put({ ...this.data, reminders: this.data.reminders.map((r) => (r.id === id ? { ...r, done } : r)) }); }
  async deleteReminder(id: string) { await this.put({ ...this.data, reminders: this.data.reminders.filter((r) => r.id !== id) }); }
  async logMileage(vehicleId: string, km: number, date: string) {
    await this.put({ ...this.data, mileage: [...this.data.mileage, { id: uid(), vehicleId, odometerKm: km, loggedOn: date, source: 'manual' }], vehicles: this.data.vehicles.map((v) => (v.id === vehicleId && km > v.odometerKm ? { ...v, odometerKm: km } : v)) });
  }
}

// ---- Supabase: map snake_case rows <-> domain objects ----
const vFrom = (r: any): Vehicle => ({ id: r.id, make: r.make, model: r.model, year: r.year, nickname: r.nickname, plate: r.plate, vin: r.vin, odometerKm: r.odometer_km });
const vTo = (v: Partial<Vehicle>) => strip({ make: v.make, model: v.model, year: v.year, nickname: v.nickname, plate: v.plate, vin: v.vin, odometer_km: v.odometerKm });
const rFrom = (r: any): ServiceRecord => ({ id: r.id, vehicleId: r.vehicle_id, type: r.type, category: r.category, title: r.title, serviceDate: r.service_date, odometerKm: r.odometer_km, costSar: r.cost_sar == null ? null : Number(r.cost_sar), workshopName: r.workshop_name, parts: r.parts, notes: r.notes, source: r.source, hasInvoice: (r.invoices?.length ?? 0) > 0, invoiceUri: r.invoices?.[0]?.storage_path ?? null });
const wFrom = (r: any): Warranty => ({ id: r.id, vehicleId: r.vehicle_id, recordId: r.record_id, item: r.item, brand: r.brand, startDate: r.start_date, months: r.months });
const lFrom = (r: any): MileageLog => ({ id: r.id, vehicleId: r.vehicle_id, odometerKm: r.odometer_km, loggedOn: r.logged_on, source: r.source });
const mFrom = (r: any): Reminder => ({ id: r.id, vehicleId: r.vehicle_id, sourceRecordId: r.source_record_id, kind: r.kind, title: r.title, dueKm: r.due_km, dueDate: r.due_date, done: r.done });
function strip<T extends object>(o: T): T { return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T; }
function ok<T>(res: { data: T | null; error: any }): T { if (res.error) throw new Error(res.error.message); return (res.data ?? []) as T; }

export class SupabaseRepo implements Repo {
  constructor(private db: SupabaseClient) {}
  async load(): Promise<GarageData> {
    const [v, r, w, m, l] = await Promise.all([
      this.db.from('vehicles').select('*').order('created_at'),
      this.db.from('service_records').select('*, invoices(id, storage_path)').order('service_date', { ascending: false }),
      this.db.from('warranties').select('*'),
      this.db.from('reminders').select('*'),
      this.db.from('mileage_logs').select('*').order('logged_on'),
    ]);
    const records = ok(r).map(rFrom);
    // Records also count as odometer readings.
    const fromRecords = records.filter((x) => x.odometerKm).map((x) => ({ id: 'r-' + x.id, vehicleId: x.vehicleId, odometerKm: x.odometerKm!, loggedOn: x.serviceDate, source: 'record' as const }));
    return { vehicles: ok(v).map(vFrom), records, warranties: ok(w).map(wFrom), reminders: ok(m).map(mFrom), mileage: [...ok(l).map(lFrom), ...fromRecords] };
  }
  async addVehicle(v: New<Vehicle>) { return vFrom(ok(await this.db.from('vehicles').insert(vTo(v)).select().single())); }
  async updateVehicle(id: string, p: Partial<Vehicle>) { ok(await this.db.from('vehicles').update(vTo(p)).eq('id', id)); }
  async deleteVehicle(id: string) { ok(await this.db.from('vehicles').delete().eq('id', id)); }
  async addRecord(r: New<ServiceRecord>, transcript?: string) {
    const row = { vehicle_id: r.vehicleId, type: r.type, category: r.category, title: r.title, service_date: r.serviceDate, odometer_km: r.odometerKm, cost_sar: r.costSar, workshop_name: r.workshopName, parts: r.parts, notes: r.notes, source: r.source, transcript: transcript ?? null };
    return rFrom(ok(await this.db.from('service_records').insert(row).select().single()));
  }
  async updateRecord(id: string, p: Partial<ServiceRecord>) {
    ok(await this.db.from('service_records').update(strip({ category: p.category, title: p.title, service_date: p.serviceDate, odometer_km: p.odometerKm, cost_sar: p.costSar, workshop_name: p.workshopName, parts: p.parts, notes: p.notes })).eq('id', id));
  }
  async deleteRecord(id: string) { ok(await this.db.from('service_records').delete().eq('id', id)); }
  async attachInvoice(recordId: string, uri: string) {
    const { data: u } = await this.db.auth.getUser();
    const path = `${u.user!.id}/${recordId}-${Date.now()}.jpg`;
    const body = await (await fetch(uri)).arrayBuffer();
    ok(await this.db.storage.from('invoices').upload(path, body, { contentType: 'image/jpeg' }) as any);
    ok(await this.db.from('invoices').insert({ record_id: recordId, storage_path: path }));
  }
  async addWarranty(w: New<Warranty>) { return wFrom(ok(await this.db.from('warranties').insert({ vehicle_id: w.vehicleId, record_id: w.recordId, item: w.item, brand: w.brand, start_date: w.startDate, months: w.months }).select().single())); }
  async addReminder(m: New<Reminder>) { return mFrom(ok(await this.db.from('reminders').insert({ vehicle_id: m.vehicleId, source_record_id: m.sourceRecordId, kind: m.kind, title: m.title, due_km: m.dueKm, due_date: m.dueDate, done: m.done }).select().single())); }
  async setReminderDone(id: string, done: boolean) { ok(await this.db.from('reminders').update({ done }).eq('id', id)); }
  async deleteReminder(id: string) { ok(await this.db.from('reminders').delete().eq('id', id)); }
  async logMileage(vehicleId: string, km: number, date: string) { ok(await this.db.from('mileage_logs').insert({ vehicle_id: vehicleId, odometer_km: km, logged_on: date })); }
}
