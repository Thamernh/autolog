import { router } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { documentView, vehicleName } from '@/lib/view';
import { Button, Card, Empty, P, Row, Screen, Tag } from '@/ui/kit';

export default function Documents() {
  const { t, lang } = useI18n();
  const s = useStore();
  const items = s.documents
    .map((d) => ({ d, v: d.vehicleId ? s.vehicles.find((x) => x.id === d.vehicleId) : null, view: documentView(d, s.today, t, lang) }))
    .sort((a, b) => a.view.daysLeft - b.view.daysLeft);
  return (
    <Screen edges={[]}>
      <Button title={`+ ${t.addDocument}`} onPress={() => router.push('/document/new')} />
      {!items.length && <Empty text={t.noDocuments} />}
      {items.map(({ d, v, view }) => (
        <Card key={d.id} onPress={() => router.push({ pathname: '/document/new', params: { id: d.id } })}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{view.name}</P><Tag label={view.label} tone={view.tone} /></Row>
          <P muted small>{v ? vehicleName(v) : t.driverDoc} · {t.expiresOn} {view.end} · {view.detail}</P>
          {(d.provider || d.number) && <P muted small>{[d.provider, d.number].filter(Boolean).join(' · ')}</P>}
        </Card>
      ))}
      {items.length > 0 && <P muted small>{t.docRenewHint}</P>}
    </Screen>
  );
}
