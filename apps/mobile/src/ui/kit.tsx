import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, useColors } from '@/lib/theme';
import { useI18n } from '@/lib/i18n';

export function Screen({ children, scroll = true, edges = ['top'] as const }: { children: ReactNode; scroll?: boolean; edges?: readonly ('top' | 'bottom')[] }) {
  const c = useColors();
  const { rtl } = useI18n();
  const body = <View style={[s.screen, { direction: rtl ? 'rtl' : 'ltr' }]}>{children}</View>;
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: c.bg }}>
      {scroll ? <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{body}</ScrollView> : body}
    </SafeAreaView>
  );
}

export function H1({ children }: { children: ReactNode }) { const c = useColors(); return <Text accessibilityRole="header" style={[s.h1, { color: c.tx }]}>{children}</Text>; }
export function H2({ children }: { children: ReactNode }) { const c = useColors(); return <Text accessibilityRole="header" style={[s.h2, { color: c.tx }]}>{children}</Text>; }
export function P({ children, muted, small, bold, center }: { children: ReactNode; muted?: boolean; small?: boolean; bold?: boolean; center?: boolean }) {
  const c = useColors();
  return <Text style={{ color: muted ? c.mu : c.tx, fontSize: small ? 13 : 15, lineHeight: small ? 18 : 22, fontWeight: bold ? '700' : '400', textAlign: center ? 'center' : undefined }}>{children}</Text>;
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const c = useColors();
  const st = [s.card, { backgroundColor: c.sf, borderColor: c.ln }, style];
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st, pressed && { opacity: 0.7 }]}>{children}</Pressable> : <View style={st}>{children}</View>;
}

export function Row({ children, gap = 8, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: 'wrap' }, style]}>{children}</View>;
}

export function Button({ title, onPress, kind = 'primary', disabled, loading, full }: { title: string; onPress?: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'danger'; disabled?: boolean; loading?: boolean; full?: boolean }) {
  const c = useColors();
  const bg = kind === 'primary' ? c.ac : kind === 'danger' ? c.ba : kind === 'secondary' ? c.sf : 'transparent';
  const fg = kind === 'primary' ? c.aci : kind === 'danger' ? '#fff' : kind === 'ghost' ? c.ac : c.tx;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled || loading} onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: kind === 'secondary' ? c.ln : 'transparent', opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, full && { alignSelf: 'stretch' }]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ color: fg, fontSize: 15, fontWeight: '600' }}>{title}</Text>}
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={onPress}
      style={[s.chip, { backgroundColor: on ? c.tx : c.sf, borderColor: on ? c.tx : c.ln }]}>
      <Text style={{ color: on ? c.bg : c.tx, fontSize: 14, fontWeight: '500' }}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label, tone = 'neutral' }: { label: string; tone?: 'ok' | 'warn' | 'bad' | 'accent' | 'neutral' }) {
  const c = useColors();
  const map = { ok: [c.oks, c.ok], warn: [c.was, c.wa], bad: [c.bas, c.ba], accent: [c.acs, c.ac], neutral: [c.sf2, c.mu] } as const;
  const [bg, fg] = map[tone];
  return <View style={[s.tag, { backgroundColor: bg }]}><Text style={{ color: fg, fontSize: 12, fontWeight: '600' }}>{label}</Text></View>;
}

export function Field({ label, error, hint, ...props }: TextInputProps & { label: string; error?: string | null; hint?: string }) {
  const c = useColors();
  const { rtl } = useI18n();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.mu, fontSize: 13, fontWeight: '600' }}>{label}</Text>
      <TextInput placeholderTextColor={c.mu} accessibilityLabel={label} {...props}
        style={[s.input, { color: c.tx, backgroundColor: c.sf, borderColor: error ? c.ba : c.ln, textAlign: rtl ? 'right' : 'left' }, props.multiline && { minHeight: 96, textAlignVertical: 'top', paddingTop: 12 }]} />
      {error ? <Text style={{ color: c.ba, fontSize: 12 }}>{error}</Text> : hint ? <Text style={{ color: c.mu, fontSize: 12 }}>{hint}</Text> : null}
    </View>
  );
}

export function KV({ k, v }: { k: string; v: ReactNode }) {
  const c = useColors();
  return (
    <View style={[s.kv, { borderBottomColor: c.ln }]}>
      <Text style={{ color: c.mu, fontSize: 14 }}>{k}</Text>
      {typeof v === 'string' ? <Text style={{ color: c.tx, fontSize: 14, fontWeight: '600', flexShrink: 1 }}>{v}</Text> : v}
    </View>
  );
}

export function Empty({ text, action }: { text: string; action?: ReactNode }) {
  return <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}><P muted center>{text}</P>{action}</Card>;
}

const s = StyleSheet.create({
  screen: { padding: 20, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  h1: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontSize: 18, fontWeight: '700', marginTop: 8 },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: 16, gap: 8 },
  btn: { minHeight: 48, paddingHorizontal: 18, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start' },
  input: { minHeight: 48, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 14, fontSize: 16 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
});
