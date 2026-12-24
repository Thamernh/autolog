import { useState } from 'react';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { Chip, Empty, P, Row, Screen } from '@/ui/kit';
import { CaseRow, SampleBanner } from '@/ui/explore';

export default function Community() {
  const { t, lang } = useI18n();
  const x = useExplore();
  const [prob, setProb] = useState<string | undefined>();
  const [sort, setSort] = useState<'new' | 'helpful'>('new');
  const list = x.cases.filter((k) => !prob || k.problem === prob).sort((a, b) => (sort === 'helpful' ? b.helpful - a.helpful : a.date < b.date ? 1 : -1));
  return (
    <Screen edges={[]}>
      <SampleBanner />
      <Row><Chip label={t.all} on={!prob} onPress={() => setProb(undefined)} />{x.problems.map((p) => <Chip key={p.key} label={p.title[lang]} on={prob === p.key} onPress={() => setProb(p.key)} />)}</Row>
      <Row><Chip label={t.newest} on={sort === 'new'} onPress={() => setSort('new')} /><Chip label={t.mostHelpful} on={sort === 'helpful'} onPress={() => setSort('helpful')} /></Row>
      {!list.length ? <Empty text={t.noCases} /> : list.map((k) => <CaseRow key={k.id} k={k} />)}
      <P muted small>{t.shareHint}</P>
    </Screen>
  );
}
