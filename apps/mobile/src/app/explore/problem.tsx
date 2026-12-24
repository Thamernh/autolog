import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { caseStats, fmt, rankCases } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { useColors } from '@/lib/theme';
import { cap } from '@/lib/view';
import { Button, Card, Chip, Empty, P, Row, Screen, Section, Stat } from '@/ui/kit';
import { CaseRow, SampleBanner } from '@/ui/explore';

/** What fixed this problem for other drivers: success rate, price, causes and every case. */
export default function ProblemScreen() {
  const c = useColors();
  const p = useLocalSearchParams<{ key: string; q?: string }>();
  const { t, lang } = useI18n();
  const x = useExplore();
  const prob = x.problems.find((y) => y.key === p.key) ?? x.problems[0];
  const cases = rankCases(x.cases.filter((k) => k.problem === prob.key));
  const st = caseStats(cases);
  return (
    <Screen edges={[]}>
      <Row>{x.problems.map((y) => <Chip key={y.key} label={y.title[lang]} on={y.key === prob.key} onPress={() => router.setParams({ key: y.key, q: '' })} />)}</Row>
      {p.q ? <P muted small>“{p.q}”</P> : null}
      <SampleBanner />
      <Text style={{ color: c.tx, fontSize: 22, fontWeight: '700' }}>{prob.title[lang]}</Text>
      {prob.car && <P muted small>{prob.car}</P>}
      <Row style={{ flexWrap: 'nowrap' }}>
        <Stat label={cap(t.casesN)} value={String(st.count)} />
        <Stat label={t.resolved} value={`${st.resolvedPct}%`} tone="ok" />
        <Stat label={cap(t.median)} value={fmt.sar(st.medianSar, lang)} />
      </Row>
      <Section title={t.causes} />
      <Card style={{ gap: 10 }}>
        {prob.causes.map((k) => (
          <View key={k.label.en} style={{ gap: 4 }}>
            <Row style={{ justifyContent: 'space-between' }}><P small>{k.label[lang]}</P><P small bold>{k.pct}%</P></Row>
            <View style={{ height: 8, borderRadius: 8, backgroundColor: c.sf2 }}><View style={{ width: `${k.pct}%`, height: 8, borderRadius: 8, backgroundColor: c.ac }} /></View>
          </View>
        ))}
      </Card>
      {st.count > 0 && (
        <Card>
          <P bold>{t.priceRange}</P>
          <P small>{fmt.sar(st.minSar, lang)} – {fmt.sar(st.maxSar, lang)} · {t.median} {fmt.sar(st.medianSar, lang)}</P>
          {st.failedSpendSar > 0 && <P muted small>{t.failedSpend}: {fmt.sar(st.failedSpendSar, lang)}</P>}
          <Button kind="secondary" title={t.costCompare} onPress={() => router.push({ pathname: '/explore/costs', params: { key: prob.key } })} />
        </Card>
      )}
      <Section title={`${cap(t.casesN)} (${cases.length})`} />
      {!cases.length ? <Empty text={t.noCases} /> : cases.map((k) => <CaseRow key={k.id} k={k} />)}
      <Button kind="secondary" title={t.findWorkshop} onPress={() => router.push('/explore/workshops')} />
    </Screen>
  );
}
