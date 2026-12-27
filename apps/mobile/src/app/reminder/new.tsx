import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName } from '@/lib/view';
import { Button, Chip, Field, P, Row, Screen } from '@/ui/kit';

const digits = (x: string) => x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d]/g, '');
const PRESETS = { en: ['Registration (Istimara) renewal', 'Insurance renewal', 'MVPI inspection (Fahas)', 'Tyre rotation', 'A/C service before summer'], ar: ['تجديد الاستمارة', 'تجديد التأمين', 'الفحص الدوري', 'تدوير الكفرات', 'صيانة المكيف قبل الصيف'] };

export default function NewReminder() {
  const { t, lang } = useI18n();
  const s = useStore();
  const p = useLocalSearchParams<{ vehicleId?: string; title?: string; km?: string; date?: string }>();
  const [vehicleId, setVehicleId] = useState(p.vehicleId ?? s.vehicles[0]?.id);
  const [title, setTitle] = useState(p.title ?? '');
  const [km, setKm] = useState(p.km ?? '');
  const [date, setDate] = useState(p.date ?? '');
  const [busy, setBusy] = useState(false);
  const dateOk = !date || /^\d{4}-\d{2}-\d{2}$/.test(date);
  const valid = vehicleId && title.trim() && (digits(km) || (date && dateOk)) && dateOk;
  const isDoc = PRESETS[lang].slice(0, 3).includes(title);
  const save = async () => {
    setBusy(true);
    try { await s.addReminder({ vehicleId: vehicleId!, title: title.trim(), kind: isDoc ? 'document' : 'service', dueKm: Number(digits(km)) || null, dueDate: date || null, done: false, sourceRecordId: null }); router.back(); }
    finally { setBusy(false); }
  };
  return (
    <Screen edges={['bottom']}>
      <P bold>{t.vehicle}</P>
      <Row>{s.vehicles.map((v) => <Chip key={v.id} label={vehicleName(v)} on={v.id === vehicleId} onPress={() => setVehicleId(v.id)} />)}</Row>
      <Row>{PRESETS[lang].map((x) => <Chip key={x} label={x} on={title === x} onPress={() => setTitle(x)} />)}</Row>
      <Field label={t.reminderTitle} value={title} onChangeText={setTitle} />
      <Field label={t.dueKm} value={km} onChangeText={setKm} keyboardType="number-pad" />
      <Field label={t.dueDate} value={date} onChangeText={setDate} placeholder="2027-03-01" error={dateOk ? null : t.required} hint={t.dueEither} />
      <Button title={t.save} onPress={save} disabled={!valid} loading={busy} />
    </Screen>
  );
}
