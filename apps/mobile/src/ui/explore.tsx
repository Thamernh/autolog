import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { fmt, type Outcome, type RepairCase, type Workshop } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { useI18n, type Dict } from '@/lib/i18n';
import { useColors } from '@/lib/theme';
import { Icon } from './icon';
import { Card, P, Row, Tag } from './kit';

/** Shown on every screen that uses sample community/workshop data. */
export function SampleBanner() {
  const c = useColors();
  const { t } = useI18n();
  const { sample } = useExplore();
  if (!sample) return null;
  return (
    <View accessibilityRole="text" style={{ flexDirection: 'row', gap: 8, alignItems: 'center', padding: 10, borderRadius: 12, backgroundColor: c.was }}>
      <Icon name="alert" size={18} color={c.wa} />
      <Text style={{ flex: 1, color: c.wa, fontSize: 12, fontWeight: '600', lineHeight: 17 }}>{t.sampleBanner}</Text>
    </View>
  );
}

export const outcomeTag = (o: Outcome, t: Dict) => (o === 'ok' ? { label: t.resolved, tone: 'ok' as const } : o === 'partial' ? { label: t.partly, tone: 'warn' as const } : { label: t.notResolved, tone: 'bad' as const });

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const c = useColors();
  return <Text style={{ color: c.wa, fontSize: size, fontWeight: '700' }}>★ {value.toFixed(1)}</Text>;
}

export function CaseRow({ k }: { k: RepairCase }) {
  const { t, lang } = useI18n();
  const x = useExplore();
  const w = k.workshopId ? x.workshops.find((y) => y.id === k.workshopId) : null;
  const o = outcomeTag(k.outcome, t);
  return (
    <Card onPress={() => router.push({ pathname: '/explore/case/[id]', params: { id: k.id } })}>
      <Row style={{ justifyContent: 'space-between' }}><Tag label={o.label} tone={o.tone} />{k.author === 'you' ? <Tag label={t.yours} tone="accent" /> : <P muted small>{fmt.date(k.date, lang)}</P>}</Row>
      <P bold>{k.title[lang]}</P>
      <P muted small>{k.car} · {fmt.km(k.km, lang)} · {w ? w.name[lang] : t.dealer}</P>
      <Row style={{ justifyContent: 'space-between' }}><P bold>{fmt.sar(k.costSar, lang)}</P><P muted small>{k.recurrence[lang]}</P></Row>
    </Card>
  );
}

export function WorkshopRow({ w, onPress }: { w: Workshop; onPress?: () => void }) {
  const c = useColors();
  const { t, lang } = useI18n();
  return (
    <Card onPress={onPress ?? (() => router.push({ pathname: '/explore/workshop/[id]', params: { id: w.id } }))}>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Row gap={6}><P bold>{w.name[lang]}</P>{w.verified && <Tag label={t.verified} tone="ok" />}</Row>
          <P muted small>{w.area[lang]} · {fmt.num(w.distKm)} {lang === 'ar' ? 'كم' : 'km'} · {'$'.repeat(w.costLevel)}</P>
          <P muted small>{w.specs.map((s) => specLabel(s, t)).join(' · ')}</P>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}><Stars value={w.rating} /><Text style={{ color: c.mu, fontSize: 11 }}>{fmt.num(w.reviewCount)}</Text></View>
      </Row>
    </Card>
  );
}

export const specLabel = (k: string, t: Dict) => (t.specs as Record<string, string>)[k] ?? k;

/** Schematic map: relative positions only (sample). Real maps arrive with the maps integration. */
export function SchematicMap({ items, selected, onSelect }: { items: Workshop[]; selected?: string; onSelect: (id: string) => void }) {
  const c = useColors();
  const { t } = useI18n();
  return (
    <View style={{ height: 260, borderRadius: 16, borderWidth: 1, borderColor: c.ln, backgroundColor: c.sf2, overflow: 'hidden' }} accessibilityLabel={t.sampleMap}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: '45%', height: 6, backgroundColor: c.ln }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: '40%', width: 6, backgroundColor: c.ln }} />
      <View style={{ position: 'absolute', left: '10%', right: '10%', top: '15%', bottom: '15%', borderRadius: 999, borderWidth: 4, borderColor: c.ln }} />
      <View style={{ position: 'absolute', left: '50%', top: '50%', width: 14, height: 14, marginLeft: -7, marginTop: -7, borderRadius: 7, backgroundColor: c.ac, borderWidth: 3, borderColor: c.sf }} />
      {items.map((w) => {
        const on = w.id === selected;
        return (
          <Pressable key={w.id} accessibilityRole="button" accessibilityLabel={w.name.en} onPress={() => onSelect(w.id)}
            style={{ position: 'absolute', left: `${w.x}%`, top: `${w.y}%`, transform: [{ translateX: -24 }, { translateY: -16 }], paddingHorizontal: 8, height: 28, borderRadius: 14, justifyContent: 'center', backgroundColor: on ? c.ac : c.tx, borderWidth: 2, borderColor: c.sf }}>
            <Text style={{ color: on ? c.aci : c.bg, fontSize: 12, fontWeight: '700' }}>★ {w.rating.toFixed(1)}</Text>
          </Pressable>
        );
      })}
      <Text style={{ position: 'absolute', bottom: 8, left: 10, color: c.mu, fontSize: 11 }}>{t.sampleMap}</Text>
    </View>
  );
}
