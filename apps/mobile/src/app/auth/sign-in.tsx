import { useState } from 'react';
import { router } from 'expo-router';
import { isEmail, type AuthErrorKey } from '@autolog/core';
import { oauthProviders, sendSignInCode, signInWithPassword, signInWithProvider, verifySignInCode, type AuthResult } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { backendConfigured } from '@/lib/supabase';
import { Button, Field, P, Row, Screen } from '@/ui/kit';
import { AccountsNotLive, AuthError, OrDivider } from '@/ui/auth';

export default function SignIn() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'password' | 'code'>('password');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<AuthErrorKey | null>(null);
  if (!backendConfigured) return <Screen edges={['bottom']}><AccountsNotLive /></Screen>;
  const run = async (fn: () => Promise<AuthResult>, onOk: () => void) => { setBusy(true); setErr(null); const r = await fn(); setBusy(false); if (r.ok) onOk(); else setErr(r.error); };
  const done = () => router.replace('/');
  const emailOk = isEmail(email);
  return (
    <Screen edges={['bottom']}>
      <Field label={t.email} value={email} onChangeText={(v) => { setEmail(v); setCodeSent(false); }} keyboardType="email-address" autoCapitalize="none" autoComplete="email" inputMode="email" />
      {mode === 'password' ? (
        <>
          <Field label={t.password} value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" onSubmitEditing={() => emailOk && password && run(() => signInWithPassword(email, password), done)} />
          <Row style={{ justifyContent: 'flex-end' }}><Button kind="ghost" title={t.forgot} onPress={() => router.push({ pathname: '/auth/forgot', params: { email } })} /></Row>
          <AuthError error={err} />
          <Button title={t.signIn} loading={busy} disabled={!emailOk || !password} onPress={() => run(() => signInWithPassword(email, password), done)} />
          <Button kind="ghost" title={t.emailMeCode} onPress={() => { setMode('code'); setErr(null); }} />
        </>
      ) : (
        <>
          {codeSent && <Field label={t.code} value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} hint={t.codeSent} />}
          <AuthError error={err} />
          {codeSent
            ? <Button title={t.verify} loading={busy} disabled={code.trim().length < 6} onPress={() => run(() => verifySignInCode(email, code), done)} />
            : <Button title={t.sendCode} loading={busy} disabled={!emailOk} onPress={() => run(() => sendSignInCode(email), () => setCodeSent(true))} />}
          <Button kind="ghost" title={t.usePassword} onPress={() => { setMode('password'); setErr(null); }} />
        </>
      )}
      {oauthProviders().length > 0 && <OrDivider />}
      {oauthProviders().map((p) => <Button key={p} kind="secondary" title={p === 'google' ? t.withGoogle : t.withApple} onPress={() => run(() => signInWithProvider(p), () => {})} />)}
      <OrDivider />
      <Row style={{ justifyContent: 'center' }}><P muted small>{t.noAcc}</P><Button kind="ghost" title={t.createAcc} onPress={() => router.replace('/auth/register')} /></Row>
    </Screen>
  );
}
