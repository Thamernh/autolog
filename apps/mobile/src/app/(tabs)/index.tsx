import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { fmt, warrantyStatus } from '@autolog/core';
import { attentionItems, useActiveVehicle } from '@/lib/attention';
import { useI18n } from '@/lib/i18n';
import { usePrefs } from '@/lib/prefs';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { fill, vehicleFull, vehicleName } from '@/lib/view';
import { CarSilhouette } from '@/ui/car';
import { Icon, type IconName } from '@/ui/icon';
import { Button, Card, Chip, Empty, List, ListItem, P, Row, Screen, Section, Stat, Tag } from '@/ui/kit';
import { RecordRow } from '@/ui/record-row';

export default function Home() {
  const c = useColors();
  const { t, lang, rtl } = useI18n();
  const s = useStore();
  const { vehicle: av, setActive } = useActiveVehicle(s);
  const { prefs } = usePrefs();
  const [switching, setSwitching] = useState(false);
  const [moveMsg, setMoveMsg] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const year = s.today.slice(0, 4);
  const yearRecs = s.records.filter((r) => r.serviceDate.startsWith(year));
  const yearTotal = yearRecs.reduce((a, r) => a + (r.costSar ?? 0), 0);
  const avSpent = av ? yearRecs.filter((r) => r.vehicleId === av.id).reduce((a, r) => a + (r.costSar ?? 0), 0) : 0;
  const avWar = av ? s.warranties.filter((w) => w.vehicleId === av.id && warrantyStatus(w, s.today).status !== 'expired').length : 0;
  const attention = attentionItems(s, t, lang);
  const move = async () => {
    setMoving(true);
    try {
      const r = await s.moveLocalToCloud();
      setMoveMsg([fill(t.moveDone, { v: r.vehicles, r: r.records }), r.invoicesFailed ? fill(t.moveInvoiceFail, { n: r.invoicesFailed }) : ''].filter(Boolean).join(' '));
    } catch (e: any) { setMoveMsg(e.message); } finally { setMoving(false); }
  };

  if (s.loading && !s.vehicles.length) return <Screen><ActivityIndicator style={{ marginTop: 80 }} color={c.ac} /></Screen>;
  const quick: [IconName, string, () => void][] = [
    ['plus', t.addRecord, () => router.push({ pathname: '/record/new', params: av ? { vehicleId: av.id } : {} })],
    ['camera', t.scanInv, () => router.push({ pathname: '/record/new', params: { scan: '1', ...(av ? { vehicleId: av.id } : {}) } })],
    ['bell', t.reminders, () => router.push('/maintenance')],
    ['doc', t.documents, () => router.push('/documents')],
  ];
  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <View style={{ gap: 2 }}><P muted small>{t.hello}{prefs.name ? `, ${prefs.name.split(' ')[0]}` : ''}</P><Text style={{ color: c.tx, fontSize: 28, fontWeight: '700', letterSpacing: -0.5 }}>{t.appName}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel={t.notifs} onPress={() => router.push('/notifications')}
          style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.ln, backgroundColor: c.sf, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="bell" />
          {attention.length > 0 && <View style={{ position: 'absolute', top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: c.ba }} />}
        </Pressable>
      </Row>
      {s.pendingLocal && (
        <Card style={{ gap: 10 }}>
          <P bold>{t.moveTitle}</P>
          <P small>{fill(t.moveBody, { v: s.pendingLocal.vehicles, r: s.pendingLocal.records })}</P>
          <Row><Button title={moving ? t.moving : t.moveNow} loading={moving} onPress={move} /><Button kind="ghost" title={t.keepLocal} onPress={s.dismissLocal} /></Row>
        </Card>
      )}
      {moveMsg && <Card><P small>{moveMsg}</P></Card>}
      {s.error && <Card><P small>{s.error}</P><Button kind="secondary" title={t.retry} onPress={s.refresh} /></Card>}
      {!av ? (
        <Empty text={t.noVehicles} action={<Button title={t.addVehicle} onPress={() => router.push('/vehicle/new')} />} />
      ) : (
        <>
          <Card style={{ gap: 14 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ color: c.mu, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 }}>{t.activeCar}</Text>
              {s.vehicles.length > 1 && <Chip label={t.switchCar} on={switching} onPress={() => setSwitching(!switching)} />}
            </Row>
            {switching && <Row>{s.vehicles.map((v) => <Chip key={v.id} label={vehicleName(v)} on={v.id === av.id} onPress={() => { setActive(v.id); setSwitching(false); }} />)}</Row>}
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/vehicle/[id]', params: { id: av.id } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <CarSilhouette vehicle={av} />
              <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
                <Text style={{ color: c.tx, fontSize: 20, fontWeight: '700' }} numberOfLines={1}>{vehicleName(av)}</Text>
                <P muted small>{vehicleFull(av)}</P>
                {av.plate ? <Tag label={av.plate} /> : null}
              </View>
              <Icon name="chevron" color={c.mu} flipRtl rtl={rtl} />
            </Pressable>
            <Row style={{ flexWrap: 'nowrap' }}>
              <Stat label={t.odometerShort} value={fmt.km(av.odometerKm, lang)} />
              <Stat label={t.thisYear} value={fmt.sar(avSpent, lang)} />
              <Stat label={t.warrActive} value={String(avWar)} />
            </Row>
          </Card>
          <Pressable accessibilityRole="button" onPress={() => router.push('/voice')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, backgroundColor: c.tx }}>
            <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: c.ac, alignItems: 'center', justifyContent: 'center' }}><Icon name="mic" color={c.aci} size={26} /></View>
            <View style={{ flex: 1, gap: 3 }}><Text style={{ color: c.bg, fontSize: 16, fontWeight: '700' }}>{t.voiceTitle}</Text><Text style={{ color: c.bg, opacity: 0.78, fontSize: 13, lineHeight: 18 }}>{t.voiceHint}</Text></View>
          </Pressable>
          {attention.length > 0 && (
            <>
              <Section title={t.attention} action={t.seeAll} onAction={() => router.push('/maintenance')} />
              <List>
                {attention.slice(0, 4).map((a, i, arr) => <ListItem key={a.key} icon={a.icon} title={a.title} sub={[a.vehicle, a.sub].filter(Boolean).join(' · ')} right={<Tag label={a.tag} tone={a.tone} />} onPress={() => router.push(a.href)} last={i === arr.length - 1} />)}
              </List>
            </>
          )}
          <Section title={t.quick} />
          <Row style={{ flexWrap: 'nowrap' }}>
            {quick.map(([icon, label, go]) => (
              <Pressable key={label} accessibilityRole="button" onPress={go} style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 4, borderRadius: 16, borderWidth: 1, borderColor: c.ln, backgroundColor: c.sf, opacity: pressed ? 0.7 : 1 })}>
                <Icon name={icon} color={c.ac} />
                <Text style={{ color: c.tx, fontSize: 11, fontWeight: '600', textAlign: 'center' }} numberOfLines={2}>{label}</Text>
              </Pressable>
            ))}
          </Row>
          <Card onPress={() => router.push('/expenses')}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View><P muted small>{t.thisYear} · {t.allCars}</P><Text style={{ color: c.tx, fontSize: 22, fontWeight: '700' }}>{fmt.sar(yearTotal, lang)}</Text></View>
              <Icon name="chart" color={c.ac} />
            </Row>
          </Card>
          <Section title={t.recent} action={s.records.length ? t.seeAll : undefined} onAction={() => router.push('/timeline')} />
          {!s.records.length ? <Empty text={t.noRecords} /> : s.records.slice(0, 4).map((r) => <RecordRow key={r.id} r={r} />)}
        </>
      )}
    </Screen>
  );
}
