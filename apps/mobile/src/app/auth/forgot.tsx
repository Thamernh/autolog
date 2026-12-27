import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { isEmail, passwordIssues, type AuthErrorKey } from '@autolog/core';
import { resetWithCode, sendResetCode, type AuthResult } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { backendConfigured } from '@/lib/supabase';
import { Button, Card, Field, P, Screen } from '@/ui/kit';
import { AccountsNotLive, AuthError, PasswordRules } from '@/ui/auth';

export default function Forgot() {
  const { t } = useI18n();
  const p = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(p.email ?? '');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<AuthErrorKey | null>(null);
  if (!backendConfigured) return <Screen edges={['bottom']}><AccountsNotLive /></Screen>;
  const issues = passwordIssues(password);
  const run = async (fn: () => Promise<AuthResult>, onOk: () => void) => { setBusy(true); setErr(null); const r = await fn(); setBusy(false); if (r.ok) onOk(); else setErr(r.error); };
  return (
    <Screen edges={['bottom']}>
      <P muted small>{t.forgotIntro}</P>
      <Field label={t.email} value={email} onChangeText={(v) => { setEmail(v); setSent(false); }} keyboardType="email-address" autoCapitalize="none" autoComplete="email" editable={!sent} />
      {!sent ? (
        <>
          <AuthError error={err} />
          <Button title={t.sendCode} loading={busy} disabled={!isEmail(email)} onPress={() => run(() => sendResetCode(email), () => setSent(true))} />
        </>
      ) : (
        <>
          <Card><P muted small>{t.resetCodeSent}</P></Card>
          <Field label={t.code} value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} />
          <Field label={t.newPassword} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
          <PasswordRules issues={issues} show={password.length > 0} />
          <AuthError error={err} />
          <Button title={t.setPassword} loading={busy} disabled={code.trim().length < 6 || issues.length > 0} onPress={() => run(() => resetWithCode(email, code, password), () => router.replace('/'))} />
        </>
      )}
    </Screen>
  );
}
