import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Platform } from 'react-native';
import { fmt } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName, warrantyView } from '@/lib/view';
import { Button, Card, Empty, H1, KV, P, Row, Screen } from '@/ui/kit';
import { InvoiceCard, InvoicePicker } from '@/ui/invoice';

export default function RecordDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const s = useStore();
  const r = s.records.find((x) => x.id === id);
  if (!r) return <Screen><Empty text={t.noRecords} /></Screen>;
  const v = s.vehicles.find((x) => x.id === r.vehicleId);
  const w = s.warranties.find((x) => x.recordId === r.id);
  const del = () => {
    const go = async () => { await s.deleteRecord(r.id); router.back(); };
    if (Platform.OS === 'web') { if (confirm(t.deleteConfirm)) go(); } else Alert.alert(t.deleteConfirm, r.title, [{ text: t.cancel, style: 'cancel' }, { text: t.delete, style: 'destructive', onPress: go }]);
  };
  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: CATEGORY_LABEL[r.category][lang] }} />
      <H1>{r.title}</H1>
      {v && <P muted>{vehicleName(v)}</P>}
      <Card style={{ gap: 0 }}>
        <KV k={t.date} v={fmt.date(r.serviceDate, lang)} />
        {r.odometerKm != null && <KV k={t.mileage} v={fmt.km(r.odometerKm, lang)} />}
        {r.costSar != null && <KV k={t.cost} v={fmt.sar(r.costSar, lang)} />}
        {r.workshopName && <KV k={t.workshop} v={r.workshopName} />}
        {r.parts && <KV k={t.parts} v={r.parts} />}
        <KV k={t.source} v={r.source === 'voice' ? t.voiceSrc : r.source === 'scan' ? t.scanSrc : t.manualSrc} />
        {w && <KV k={t.warranties} v={`${w.months} · ${t.ends} ${warrantyView(w, s.today, t, lang).end}`} />}
      </Card>
      {r.notes && <Card><P>{r.notes}</P></Card>}
      {r.invoiceUri ? <InvoiceCard stored={r.invoiceUri} total={r.costSar} /> : (
        <Card><P muted small>{t.noInvoice}</P><InvoicePicker onPicked={(img) => s.attachInvoice(r.id, img.uri, img.base64)} /></Card>
      )}
      <Row>
        <Button kind="secondary" title={t.edit} onPress={() => router.push({ pathname: '/record/new', params: { id: r.id } })} />
        {r.type === 'repair' && <Button kind="secondary" title={t.shareCase} onPress={() => router.push({ pathname: '/explore/publish', params: { recordId: r.id } })} />}
        <Button kind="ghost" title={t.delete} onPress={del} />
      </Row>
    </Screen>
  );
}
