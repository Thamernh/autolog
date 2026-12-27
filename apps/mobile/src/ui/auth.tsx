import { router } from 'expo-router';
import { Text, View } from 'react-native';
import type { AuthErrorKey, PasswordIssue } from '@autolog/core';
import { useI18n } from '@/lib/i18n';
import { useColors } from '@/lib/theme';
import { Icon } from './icon';
import { Button, Card, P } from './kit';

/** Shown instead of a form until the Supabase keys are set, so nothing pretends to work. */
export function AccountsNotLive() {
  const { t } = useI18n();
  return (
    <Card style={{ gap: 10 }}>
      <P bold>{t.accountsSoon}</P>
      <P muted small>{t.accountsSoonBody}</P>
      <Button kind="secondary" title={t.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))} />
    </Card>
  );
}

export function AuthError({ error }: { error: AuthErrorKey | null }) {
  const c = useColors();
  const { t } = useI18n();
  if (!error) return null;
  return <View accessibilityLiveRegion="polite" style={{ padding: 10, borderRadius: 10, backgroundColor: c.bas }}><Text style={{ color: c.ba, fontSize: 13 }}>{t.authErr[error]}</Text></View>;
}

/** Live checklist under a new-password field. */
export function PasswordRules({ issues, show }: { issues: PasswordIssue[]; show: boolean }) {
  const c = useColors();
  const { t } = useI18n();
  if (!show) return null;
  return (
    <View style={{ gap: 4 }}>
      {(['length', 'letter', 'number'] as const).map((k) => {
        const ok = !issues.includes(k);
        return (
          <View key={k} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            <Icon name={ok ? 'check' : 'close'} size={14} color={ok ? c.ok : c.mu} />
            <Text style={{ color: ok ? c.ok : c.mu, fontSize: 12 }}>{t.pwRule[k]}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function OrDivider() {
  const c = useColors();
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: c.ln }} /><Text style={{ color: c.mu, fontSize: 12 }}>{t.orWord}</Text><View style={{ flex: 1, height: 1, backgroundColor: c.ln }} />
    </View>
  );
}
