import { useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, View } from 'react-native';
import { fmt, validateOdometer } from '@autolog/core';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { reminderView, vehicleFull, vehicleName, warrantyView } from '@/lib/view';
import { Button, Card, Empty, Field, H1, H2, P, Row, Screen, Tag } from '@/ui/kit';
import { RecordRow } from '@/ui/record-row';

export default function VehicleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const s = useStore();
  const v = s.vehicles.find((x) => x.id === id);
  const [odo, setOdo] = useState('');
  if (!v) return <Screen><Empty text={t.noVehicles} /></Screen>;
  const recs = s.records.filter((r) => r.vehicleId === v.id);
  const rems = s.reminders.filter((m) => m.vehicleId === v.id && !m.done).map((m) => ({ m, view: reminderView(m, v, s.today, t, lang) }));
  const wars = s.warranties.filter((w) => w.vehicleId === v.id).map((w) => ({ w, view: warrantyView(w, s.today, t, lang) }));
  const km = Number(odo.replace(/[^\d]/g, ''));
  const check = km ? validateOdometer(km, v.odometerKm) : 'ok';

  const del = () => {
    const go = async () => { await s.deleteVehicle(v.id); router.back(); };
    if (Platform.OS === 'web') { if (confirm(`${t.delete}?`)) go(); } else Alert.alert(`${t.delete}?`, vehicleName(v), [{ text: t.cancel, style: 'cancel' }, { text: t.delete, style: 'destructive', onPress: go }]);
  };

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: vehicleName(v) }} />
      <View style={{ gap: 4 }}><H1>{vehicleName(v)}</H1><P muted>{vehicleFull(v)}{v.plate ? ` · ${v.plate}` : ''}</P></View>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}><P muted small>{t.odometer}</P><P bold>{fmt.km(v.odometerKm, lang)}</P></Row>
        <Row style={{ flexWrap: 'nowrap', alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field label={t.mileage} value={odo} onChangeText={setOdo} keyboardType="number-pad" error={check === 'lower' ? t.odoLower : null} hint={check === 'jump' ? t.odoJump : undefined} /></View>
          <Button title={t.save} disabled={!km || check === 'lower'} onPress={async () => { await s.logMileage(v.id, km); setOdo(''); }} />
        </Row>
      </Card>
      <Button title={`+ ${t.addRecord}`} onPress={() => router.push({ pathname: '/record/new', params: { vehicleId: v.id } })} />
      {rems.length > 0 && <H2>{t.reminders}</H2>}
      {rems.map(({ m, view }) => (
        <Card key={m.id}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{m.title}</P><Tag label={view.label} tone={view.tone} /></Row>
          <P muted small>{view.due} · {view.detail}</P>
          <Button kind="secondary" title={t.markDone} onPress={() => s.setReminderDone(m.id, true)} />
        </Card>
      ))}
      {wars.length > 0 && <H2>{t.warranties}</H2>}
      {wars.map(({ w, view }) => (
        <Card key={w.id}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{w.item}</P><Tag label={view.label} tone={view.tone} /></Row>
          <P muted small>{t.ends} {view.end}</P>
        </Card>
      ))}
      <H2>{t.timeline}</H2>
      {!recs.length ? <Empty text={t.noRecords} /> : recs.map((r) => <RecordRow key={r.id} r={r} showVehicle={false} />)}
      <Row style={{ marginTop: 16 }}>
        <Button kind="secondary" title={t.edit} onPress={() => router.push({ pathname: '/vehicle/new', params: { id: v.id } })} />
        <Button kind="ghost" title={t.delete} onPress={del} />
      </Row>
    </Screen>
  );
}
