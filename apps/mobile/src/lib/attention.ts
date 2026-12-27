import type { Href } from 'expo-router';
import type { Locale } from '@autolog/core';
import type { IconName } from '@/ui/icon';
import type { Dict } from './i18n';
import { usePrefs } from './prefs';
import type { useStore } from './store';
import { documentView, reminderView, vehicleName, warrantyView } from './view';

export interface AttentionItem { key: string; icon: IconName; title: string; sub: string; vehicle: string; tag: string; tone: 'bad' | 'warn'; rank: number; href: Href }

/** Everything that needs the driver soon: overdue/due-soon reminders, expiring documents and warranties. Worst first. */
export function attentionItems(s: ReturnType<typeof useStore>, t: Dict, lang: Locale): AttentionItem[] {
  const out: AttentionItem[] = [];
  for (const m of s.reminders) {
    const v = s.vehicles.find((x) => x.id === m.vehicleId);
    if (!v || m.done) continue;
    const view = reminderView(m, v, s.today, t, lang);
    if (view.status === 'upcoming') continue;
    out.push({ key: 'r' + m.id, icon: m.kind === 'warranty' ? 'shield' : m.kind === 'document' ? 'doc' : 'wrench', title: m.title, vehicle: vehicleName(v), sub: view.detail, tag: view.label, tone: view.status === 'overdue' ? 'bad' : 'warn', rank: view.status === 'overdue' ? 0 : 2, href: { pathname: '/vehicle/[id]', params: { id: v.id } } });
  }
  for (const d of s.documents) {
    const view = documentView(d, s.today, t, lang);
    if (view.status === 'valid') continue;
    const v = d.vehicleId ? s.vehicles.find((x) => x.id === d.vehicleId) : null;
    out.push({ key: 'd' + d.id, icon: 'doc', title: view.name, vehicle: v ? vehicleName(v) : t.driverDoc, sub: `${t.expiresOn} ${view.end}`, tag: view.label, tone: view.tone === 'bad' ? 'bad' : 'warn', rank: view.status === 'expired' ? 0 : 1, href: { pathname: '/document/new', params: { id: d.id } } });
  }
  for (const w of s.warranties) {
    const view = warrantyView(w, s.today, t, lang);
    if (view.status !== 'expiring') continue;
    const v = s.vehicles.find((x) => x.id === w.vehicleId);
    out.push({ key: 'w' + w.id, icon: 'shield', title: w.item, vehicle: v ? vehicleName(v) : '', sub: `${t.ends} ${view.end}`, tag: view.label, tone: 'warn', rank: 3, href: { pathname: '/warranty/[id]', params: { id: w.id } } });
  }
  return out.sort((a, b) => a.rank - b.rank);
}

/** The car the app is focused on: the one picked on Home, else the first. */
export function useActiveVehicle(s: ReturnType<typeof useStore>) {
  const { prefs, setPrefs } = usePrefs();
  const v = s.vehicles.find((x) => x.id === prefs.activeVehicleId) ?? s.vehicles[0] ?? null;
  return { vehicle: v, setActive: (id: string) => setPrefs({ activeVehicleId: id }) };
}
