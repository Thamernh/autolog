import { useEffect, useState } from 'react';
import { Image, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { fmt, splitVat } from '@autolog/core';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { Button, Card, KV, P, Row } from './kit';

export type PickedImage = { uri: string; base64?: string | null };

export async function pickInvoice(source: 'camera' | 'library'): Promise<PickedImage | null> {
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.5, base64: true, allowsEditing: false };
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;
  }
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.[0]) return null;
  return { uri: res.assets[0].uri, base64: res.assets[0].base64 };
}

export function InvoicePicker({ onPicked }: { onPicked: (img: PickedImage) => void }) {
  const { t } = useI18n();
  const pick = async (src: 'camera' | 'library') => { const img = await pickInvoice(src); if (img) onPicked(img); };
  return (
    <Row>
      {Platform.OS !== 'web' && <Button kind="secondary" title={t.takePhoto} onPress={() => pick('camera')} />}
      <Button kind="secondary" title={Platform.OS === 'web' ? t.attachInvoice : t.fromLibrary} onPress={() => pick('library')} />
    </Row>
  );
}

export function InvoiceCard({ stored, total }: { stored: string; total: number | null }) {
  const c = useColors();
  const { t, lang } = useI18n();
  const { invoiceUrl } = useStore();
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { invoiceUrl(stored).then(setUrl); }, [stored]);
  const vat = total ? splitVat(total) : null;
  return (
    <Card style={{ gap: 10 }}>
      <P bold>{t.invoice}</P>
      {url && <Image source={{ uri: url }} style={{ width: '100%', height: 320, borderRadius: 10, backgroundColor: c.sf2 }} resizeMode="contain" accessibilityLabel={t.invoice} />}
      {vat && total != null && (
        <>
          <KV k={t.netAmount} v={fmt.sar(vat.net, lang)} />
          <KV k={t.vatAmount} v={fmt.sar(vat.vat, lang)} />
          <KV k={t.vatIncl} v={fmt.sar(total, lang)} />
        </>
      )}
      <P muted small>{t.scanNote}</P>
    </Card>
  );
}
