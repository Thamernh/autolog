import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { useColors } from '@/lib/theme';
import { Button, Card, Chip, Field, H1, P, Row, Screen } from '@/ui/kit';
import { Icon } from '@/ui/icon';

export default function Welcome() {
  const c = useColors();
  const { t, lang, setLang } = useI18n();
  const { chooseLocal } = useStore();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const send = async () => {
    if (!supabase) return;
    setBusy(true); setErr(null);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) setErr(error.message); else setSent(true);
  };
  const verify = async () => {
    if (!supabase) return;
    setBusy(true); setErr(null);
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    setBusy(false);
    if (error) setErr(error.message); else router.replace('/');
  };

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
      {supabase ? (
        <Card style={{ gap: 12 }}>
          <P bold>{t.signIn}</P>
          <Field label={t.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" inputMode="email" />
          {sent && <Field label={t.code} value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} hint={t.codeSent} />}
          {err && <P small>{err}</P>}
          {sent ? <Button title={t.verify} onPress={verify} loading={busy} disabled={code.trim().length < 6} /> : <Button title={t.sendCode} onPress={send} loading={busy} disabled={!/^\S+@\S+\.\S+$/.test(email.trim())} />}
        </Card>
      ) : null}
      <Button kind={supabase ? 'ghost' : 'primary'} title={supabase ? t.useOffline : t.getStarted} onPress={async () => { await chooseLocal(); router.replace('/'); }} />
      <P muted small center>{t.offlineNote}</P>
    </Screen>
  );
}
