import { router } from 'expo-router';
import { Platform, Share } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { backendConfigured } from '@/lib/supabase';
import { Button, Card, Chip, H1, KV, P, Row, Screen } from '@/ui/kit';

export default function Profile() {
  const { t, lang, setLang } = useI18n();
  const s = useStore();
  const exportData = async () => {
    const json = JSON.stringify({ exportedAt: new Date().toISOString(), vehicles: s.vehicles, records: s.records, warranties: s.warranties, reminders: s.reminders, mileage: s.mileage.filter((m) => m.source === 'manual'), documents: s.documents }, null, 2);
    if (Platform.OS === 'web') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      a.download = `autolog-export-${s.today}.json`; a.click();
    } else await Share.share({ message: json, title: 'AutoLog export' });
  };
  return (
    <Screen>
      <H1>{t.profile}</H1>
      <Card style={{ gap: 0 }}>
        <KV k={s.mode === 'cloud' ? t.syncedAs : t.localMode} v={s.session?.user.email ?? '—'} />
        <KV k={t.garage} v={String(s.vehicles.length)} />
        <KV k={t.timeline} v={String(s.records.length)} />
      </Card>
      <Card>
        <P bold>{t.language}</P>
        <Row><Chip label="العربية" on={lang === 'ar'} onPress={() => setLang('ar')} /><Chip label="English" on={lang === 'en'} onPress={() => setLang('en')} /></Row>
        {Platform.OS !== 'web' && <P muted small>{t.restartRtl}</P>}
      </Card>
      {s.mode === 'local' && backendConfigured && <Button title={t.createAccount} onPress={() => router.push('/welcome')} />}
      <Button kind="secondary" title={t.exportData} onPress={exportData} />
      <Button kind="ghost" title={t.signOut} onPress={async () => { await s.signOut(); router.replace('/welcome'); }} />
      <P muted small center>AutoLog v0.3 · {t.offlineNote}</P>
    </Screen>
  );
}
