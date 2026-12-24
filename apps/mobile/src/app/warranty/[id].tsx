import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { addDays, fmt, WARRANTY_REMINDER_DAYS_BEFORE } from '@autolog/core';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { vehicleName, warrantyView } from '@/lib/view';
import { Button, Card, Empty, H1, KV, P, Screen, Tag } from '@/ui/kit';

export default function WarrantyDetail() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const s = useStore();
  const w = s.warranties.find((x) => x.id === id);
  if (!w) return <Screen edges={[]}><Empty text={t.noWarranties} /></Screen>;
  const v = s.vehicles.find((x) => x.id === w.vehicleId);
  const rec = w.recordId ? s.records.find((r) => r.id === w.recordId) : undefined;
  const view = warrantyView(w, s.today, t, lang);
  const hasReminder = s.reminders.some((m) => m.kind === 'warranty' && m.sourceRecordId === w.recordId && !m.done);
  const pct = Math.max(0, Math.min(100, 100 - (100 * Math.max(0, view.daysLeft)) / (w.months * 30.4)));
  return (
    <Screen edges={[]}>
      <Tag label={view.label} tone={view.tone} />
      <H1>{w.item}</H1>
      {v && <P muted>{vehicleName(v)}</P>}
      <Card>
        <Text style={{ color: c.tx, fontSize: 22, fontWeight: '700' }}>{view.daysLeft >= 0 ? `${view.daysLeft} ${t.daysLeft}` : t.expired}</Text>
        <View style={{ height: 8, borderRadius: 8, backgroundColor: c.sf2 }}><View style={{ width: `${pct}%`, height: 8, borderRadius: 8, backgroundColor: view.status === 'expiring' ? c.wa : view.status === 'expired' ? c.mu : c.ok }} /></View>
      </Card>
      <Card style={{ gap: 0 }}>
        {w.brand && <KV k={t.brand} v={w.brand} />}
        <KV k={t.starts} v={fmt.date(w.startDate, lang)} />
        <KV k={t.ends} v={view.end} />
        <KV k={t.coverage} v={`${w.months} ${t.months}`} />
        {rec?.workshopName && <KV k={t.workshop} v={rec.workshopName} />}
      </Card>
      {view.status !== 'expired' && !hasReminder && (
        <Button kind="secondary" title={t.remindMe} onPress={async () => { await s.addReminder({ vehicleId: w.vehicleId, kind: 'warranty', title: `${w.item} · ${t.ends}`, dueDate: addDays(view.endDate, -WARRANTY_REMINDER_DAYS_BEFORE), dueKm: null, done: false, sourceRecordId: w.recordId ?? null }); }} />
      )}
      {rec && <Button kind="secondary" title={t.openRecord} onPress={() => router.push({ pathname: '/record/[id]', params: { id: rec.id } })} />}
      <Card><P bold>{t.claimHelp}</P><P muted small>{t.claimHelpBody}</P></Card>
    </Screen>
  );
}
