import { router } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName, warrantyView } from '@/lib/view';
import { Card, Empty, P, Row, Screen, Tag } from '@/ui/kit';

export default function Warranties() {
  const { t, lang } = useI18n();
  const s = useStore();
  const rank = { expiring: 0, active: 1, expired: 2 } as const;
  const items = s.warranties.map((w) => ({ w, v: s.vehicles.find((x) => x.id === w.vehicleId), view: warrantyView(w, s.today, t, lang) })).sort((a, b) => rank[a.view.status] - rank[b.view.status] || a.view.daysLeft - b.view.daysLeft);
  return (
    <Screen edges={[]}>
      {!items.length && <Empty text={t.noWarranties} />}
      {items.map(({ w, v, view }) => (
        <Card key={w.id} onPress={w.recordId ? () => router.push({ pathname: '/record/[id]', params: { id: w.recordId! } }) : undefined}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{w.item}</P><Tag label={view.label} tone={view.tone} /></Row>
          <P muted small>{v ? vehicleName(v) + ' · ' : ''}{t.ends} {view.end}{view.daysLeft >= 0 ? ` · ${view.daysLeft} ${t.daysLeft}` : ''}</P>
        </Card>
      ))}
    </Screen>
  );
}
