import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Button, Chip, Field, P, Row, Screen } from '@/ui/kit';

const MAKES = ['Toyota', 'Hyundai', 'Nissan', 'Ford', 'Chevrolet', 'GMC', 'Lexus', 'Kia', 'Honda', 'Mitsubishi', 'Mazda', 'Isuzu'];
const digits = (x: string) => x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d]/g, '');

export default function NewVehicle() {
  const { t } = useI18n();
  const s = useStore();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = id ? s.vehicles.find((v) => v.id === id) : undefined;
  const [make, setMake] = useState(existing?.make ?? '');
  const [model, setModel] = useState(existing?.model ?? '');
  const [year, setYear] = useState(existing ? String(existing.year) : '');
  const [odo, setOdo] = useState(existing ? String(existing.odometerKm) : '');
  const [nickname, setNick] = useState(existing?.nickname ?? '');
  const [plate, setPlate] = useState(existing?.plate ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const y = Number(digits(year));
  const valid = make.trim() && model.trim() && y >= 1960 && y <= new Date().getFullYear() + 1;

  const save = async () => {
    setBusy(true); setErr(null);
    try {
      const v = { make: make.trim(), model: model.trim(), year: y, odometerKm: Number(digits(odo)) || 0, nickname: nickname.trim() || null, plate: plate.trim() || null };
      if (existing) await s.updateVehicle(existing.id, v); else await s.addVehicle(v);
      router.back();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']}>
      <P bold>{t.make}</P>
      <Row>{MAKES.map((m) => <Chip key={m} label={m} on={make === m} onPress={() => setMake(m)} />)}</Row>
      <Field label={t.make} value={make} onChangeText={setMake} />
      <Field label={t.model} value={model} onChangeText={setModel} placeholder="Land Cruiser" />
      <Field label={t.year} value={year} onChangeText={setYear} keyboardType="number-pad" maxLength={4} placeholder="2021" />
      <Field label={t.odometer} value={odo} onChangeText={setOdo} keyboardType="number-pad" placeholder="64300" />
      <Field label={t.nickname} value={nickname} onChangeText={setNick} />
      <Field label={t.plate} value={plate} onChangeText={setPlate} />
      {err && <P small>{err}</P>}
      <Button title={t.save} onPress={save} disabled={!valid} loading={busy} />
    </Screen>
  );
}
