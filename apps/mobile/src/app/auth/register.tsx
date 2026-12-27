import { useState } from 'react';
import { router } from 'expo-router';
import { isEmail, normalizeSaudiMobile, passwordIssues, type AuthErrorKey } from '@autolog/core';
import { resendSignup, signUp, verifySignup, type AuthResult } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { usePrefs } from '@/lib/prefs';
import { backendConfigured } from '@/lib/supabase';
import { Button, Card, Field, P, Row, Screen } from '@/ui/kit';
import { AccountsNotLive, AuthError, PasswordRules } from '@/ui/auth';

export default function Register() {
  const { t } = useI18n();
  const { prefs, setPrefs } = usePrefs();
  const [name, setName] = useState(prefs.name);
  const [mobile, setMobile] = useState(prefs.mobile);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'form' | 'code'>('form');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<AuthErrorKey | null>(null);
  const [resent, setResent] = useState(false);
  if (!backendConfigured) return <Screen edges={['bottom']}><AccountsNotLive /></Screen>;
  const issues = passwordIssues(password);
  const mobileOk = !mobile.trim() || !!normalizeSaudiMobile(mobile);
  const valid = name.trim().length >= 2 && isEmail(email) && mobileOk && !issues.length;
  const run = async (fn: () => Promise<AuthResult>, onOk: () => void) => { setBusy(true); setErr(null); const r = await fn(); setBusy(false); if (r.ok) onOk(); else setErr(r.error); };
  const submit = () => run(() => signUp({ email, password, name, mobile }), () => { setPrefs({ name: name.trim(), mobile: normalizeSaudiMobile(mobile) ?? '' }); setStep('code'); });

  if (step === 'code') return (
    <Screen edges={['bottom']}>
      <Card><P bold>{t.checkEmail}</P><P muted small>{t.signupCodeSent} {email.trim()}</P></Card>
      <Field label={t.code} value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} />
      <AuthError error={err} />
      <Button title={t.verify} loading={busy} disabled={code.trim().length < 6} onPress={() => run(() => verifySignup(email, code), () => router.replace('/'))} />
      <Button kind="ghost" title={resent ? t.codeResent : t.resendCode} disabled={resent} onPress={() => run(() => resendSignup(email), () => setResent(true))} />
    </Screen>
  );
  return (
    <Screen edges={['bottom']}>
      <Field label={t.fullName} value={name} onChangeText={setName} autoComplete="name" />
      <Field label={t.mobile} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" autoComplete="tel" placeholder="05X XXX XXXX" error={mobileOk ? null : t.mobileBad} />
      <Field label={t.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" inputMode="email" />
      <Field label={t.password} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
      <PasswordRules issues={issues} show={password.length > 0} />
      <AuthError error={err} />
      <Button title={t.createAcc} loading={busy} disabled={!valid} onPress={submit} />
      <P muted small>{t.signupNote}</P>
      <Row style={{ justifyContent: 'center' }}><P muted small>{t.haveAcc}</P><Button kind="ghost" title={t.signIn} onPress={() => router.replace('/auth/sign-in')} /></Row>
    </Screen>
  );
}
