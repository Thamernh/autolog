import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { fmt, summariseSpend, type Period } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { vehicleName } from '@/lib/view';
import { Card, Chip, Empty, H1, H2, P, Row, Screen } from '@/ui/kit';

const MONTHS = { en: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], ar: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'] };

function Bars({ items, color }: { items: { label: string; value: number; text: string; onPress?: () => void }[]; color: string }) {
  const c = useColors();
  const max = Math.max(1, ...items.map((x) => x.value));
  return (
    <Card style={{ gap: 12 }}>
      {items.map((x, i) => (
        <Pressable key={i} disabled={!x.onPress} onPress={x.onPress} accessibilityRole={x.onPress ? 'button' : undefined} style={{ gap: 4 }}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}><View style={{ flex: 1 }}><P small>{x.label}</P></View><P small bold>{x.text}</P></Row>
          <View style={{ height: 8, borderRadius: 8, backgroundColor: c.sf2 }}><View style={{ width: `${(100 * x.value) / max}%`, height: 8, borderRadius: 8, backgroundColor: color }} /></View>
        </Pressable>
      ))}
    </Card>
  );
}

export default function Expenses() {
  const c = useColors();
  const { t, lang } = useI18n();
  const s = useStore();
  const [period, setPeriod] = useState<Period>('year');
  const [vehicleId, setVehicleId] = useState<string | undefined>();
  const sum = summariseSpend(s.records, period, s.today, vehicleId);
  const maxM = Math.max(1, ...sum.byMonth.map((m) => m.total));
  return (
    <Screen edges={[]}>
      <Row>{([['year', t.thisYear], ['12m', t.last12], ['all', t.allTime]] as const).map(([k, l]) => <Chip key={k} label={l} on={period === k} onPress={() => setPeriod(k)} />)}</Row>
      {s.vehicles.length > 1 && <Row><Chip label={t.allCars} on={!vehicleId} onPress={() => setVehicleId(undefined)} />{s.vehicles.map((v) => <Chip key={v.id} label={vehicleName(v)} on={vehicleId === v.id} onPress={() => setVehicleId(v.id)} />)}</Row>}
      <Card><P muted small>{t.total}</P><H1>{fmt.sar(sum.total, lang)}</H1><P muted small>{sum.count} {t.records}</P></Card>
      <H2>{t.monthly}</H2>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 140 }} accessibilityRole="image" accessibilityLabel={t.monthly}>
          {sum.byMonth.map((m, i) => (
            <View key={m.key} style={{ flex: 1, alignItems: 'center', gap: 4, justifyContent: 'flex-end', height: '100%' }}>
              <View style={{ width: '100%', height: Math.max(3, (120 * m.total) / maxM), borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: i === 11 ? c.ac : c.tx, opacity: m.total ? 1 : 0.15 }} />
              <P small muted>{MONTHS[lang][Number(m.key.slice(5)) - 1]}</P>
            </View>
          ))}
        </View>
      </Card>
      {!sum.count ? <Empty text={t.noSpend} /> : (
        <>
          <H2>{t.byCategory}</H2>
          <Bars color={c.ac} items={sum.byCategory.map((x) => ({ label: CATEGORY_LABEL[x.key][lang], value: x.total, text: fmt.sar(x.total, lang), onPress: () => router.push({ pathname: '/expense-category', params: { cat: x.key, ...(vehicleId ? { vehicleId } : {}) } }) }))} />
          {!vehicleId && s.vehicles.length > 1 && <><H2>{t.byVehicle}</H2><Bars color={c.tx} items={sum.byVehicle.map((x) => { const v = s.vehicles.find((y) => y.id === x.key); return { label: v ? vehicleName(v) : '—', value: x.total, text: fmt.sar(x.total, lang) }; })} /></>}
          {sum.byWorkshop.length > 0 && <><H2>{t.byWorkshop}</H2><Bars color={c.mu} items={sum.byWorkshop.map((x) => ({ label: `${x.key} · ${x.visits} ${t.visits}`, value: x.total, text: fmt.sar(x.total, lang) }))} /></>}
        </>
      )}
    </Screen>
  );
}
