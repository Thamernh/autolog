import { router, type Href } from 'expo-router';
import { View } from 'react-native';
import { fmt } from '@autolog/core';
import { attentionItems, useActiveVehicle } from '@/lib/attention';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { vehicleFull, vehicleName } from '@/lib/view';
import { CarSilhouette } from '@/ui/car';
import { type IconName } from '@/ui/icon';
import { Button, Card, Empty, H1, List, ListItem, P, Row, Screen, Section, Tag } from '@/ui/kit';

export default function Garage() {
  const c = useColors();
  const { t, lang } = useI18n();
  const s = useStore();
  const { vehicle: av, setActive } = useActiveVehicle(s);
  const att = attentionItems(s, t, lang);
  const links: [IconName, string, Href, string?][] = av ? [
    ['wrench', t.maint, { pathname: '/maintenance', params: { vehicleId: av.id } }, String(s.reminders.filter((m) => m.vehicleId === av.id && !m.done).length)],
    ['alert', t.repairs, { pathname: '/repairs', params: { vehicleId: av.id } }, String(s.records.filter((r) => r.vehicleId === av.id && r.type === 'repair').length)],
    ['receipt', t.invoices, '/invoices', String(s.records.filter((r) => r.vehicleId === av.id && r.hasInvoice).length)],
    ['shield', t.warranties, '/warranties', String(s.warranties.filter((w) => w.vehicleId === av.id).length)],
    ['doc', t.documents, '/documents', String(s.documents.filter((d) => d.vehicleId === av.id).length)],
    ['coin', t.expenses, '/expenses'],
    ['list', t.timeline, { pathname: '/timeline', params: { vehicleId: av.id } }],
  ] : [];
  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}><H1>{t.garage}</H1><Button kind="secondary" title={`+ ${t.addVehicle}`} onPress={() => router.push('/vehicle/new')} /></Row>
      {!s.vehicles.length && <Empty text={t.noVehicles} action={<Button title={t.addVehicle} onPress={() => router.push('/vehicle/new')} />} />}
      {s.vehicles.map((v) => {
        const issues = att.filter((a) => a.vehicle === vehicleName(v) && a.tone === 'bad').length;
        const active = av?.id === v.id;
        return (
          <Card key={v.id} onPress={() => { setActive(v.id); router.push({ pathname: '/vehicle/[id]', params: { id: v.id } }); }} style={active ? { borderColor: c.ac, borderWidth: 1.5 } : undefined}>
            <Row gap={14} style={{ flexWrap: 'nowrap' }}>
              <CarSilhouette vehicle={v} width={72} />
              <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
                <Row gap={6}><P bold>{vehicleName(v)}</P>{active && <Tag label={t.activeCar} tone="accent" />}</Row>
                <P muted small>{vehicleFull(v)}</P>
                <P muted small>{[fmt.km(v.odometerKm, lang), v.plate].filter(Boolean).join(' · ')}</P>
              </View>
              {issues > 0 && <Tag label={`${issues} ${t.overdue}`} tone="bad" />}
            </Row>
          </Card>
        );
      })}
      {av && (
        <>
          <Section title={vehicleName(av)} />
          <List>{links.map(([icon, label, href, n], i) => <ListItem key={label} icon={icon} title={label} right={n ? <P muted small>{n}</P> : undefined} onPress={() => router.push(href)} last={i === links.length - 1} />)}</List>
        </>
      )}
    </Screen>
  );
}
