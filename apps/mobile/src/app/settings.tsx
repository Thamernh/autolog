import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useI18n } from '@/lib/i18n';
import { usePrefs } from '@/lib/prefs';
import { requestNotifications } from '@/lib/notify';
import { useStore } from '@/lib/store';
import { Button, Card, Chip, KV, List, P, Row, Screen, Section, Toggle } from '@/ui/kit';

export default function Settings() {
  const { t, lang, setLang } = useI18n();
  const { prefs, setPrefs } = usePrefs();
  const s = useStore();
  const toggle = (k: 'notifMaint' | 'notifWarranty' | 'notifDocs') => async (v: boolean) => { if (v) await requestNotifications(); setPrefs({ [k]: v }); };
  const wipe = () => {
    const go = async () => {
      for (const v of s.vehicles) await s.deleteVehicle(v.id);
      for (const d of s.documents) await s.deleteDocument(d.id);
      await AsyncStorage.multiRemove(['autolog.onboarded', 'autolog.prefs']);
      router.replace('/');
    };
    if (Platform.OS === 'web') { if (confirm(t.wipeConfirm)) go(); } else Alert.alert(t.wipe, t.wipeConfirm, [{ text: t.cancel, style: 'cancel' }, { text: t.delete, style: 'destructive', onPress: go }]);
  };
  return (
    <Screen edges={[]}>
      <Section title={t.language} />
      <Row><Chip label="العربية" on={lang === 'ar'} onPress={() => setLang('ar')} /><Chip label="English" on={lang === 'en'} onPress={() => setLang('en')} /></Row>
      {Platform.OS !== 'web' && <P muted small>{t.restartRtl}</P>}
      <Section title={t.appearance} />
      <Row>{([['system', t.system], ['light', t.light], ['dark', t.dark]] as const).map(([k, l]) => <Chip key={k} label={l} on={prefs.theme === k} onPress={() => setPrefs({ theme: k })} />)}</Row>
      <Section title={t.notifs} />
      <List>
        <Toggle label={t.nMaint} value={prefs.notifMaint} onChange={toggle('notifMaint')} />
        <Toggle label={t.nWar} value={prefs.notifWarranty} onChange={toggle('notifWarranty')} />
        <Toggle label={t.nDocs} value={prefs.notifDocs} onChange={toggle('notifDocs')} last />
      </List>
      {Platform.OS === 'web' && <P muted small>{t.webNotifNote}</P>}
      <Section title={t.units} />
      <Card style={{ gap: 0 }}><KV k={t.distance} v="km" /><KV k={t.currency} v={lang === 'ar' ? 'ريال سعودي (شامل الضريبة ١٥٪)' : 'SAR (incl. 15% VAT)'} /></Card>
      <Section title={t.privacy} />
      <Card><P small>{s.mode === 'cloud' ? t.privacyCloud : t.privacyLocal}</P></Card>
      <Button kind="danger" title={t.wipe} onPress={wipe} />
    </Screen>
  );
}
