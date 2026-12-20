import { router } from 'expo-router';
import { View } from 'react-native';
import { fmt } from '@autolog/core';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { reminderView, vehicleFull, vehicleName } from '@/lib/view';
import { Button, Card, Empty, H1, P, Row, Screen, Tag } from '@/ui/kit';
import { Icon } from '@/ui/icon';

export default function Garage() {
  const c = useColors();
  const { t, lang, rtl } = useI18n();
  const s = useStore();
  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}><H1>{t.garage}</H1><Button kind="secondary" title={`+ ${t.addVehicle}`} onPress={() => router.push('/vehicle/new')} /></Row>
      {!s.vehicles.length && <Empty text={t.noVehicles} action={<Button title={t.addVehicle} onPress={() => router.push('/vehicle/new')} />} />}
      {s.vehicles.map((v) => {
        const over = s.reminders.filter((m) => m.vehicleId === v.id && !m.done && reminderView(m, v, s.today, t, lang).status === 'overdue').length;
        const n = s.records.filter((r) => r.vehicleId === v.id).length;
        return (
          <Card key={v.id} onPress={() => router.push({ pathname: '/vehicle/[id]', params: { id: v.id } })}>
            <Row gap={14} style={{ flexWrap: 'nowrap' }}>
              <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: c.acs, alignItems: 'center', justifyContent: 'center' }}><Icon name="car" color={c.ac} size={26} /></View>
              <View style={{ flex: 1, gap: 2 }}>
                <P bold>{vehicleName(v)}</P>
                <P muted small>{vehicleFull(v)} · {fmt.km(v.odometerKm, lang)}</P>
                <Row gap={6}>{over > 0 && <Tag label={`${over} ${t.overdue}`} tone="bad" />}<Tag label={`${n} ${t.timeline}`} /></Row>
              </View>
              <Icon name="chevron" color={c.mu} flipRtl rtl={rtl} />
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
