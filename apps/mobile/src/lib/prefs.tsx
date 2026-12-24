import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Device preferences and the local profile. Not synced: each device keeps its own. */
export interface Prefs {
  theme: 'system' | 'light' | 'dark';
  notifMaint: boolean;
  notifWarranty: boolean;
  notifDocs: boolean;
  name: string;
  mobile: string;
  city: string;
  activeVehicleId: string | null;
}
const DEFAULTS: Prefs = { theme: 'system', notifMaint: true, notifWarranty: true, notifDocs: true, name: '', mobile: '', city: '', activeVehicleId: null };
const KEY = 'autolog.prefs';

type Ctx = { prefs: Prefs; setPrefs: (p: Partial<Prefs>) => void };
const PrefsCtx = createContext<Ctx>({ prefs: DEFAULTS, setPrefs: () => {} });

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setState] = useState<Prefs>(DEFAULTS);
  useEffect(() => { AsyncStorage.getItem(KEY).then((raw) => raw && setState({ ...DEFAULTS, ...JSON.parse(raw) })); }, []);
  const value = useMemo<Ctx>(() => ({
    prefs,
    setPrefs: (p) => setState((cur) => { const next = { ...cur, ...p }; AsyncStorage.setItem(KEY, JSON.stringify(next)); return next; }),
  }), [prefs]);
  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>;
}
export const usePrefs = () => useContext(PrefsCtx);

export const KSA_CITIES = [
  { en: 'Riyadh', ar: 'الرياض' }, { en: 'Jeddah', ar: 'جدة' }, { en: 'Makkah', ar: 'مكة' }, { en: 'Madinah', ar: 'المدينة' },
  { en: 'Dammam', ar: 'الدمام' }, { en: 'Khobar', ar: 'الخبر' }, { en: 'Qassim', ar: 'القصيم' }, { en: 'Abha', ar: 'أبها' },
  { en: 'Tabuk', ar: 'تبوك' }, { en: 'Hail', ar: 'حائل' }, { en: 'Jazan', ar: 'جازان' }, { en: 'Taif', ar: 'الطائف' },
];
