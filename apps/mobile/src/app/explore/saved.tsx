import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { cap } from '@/lib/view';
import { Empty, Screen, Section } from '@/ui/kit';
import { CaseRow, WorkshopRow } from '@/ui/explore';

export default function Saved() {
  const { t } = useI18n();
  const x = useExplore();
  const ws = x.workshops.filter((w) => x.mine.savedWs.includes(w.id));
  const cs = x.cases.filter((k) => x.mine.savedCases.includes(k.id));
  return (
    <Screen edges={[]}>
      {!ws.length && !cs.length && <Empty text={t.noSaved} />}
      {ws.length > 0 && <Section title={t.workshops} />}
      {ws.map((w) => <WorkshopRow key={w.id} w={w} />)}
      {cs.length > 0 && <Section title={cap(t.casesN)} />}
      {cs.map((k) => <CaseRow key={k.id} k={k} />)}
    </Screen>
  );
}
