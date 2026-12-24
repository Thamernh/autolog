import { useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Platform } from 'react-native';
import { DOC_KINDS, type DocKind } from '@autolog/core';
import { DOC_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName } from '@/lib/view';
import { Button, Chip, Field, P, Row, Screen } from '@/ui/kit';

const toLatin = (x: string) => x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/** Add a document, or edit one when opened with ?id=. */
export default function DocumentForm() {
  const { t, lang } = useI18n();
  const s = useStore();
  const p = useLocalSearchParams<{ id?: string; vehicleId?: string; kind?: DocKind }>();
  const existing = p.id ? s.documents.find((d) => d.id === p.id) : undefined;
  const [kind, setKind] = useState<DocKind>(existing?.kind ?? p.kind ?? 'registration');
  const [vehicleId, setVehicleId] = useState<string | null>(existing ? existing.vehicleId : p.vehicleId ?? s.vehicles[0]?.id ?? null);
  const [label, setLabel] = useState(existing?.label ?? '');
  const [number, setNumber] = useState(existing?.number ?? '');
  const [provider, setProvider] = useState(existing?.provider ?? '');
  const [expiry, setExpiry] = useState(existing?.expiryDate ?? '');
  const [busy, setBusy] = useState(false);
  const date = toLatin(expiry.trim());
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
  const needsCar = kind !== 'license';
  const valid = dateOk && (!needsCar || vehicleId) && (kind !== 'other' || label.trim());

  const save = async () => {
    setBusy(true);
    const row = { kind, vehicleId: needsCar ? vehicleId : vehicleId ?? null, label: kind === 'other' ? label.trim() : null, number: number.trim() || null, provider: provider.trim() || null, expiryDate: date, notes: existing?.notes ?? null };
    try { if (existing) await s.updateDocument(existing.id, row); else await s.addDocument(row); router.back(); } finally { setBusy(false); }
  };
  const del = () => {
    if (!existing) return;
    const go = async () => { await s.deleteDocument(existing.id); router.back(); };
    if (Platform.OS === 'web') { if (confirm(`${t.delete}?`)) go(); } else Alert.alert(`${t.delete}?`, '', [{ text: t.cancel, style: 'cancel' }, { text: t.delete, style: 'destructive', onPress: go }]);
  };

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: existing ? t.editDocument : t.addDocument }} />
      <P bold>{t.docKind}</P>
      <Row>{DOC_KINDS.map((k) => <Chip key={k} label={DOC_LABEL[k][lang]} on={kind === k} onPress={() => setKind(k)} />)}</Row>
      {kind === 'other' && <Field label={t.docLabel} value={label} onChangeText={setLabel} />}
      <P bold>{t.vehicle}</P>
      <Row>
        {!needsCar && <Chip label={t.driverDoc} on={vehicleId === null} onPress={() => setVehicleId(null)} />}
        {s.vehicles.map((v) => <Chip key={v.id} label={vehicleName(v)} on={v.id === vehicleId} onPress={() => setVehicleId(v.id)} />)}
      </Row>
      <Field label={t.expiryDate} value={expiry} onChangeText={setExpiry} placeholder="2027-06-30" inputMode="numeric" error={expiry && !dateOk ? t.required : null} />
      {(kind === 'insurance' || kind === 'inspection') && <Field label={t.docProvider} value={provider} onChangeText={setProvider} />}
      <Field label={t.docNumber} value={number} onChangeText={setNumber} autoCapitalize="characters" />
      <Button title={t.save} onPress={save} disabled={!valid} loading={busy} />
      {existing && <Button kind="ghost" title={t.delete} onPress={del} />}
    </Screen>
  );
}
