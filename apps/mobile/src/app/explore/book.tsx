import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { addDays, fmt } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName } from '@/lib/view';
import { Button, Card, Chip, Field, P, Row, Screen } from '@/ui/kit';

const SLOTS = ['09:00', '11:00', '14:00', '17:00', '20:00'];

/** Booking request. In sample mode it is kept on this device only and nothing is sent. */
export default function Book() {
  const { wid } = useLocalSearchParams<{ wid: string }>();
  const { t, lang } = useI18n();
  const x = useExplore();
  const s = useStore();
  const w = x.workshops.find((y) => y.id === wid);
  const [picked, setVehicleId] = useState<string | undefined>();
  const vehicleId = picked ?? s.vehicles[0]?.id;
  const [service, setService] = useState<string>(CATEGORY_LABEL.oil[lang]);
  // Friday is the weekend in KSA: skip it in the suggested days.
  const days = Array.from({ length: 8 }, (_, i) => addDays(s.today, i + 1)).filter((d) => new Date(d + 'T12:00:00Z').getUTCDay() !== 5).slice(0, 6);
  const [date, setDate] = useState(days[0]);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [note, setNote] = useState('');
  if (!w) return null;
  return (
    <Screen edges={['bottom']}>
      <P bold>{w.name[lang]}</P>
      <P muted small>{w.hours[lang]}</P>
      {s.vehicles.length > 0 && <><P bold>{t.vehicle}</P><Row>{s.vehicles.map((v) => <Chip key={v.id} label={vehicleName(v)} on={v.id === vehicleId} onPress={() => setVehicleId(v.id)} />)}</Row></>}
      <P bold>{t.category}</P>
      <Row>{(['oil', 'ac', 'brakes', 'tyres', 'battery', 'engine', 'other'] as const).map((k) => <Chip key={k} label={CATEGORY_LABEL[k][lang]} on={service === CATEGORY_LABEL[k][lang]} onPress={() => setService(CATEGORY_LABEL[k][lang])} />)}</Row>
      <P bold>{t.day}</P>
      <Row>{days.map((d) => <Chip key={d} label={fmt.date(d, lang)} on={d === date} onPress={() => setDate(d)} />)}</Row>
      <P bold>{t.time}</P>
      <Row>{SLOTS.map((x2) => <Chip key={x2} label={x2} on={x2 === slot} onPress={() => setSlot(x2)} />)}</Row>
      <Field label={t.notes} value={note} onChangeText={setNote} multiline />
      <Card><P muted small>{x.sample ? t.bookingSampleNote : t.bookingNote}</P></Card>
      <Button title={t.requestBooking} disabled={!vehicleId} onPress={() => { x.requestBooking({ workshopId: w.id, vehicleId: vehicleId!, service, date, slot, note: note.trim() }); router.back(); }} />
    </Screen>
  );
}
