import { useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Image } from 'react-native';
import { InvoicePicker, type PickedImage } from '@/ui/invoice';
import { CATEGORIES, DEFAULT_INTERVAL_KM, validateOdometer, type Category, type RecordType } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName } from '@/lib/view';
import { Button, Chip, Field, P, Row, Screen } from '@/ui/kit';

const digits = (x: string) => x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d.]/g, '');

export default function NewRecord() {
  const { t, lang } = useI18n();
  const s = useStore();
  const p = useLocalSearchParams<{ vehicleId?: string; id?: string; category?: Category; type?: 'repair' | 'maintenance'; scan?: string }>();
  const scanMode = p.scan === '1';
  const ex = p.id ? s.records.find((r) => r.id === p.id) : undefined;
  const [vehicleId, setVehicleId] = useState(ex?.vehicleId ?? p.vehicleId ?? s.vehicles[0]?.id);
  const [category, setCategory] = useState<Category>(ex?.category ?? p.category ?? 'oil');
  const [type, setType] = useState<RecordType>(ex?.type ?? p.type ?? 'maintenance');
  const [title, setTitle] = useState(ex?.title ?? '');
  const [date, setDate] = useState(ex?.serviceDate ?? s.today);
  const [km, setKm] = useState(ex?.odometerKm != null ? String(ex.odometerKm) : '');
  const [cost, setCost] = useState(ex?.costSar != null ? String(ex.costSar) : '');
  const [workshop, setWorkshop] = useState(ex?.workshopName ?? '');
  const [parts, setParts] = useState(ex?.parts ?? '');
  const [warranty, setWarranty] = useState('');
  const [nextKm, setNextKm] = useState(ex ? '' : String(DEFAULT_INTERVAL_KM[p.category ?? 'oil'] ?? ''));
  const [notes, setNotes] = useState(ex?.notes ?? '');
  const [invoice, setInvoice] = useState<PickedImage | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const v = s.vehicles.find((x) => x.id === vehicleId);
  const kmN = Number(digits(km));
  const odoCheck = v && kmN && !ex ? validateOdometer(kmN, v.odometerKm) : 'ok';
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= s.today;

  const pickCat = (k: Category) => { setCategory(k); setNextKm(DEFAULT_INTERVAL_KM[k] ? String(DEFAULT_INTERVAL_KM[k]) : ''); };
  const save = async () => {
    if (!v) return;
    setBusy(true); setErr(null);
    try {
      const fields = { vehicleId: v.id, category, type, title: title.trim() || CATEGORY_LABEL[category][lang], serviceDate: date, odometerKm: kmN || null, costSar: cost ? Number(digits(cost)) : null, workshopName: workshop.trim() || null, parts: parts.trim() || null, notes: notes.trim() || null };
      let id = ex?.id;
      if (ex) await s.updateRecord(ex.id, fields);
      else {
        const rec = await s.addRecord(
          { ...fields, source: scanMode && invoice ? 'scan' : 'manual', hasInvoice: false },
          { warrantyMonths: Number(digits(warranty)) || undefined, nextIntervalKm: Number(digits(nextKm)) || undefined, brand: parts.trim() || undefined },
        );
        id = rec.id;
      }
      if (invoice && id) await s.attachInvoice(id, invoice.uri, invoice.base64);
      router.back();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  if (!s.vehicles.length) return <Screen><P>{t.noVehicles}</P><Button title={t.addVehicle} onPress={() => router.replace('/vehicle/new')} /></Screen>;
  return (
    <Screen edges={['bottom']}>
      {(ex || scanMode) && <Stack.Screen options={{ title: ex ? t.editRecord : t.scanInv }} />}
      {scanMode && !ex && (
        <>
          <P muted small>{t.scanIntro}</P>
          {invoice ? <Image source={{ uri: invoice.uri }} style={{ width: '100%', height: 220, borderRadius: 10 }} resizeMode="contain" /> : null}
          <InvoicePicker onPicked={setInvoice} />
        </>
      )}
      <P bold>{t.vehicle}</P>
      <Row>{s.vehicles.map((x) => <Chip key={x.id} label={vehicleName(x)} on={x.id === vehicleId} onPress={() => setVehicleId(x.id)} />)}</Row>
      <Row>{(['maintenance', 'repair'] as const).map((k) => <Chip key={k} label={k === 'repair' ? t.repair : t.maintenance} on={type === k} onPress={() => setType(k)} />)}</Row>
      <P bold>{t.category}</P>
      <Row>{CATEGORIES.map((k) => <Chip key={k} label={CATEGORY_LABEL[k][lang]} on={k === category} onPress={() => pickCat(k)} />)}</Row>
      <Field label={t.title} value={title} onChangeText={setTitle} placeholder={CATEGORY_LABEL[category][lang]} />
      <Field label={t.date} value={date} onChangeText={setDate} error={dateOk ? null : t.required} />
      <Field label={t.mileage} value={km} onChangeText={setKm} keyboardType="number-pad" error={odoCheck === 'lower' ? t.odoLower : null} hint={odoCheck === 'jump' ? t.odoJump : undefined} />
      <Field label={t.cost} value={cost} onChangeText={setCost} keyboardType="decimal-pad" />
      <Field label={t.workshop} value={workshop} onChangeText={setWorkshop} />
      <Field label={t.parts} value={parts} onChangeText={setParts} />
      {!ex && <Field label={t.warrantyMonths} value={warranty} onChangeText={setWarranty} keyboardType="number-pad" />}
      {!ex && <Field label={t.nextKm} value={nextKm} onChangeText={setNextKm} keyboardType="number-pad" />}
      <Field label={t.notes} value={notes} onChangeText={setNotes} multiline />
      {!scanMode && <P bold>{t.invoice}</P>}
      {!scanMode && invoice ? <Image source={{ uri: invoice.uri }} style={{ width: '100%', height: 200, borderRadius: 10 }} resizeMode="contain" /> : null}
      {!scanMode && <InvoicePicker onPicked={setInvoice} />}
      {err && <P small>{err}</P>}
      <Button title={t.save} onPress={save} loading={busy} disabled={!dateOk} />
    </Screen>
  );
}
