import { router } from 'expo-router';
import { View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { backendConfigured } from '@/lib/supabase';
import { useColors } from '@/lib/theme';
import { Button, Card, Chip, H1, P, Row, Screen } from '@/ui/kit';
import { Icon } from '@/ui/icon';

export default function Welcome() {
  const c = useColors();
  const { t, lang, setLang } = useI18n();
  const { chooseLocal, mode } = useStore();
  const offline = async () => { if (mode !== 'local') await chooseLocal(); router.replace('/'); };
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 24 }}>
        <View style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: c.tx, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="mic" color={c.bg} size={30} />
        </View>
        <H1>{t.appName}</H1>
        <P muted center>{t.welcomeTitle}</P>
      </View>
      <Card>
        <P bold>{t.chooseLang}</P>
        <Row><Chip label="العربية" on={lang === 'ar'} onPress={() => setLang('ar')} /><Chip label="English" on={lang === 'en'} onPress={() => setLang('en')} /></Row>
      </Card>
      {backendConfigured ? (
        <>
          <Button title={t.createAcc} onPress={() => router.push('/auth/register')} />
          <Button kind="secondary" title={t.signIn} onPress={() => router.push('/auth/sign-in')} />
          <Button kind="ghost" title={t.useOffline} onPress={offline} />
          <P muted small center>{t.offlineNote}</P>
        </>
      ) : (
        <>
          <Button title={t.getStarted} onPress={offline} />
          <Card><P bold>{t.accountsSoon}</P><P muted small>{t.accountsSoonBody}</P></Card>
        </>
      )}
    </Screen>
  );
}
