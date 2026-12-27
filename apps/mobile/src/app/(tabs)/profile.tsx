import { router } from 'expo-router';
import { Platform, Share, Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { KSA_CITIES, usePrefs } from '@/lib/prefs';
import { useStore } from '@/lib/store';
import { backendConfigured } from '@/lib/supabase';
import { useColors } from '@/lib/theme';
import { Button, Card, H1, List, ListItem, P, Row, Screen, Stat } from '@/ui/kit';

export default function Profile() {
  const c = useColors();
  const { t, lang } = useI18n();
  const { prefs } = usePrefs();
  const s = useStore();
  const name = prefs.name || s.session?.user.email?.split('@')[0] || t.driver;
  const initials = name.split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  const city = KSA_CITIES.find((x) => x.en === prefs.city)?.[lang];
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
      <Card onPress={() => router.push('/edit-profile')}>
        <Row gap={14} style={{ flexWrap: 'nowrap' }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.tx, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: c.bg, fontSize: 20, fontWeight: '700' }}>{initials}</Text></View>
          <View style={{ flex: 1, gap: 2 }}>
            <P bold>{name}</P>
            <P muted small>{[city, s.mode === 'cloud' ? `${t.syncedAs} ${s.session?.user.email ?? ''}` : t.localMode].filter(Boolean).join(' · ')}</P>
          </View>
          <P small bold>{t.edit}</P>
        </Row>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Stat label={t.garage} value={String(s.vehicles.length)} />
          <Stat label={t.records.charAt(0).toUpperCase() + t.records.slice(1)} value={String(s.records.length)} />
          <Stat label={t.documents} value={String(s.documents.length)} />
        </Row>
      </Card>
      {s.mode === 'local' && backendConfigured && <Button title={t.createAccount} onPress={() => router.push('/auth/register')} />}
      <List>
        <ListItem icon="bell" title={t.notifs} onPress={() => router.push('/notifications')} />
        <ListItem icon="gear" title={t.settings} onPress={() => router.push('/settings')} />
        <ListItem icon="globe" title={t.language} sub={lang === 'ar' ? 'العربية' : 'English'} onPress={() => router.push('/settings')} />
        <ListItem icon="upload" title={t.exportData} onPress={exportData} />
        <ListItem icon="life" title={t.support} onPress={() => router.push('/support')} last />
      </List>
      <Button kind="ghost" title={t.signOut} onPress={async () => { await s.signOut(); router.replace('/welcome'); }} />
      <P muted small center>AutoLog v0.6 · {s.mode === 'cloud' ? t.cloudNote : t.offlineNote}</P>
    </Screen>
  );
}
