import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { fmt, priceByWorkshop } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { Chip, Empty, List, ListItem, P, Row, Screen } from '@/ui/kit';
import { SampleBanner } from '@/ui/explore';

export default function Costs() {
  const p = useLocalSearchParams<{ key?: string }>();
  const { t, lang } = useI18n();
  const x = useExplore();
  const [key, setKey] = useState(p.key ?? x.problems[0].key);
  const rows = priceByWorkshop(x.cases.filter((k) => k.problem === key));
  return (
    <Screen edges={[]}>
      <SampleBanner />
      <Row>{x.problems.map((y) => <Chip key={y.key} label={y.title[lang]} on={y.key === key} onPress={() => setKey(y.key)} />)}</Row>
      {!rows.length ? <Empty text={t.noPrices} /> : (
        <List>{rows.map((r, i) => { const w = x.workshops.find((y) => y.id === r.workshopId)!; return (
          <ListItem key={r.workshopId} icon="store" title={w.name[lang]} sub={`${fmt.sar(r.min, lang)} – ${fmt.sar(r.max, lang)} · n=${r.n} · ★ ${w.rating}`}
            right={<P small bold>{fmt.sar(r.median, lang)}</P>} onPress={() => router.push({ pathname: '/explore/workshop/[id]', params: { id: w.id } })} last={i === rows.length - 1} />); })}</List>
      )}
      <P muted small>{t.costsNote}</P>
    </Screen>
  );
}
