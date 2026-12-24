import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { buildFromExtraction, copyGarage, toISO, type CarDocument, type CopyReport, type Extraction, type Locale, type Reminder, type ServiceRecord, type Vehicle } from '@autolog/core';
import { supabase } from './supabase';
import { clearLocalGarage, EMPTY, LocalRepo, readLocalGarage, SupabaseRepo, type GarageData, type Repo } from './repo';
import { useI18n } from './i18n';
import { usePrefs } from './prefs';
import { syncReminderNotifications } from './notify';

type Mode = 'unknown' | 'local' | 'cloud' | 'signedOut';
interface Store extends GarageData {
  mode: Mode; session: Session | null; loading: boolean; error: string | null; today: string; onboarded: boolean | null;
  finishOnboarding(): Promise<void>;
  refresh(): Promise<void>;
  chooseLocal(): Promise<void>;
  signOut(): Promise<void>;
  addVehicle(v: Omit<Vehicle, 'id'>): Promise<Vehicle>;
  updateVehicle(id: string, p: Partial<Vehicle>): Promise<void>;
  deleteVehicle(id: string): Promise<void>;
  addRecord(r: Omit<ServiceRecord, 'id'>, extra?: { warrantyMonths?: number; nextIntervalKm?: number; brand?: string }): Promise<ServiceRecord>;
  saveExtraction(e: Extraction, vehicle: Vehicle, lang: Locale, transcript?: string): Promise<ServiceRecord>;
  updateRecord(id: string, p: Partial<ServiceRecord>): Promise<void>;
  deleteRecord(id: string): Promise<void>;
  attachInvoice(recordId: string, uri: string, base64?: string | null): Promise<void>;
  invoiceUrl(stored: string): Promise<string | null>;
  addReminder(r: Omit<Reminder, 'id'>): Promise<void>;
  deleteReminder(id: string): Promise<void>;
  setReminderDone(id: string, done: boolean): Promise<void>;
  logMileage(vehicleId: string, km: number): Promise<void>;
  addDocument(d: Omit<CarDocument, 'id'>): Promise<void>;
  updateDocument(id: string, p: Partial<CarDocument>): Promise<void>;
  deleteDocument(id: string): Promise<void>;
  /** Device-only garage found while signed in to the cloud; null when there is nothing to move. */
  pendingLocal: { vehicles: number; records: number } | null;
  moveLocalToCloud(): Promise<CopyReport>;
  dismissLocal(): Promise<void>;
}
const Ctx = createContext<Store | null>(null);
const MODE_KEY = 'autolog.mode';
const OB_KEY = 'autolog.onboarded';
const SKIP_MOVE_KEY = 'autolog.skipMove';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>('unknown');
  const [session, setSession] = useState<Session | null>(null);
  const [data, setData] = useState<GarageData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [pendingLocal, setPendingLocal] = useState<GarageData | null>(null);
  const { t, lang } = useI18n();
  const today = toISO(new Date());
  useEffect(() => { AsyncStorage.getItem(OB_KEY).then((v) => setOnboarded(v === '1')); }, []);
  const { prefs } = usePrefs();
  useEffect(() => {
    const on = { service: prefs.notifMaint, warranty: prefs.notifWarranty, document: prefs.notifDocs };
    syncReminderNotifications(data.reminders.filter((m) => on[m.kind]), data.vehicles, today, t, prefs.notifDocs ? data.documents : [], lang).catch(() => {});
  }, [data.reminders, data.vehicles, data.documents, today, t, lang, prefs.notifMaint, prefs.notifWarranty, prefs.notifDocs]);

  const repo: Repo | null = useMemo(() => (mode === 'cloud' && supabase ? new SupabaseRepo(supabase) : mode === 'local' ? new LocalRepo() : null), [mode]);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(MODE_KEY);
      if (supabase) {
        const { data: s } = await supabase.auth.getSession();
        if (s.session) { setSession(s.session); setMode('cloud'); return; }
      }
      setMode(saved === 'local' ? 'local' : 'signedOut');
      setLoading(false);
    })();
    const sub = supabase?.auth.onAuthStateChange((_e, s) => { setSession(s); if (s) setMode('cloud'); });
    return () => sub?.data.subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    if (!repo) return;
    setLoading(true);
    try { setData(await repo.load()); setError(null); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [repo]);
  useEffect(() => { refresh(); }, [refresh]);

  // Signed in to the cloud with a device-only garage still on this device: offer to move it.
  useEffect(() => {
    if (mode !== 'cloud') { setPendingLocal(null); return; }
    (async () => {
      if ((await AsyncStorage.getItem(SKIP_MOVE_KEY)) === '1') return;
      const local = await readLocalGarage();
      setPendingLocal(local && local.vehicles.length ? local : null);
    })();
  }, [mode]);

  const run = useCallback(async <T,>(fn: (r: Repo) => Promise<T>): Promise<T> => {
    if (!repo) throw new Error('Not ready');
    const out = await fn(repo);
    setData(await repo.load());
    return out;
  }, [repo]);

  const addRecord: Store['addRecord'] = async (r, extra) => run(async (rp) => {
    const rec = await rp.addRecord(r);
    if (extra?.warrantyMonths) {
      const e: Extraction = { intent: 'record', category: r.category, serviceDate: r.serviceDate, odometerKm: r.odometerKm ?? undefined, warrantyMonths: extra.warrantyMonths, nextIntervalKm: extra.nextIntervalKm, brand: extra.brand, title: { en: r.title, ar: r.title } };
      const vehicle = data.vehicles.find((v) => v.id === r.vehicleId)!;
      const built = buildFromExtraction(e, vehicle);
      if (built.warranty) await rp.addWarranty({ ...built.warranty, recordId: rec.id });
      for (const m of built.reminders) await rp.addReminder({ ...m, sourceRecordId: rec.id });
    } else if (extra?.nextIntervalKm) {
      await rp.addReminder({ vehicleId: r.vehicleId, kind: 'service', title: r.title, dueKm: (r.odometerKm ?? 0) + extra.nextIntervalKm, dueDate: null, done: false, sourceRecordId: rec.id });
    }
    return rec;
  });

  const value: Store = {
    ...data, mode, session, loading, error, today, refresh, onboarded,
    finishOnboarding: async () => { await AsyncStorage.setItem(OB_KEY, '1'); setOnboarded(true); },
    chooseLocal: async () => { await AsyncStorage.setItem(MODE_KEY, 'local'); setMode('local'); },
    signOut: async () => { await supabase?.auth.signOut(); await AsyncStorage.removeItem(MODE_KEY); setSession(null); setData(EMPTY); setMode('signedOut'); },
    addVehicle: (v) => run((r) => r.addVehicle(v)),
    updateVehicle: (id, p) => run((r) => r.updateVehicle(id, p)),
    deleteVehicle: (id) => run((r) => r.deleteVehicle(id)),
    addRecord,
    saveExtraction: (e, vehicle, lang, transcript) => run(async (rp) => {
      const built = buildFromExtraction(e, vehicle, lang);
      const rec = await rp.addRecord(built.record, transcript);
      if (built.warranty) await rp.addWarranty({ ...built.warranty, recordId: rec.id });
      for (const m of built.reminders) await rp.addReminder({ ...m, sourceRecordId: rec.id });
      return rec;
    }),
    updateRecord: (id, p) => run((r) => r.updateRecord(id, p)),
    deleteRecord: (id) => run((r) => r.deleteRecord(id)),
    attachInvoice: (id, uri, b64) => run((r) => r.attachInvoice(id, uri, b64)),
    invoiceUrl: async (stored) => {
      if (/^(data:|file:|blob:|https?:|content:|ph:)/.test(stored)) return stored;
      if (!supabase) return null;
      const { data: u } = await supabase.storage.from('invoices').createSignedUrl(stored, 3600);
      return u?.signedUrl ?? null;
    },
    addReminder: async (m) => { await run((r) => r.addReminder(m)); },
    deleteReminder: (id) => run((r) => r.deleteReminder(id)),
    setReminderDone: (id, d) => run((r) => r.setReminderDone(id, d)),
    logMileage: (id, km) => run((r) => r.logMileage(id, km, today)),
    addDocument: async (d) => { await run((r) => r.addDocument(d)); },
    updateDocument: (id, p) => run((r) => r.updateDocument(id, p)),
    deleteDocument: (id) => run((r) => r.deleteDocument(id)),
    pendingLocal: pendingLocal ? { vehicles: pendingLocal.vehicles.length, records: pendingLocal.records.length } : null,
    moveLocalToCloud: async () => {
      if (!pendingLocal) return { vehicles: 0, records: 0, invoicesFailed: 0 };
      const report = await run((r) => copyGarage(pendingLocal, r));
      // Keep the device copy only if some invoice photos did not make it.
      if (report.invoicesFailed) await AsyncStorage.setItem(SKIP_MOVE_KEY, '1'); else await clearLocalGarage();
      setPendingLocal(null);
      return report;
    },
    dismissLocal: async () => { await AsyncStorage.setItem(SKIP_MOVE_KEY, '1'); setPendingLocal(null); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() { const s = useContext(Ctx); if (!s) throw new Error('StoreProvider missing'); return s; }
