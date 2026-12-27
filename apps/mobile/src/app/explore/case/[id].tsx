import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { fmt, rankCases } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { useColors } from '@/lib/theme';
import { Button, Card, Empty, KV, P, Row, Screen, Section, Tag } from '@/ui/kit';
import { CaseRow, outcomeTag, SampleBanner, Stars } from '@/ui/explore';

export default function CaseDetail() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const x = useExplore();
  const k = x.cases.find((y) => y.id === id);
  if (!k) return <Screen edges={[]}><Empty text={t.noCases} /></Screen>;
  const w = k.workshopId ? x.workshops.find((y) => y.id === k.workshopId) : null;
  const o = outcomeTag(k.outcome, t);
  const saved = x.mine.savedCases.includes(k.id);
  const voted = x.mine.helpful.includes(k.id);
  const similar = rankCases(x.cases.filter((y) => y.problem === k.problem && y.id !== k.id)).slice(0, 3);
  const prob = x.problems.find((p) => p.key === k.problem);
  return (
    <Screen edges={[]}>
      {k.author !== 'you' && <SampleBanner />}
      <Row><Tag label={o.label} tone={o.tone} />{prob && <Tag label={prob.title[lang]} />}</Row>
      <Text style={{ color: c.tx, fontSize: 22, fontWeight: '700' }}>{k.title[lang]}</Text>
      <P muted small>{k.car} · {fmt.km(k.km, lang)} · {fmt.date(k.date, lang)} · {k.author === 'you' ? t.yours : `#${k.author}`}</P>
      <Card style={{ gap: 0 }}>
        <KV k={t.cost} v={fmt.sar(k.costSar, lang)} />
        <KV k={t.outcome} v={o.label} />
        <KV k={t.recurrence} v={k.recurrence[lang]} />
        <KV k={t.evidence} v={k.evidenceText[lang]} />
        <KV k={t.downtime} v={k.downtimeDays ? `${k.downtimeDays} ${t.daysAgoUnit}` : t.sameDay} />
      </Card>
      {w ? (
        <Card onPress={() => router.push({ pathname: '/explore/workshop/[id]', params: { id: w.id } })}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{w.name[lang]}</P><Stars value={w.rating} /></Row>
          <P muted small>{w.area[lang]}</P>
        </Card>
      ) : <Card><P muted small>{t.dealer}</P></Card>}
      <Row>
        <Button kind={voted ? 'primary' : 'secondary'} title={`${t.helpful} · ${k.helpful}`} onPress={() => x.toggleHelpful(k.id)} />
        <Button kind="secondary" title={saved ? t.savedOn : t.save} onPress={() => x.toggleSaveCase(k.id)} />
      </Row>
      {similar.length > 0 && <Section title={t.similarCases} />}
      {similar.map((y) => <CaseRow key={y.id} k={y} />)}
    </Screen>
  );
}
