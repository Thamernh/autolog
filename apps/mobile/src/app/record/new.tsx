import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { CATEGORIES, DEFAULT_INTERVAL_KM, validateOdometer, type Category } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName } from '@/lib/view';
import { Button, Chip, Field, P, Row, Screen } from '@/ui/kit';

const digits = (x: string) => x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d.]/g, '');

export default function NewRecord() {
  const { t, lang } = useI18n();
  const s = useStore();
  const p = useLocalSearchParams<{ vehicleId?: string }>();
  const [vehicleId, setVehicleId] = useState(p.vehicleId ?? s.vehicles[0]?.id);
  const [category, setCategory] = useState<Category>('oil');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(s.today);
  const [km, setKm] = useState('');
  const [cost, setCost] = useState('');
  const [workshop, setWorkshop] = useState('');
  const [parts, setParts] = useState('');
  const [warranty, setWarranty] = useState('');
  const [nextKm, setNextKm] = useState(String(DEFAULT_INTERVAL_KM.oil));
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const v = s.vehicles.find((x) => x.id === vehicleId);
  const kmN = Number(digits(km));
  const odoCheck = v && kmN ? validateOdometer(kmN, v.odometerKm) : 'ok';
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= s.today;

  const pickCat = (k: Category) => { setCategory(k); setNextKm(DEFAULT_INTERVAL_KM[k] ? String(DEFAULT_INTERVAL_KM[k]) : ''); };
  const save = async () => {
    if (!v) return;
    setBusy(true); setErr(null);
    try {
      await s.addRecord(
        { vehicleId: v.id, type: 'maintenance', category, title: title.trim() || CATEGORY_LABEL[category][lang], serviceDate: date, odometerKm: kmN || null, costSar: cost ? Number(digits(cost)) : null, workshopName: workshop.trim() || null, parts: parts.trim() || null, notes: notes.trim() || null, source: 'manual', hasInvoice: false },
        { warrantyMonths: Number(digits(warranty)) || undefined, nextIntervalKm: Number(digits(nextKm)) || undefined, brand: parts.trim() || undefined },
      );
      router.back();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  if (!s.vehicles.length) return <Screen><P>{t.noVehicles}</P><Button title={t.addVehicle} onPress={() => router.replace('/vehicle/new')} /></Screen>;
  return (
    <Screen edges={['bottom']}>
      <P bold>{t.vehicle}</P>
      <Row>{s.vehicles.map((x) => <Chip key={x.id} label={vehicleName(x)} on={x.id === vehicleId} onPress={() => setVehicleId(x.id)} />)}</Row>
      <P bold>{t.category}</P>
      <Row>{CATEGORIES.map((k) => <Chip key={k} label={CATEGORY_LABEL[k][lang]} on={k === category} onPress={() => pickCat(k)} />)}</Row>
      <Field label={t.title} value={title} onChangeText={setTitle} placeholder={CATEGORY_LABEL[category][lang]} />
      <Field label={t.date} value={date} onChangeText={setDate} error={dateOk ? null : t.required} />
      <Field label={t.mileage} value={km} onChangeText={setKm} keyboardType="number-pad" error={odoCheck === 'lower' ? t.odoLower : null} hint={odoCheck === 'jump' ? t.odoJump : undefined} />
      <Field label={t.cost} value={cost} onChangeText={setCost} keyboardType="decimal-pad" />
      <Field label={t.workshop} value={workshop} onChangeText={setWorkshop} />
      <Field label={t.parts} value={parts} onChangeText={setParts} />
      <Field label={t.warrantyMonths} value={warranty} onChangeText={setWarranty} keyboardType="number-pad" />
      <Field label={t.nextKm} value={nextKm} onChangeText={setNextKm} keyboardType="number-pad" />
      <Field label={t.notes} value={notes} onChangeText={setNotes} multiline />
      {err && <P small>{err}</P>}
      <Button title={t.save} onPress={save} loading={busy} disabled={!dateOk} />
    </Screen>
  );
}
