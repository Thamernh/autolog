import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { fmt, type Outcome } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Button, Card, Chip, Empty, P, Row, Screen, Toggle, List } from '@/ui/kit';

/** Share one of your repair records as an anonymous community case. Plate and name are never shared. */
export default function Publish() {
  const { recordId } = useLocalSearchParams<{ recordId: string }>();
  const { t, lang } = useI18n();
  const s = useStore();
  const x = useExplore();
  const r = s.records.find((y) => y.id === recordId);
  const v = r && s.vehicles.find((y) => y.id === r.vehicleId);
  const [outcome, setOutcome] = useState<Outcome>('ok');
  const [problem, setProblem] = useState(x.problems.find((p) => p.key === r?.category)?.key ?? 'other');
  const [showWs, setShowWs] = useState(true);
  const [showCost, setShowCost] = useState(true);
  if (!r || !v) return <Screen edges={[]}><Empty text={t.noRecords} /></Screen>;
  const ws = r.workshopName ? x.workshops.find((w) => w.name.en.toLowerCase() === r.workshopName!.toLowerCase() || w.name.ar === r.workshopName) : undefined;
  const publish = () => {
    const k = x.publishCase({
      problem, title: { en: r.title, ar: r.title }, car: `${v.year} ${v.make} ${v.model}`, km: r.odometerKm ?? v.odometerKm,
      workshopId: showWs && ws ? ws.id : null, costSar: showCost ? r.costSar ?? 0 : 0, outcome,
      recurrence: { en: '—', ar: '—' }, evidence: r.hasInvoice ? 3 : 1, evidenceText: r.hasInvoice ? { en: 'Invoice attached', ar: 'فاتورة مرفقة' } : { en: 'Owner report', ar: 'بلاغ المالك' }, downtimeDays: 0,
    });
    router.replace({ pathname: '/explore/case/[id]', params: { id: k.id } });
  };
  return (
    <Screen edges={['bottom']}>
      <Card><P bold>{r.title}</P><P muted small>{v.year} {v.make} {v.model} · {r.odometerKm != null ? fmt.km(r.odometerKm, lang) : ''}</P></Card>
      <P bold>{t.outcome}</P>
      <Row>{([['ok', t.resolved], ['partial', t.partly], ['bad', t.notResolved]] as const).map(([k, l]) => <Chip key={k} label={l} on={outcome === k} onPress={() => setOutcome(k)} />)}</Row>
      <P bold>{t.problemType}</P>
      <Row>{x.problems.map((p) => <Chip key={p.key} label={p.title[lang]} on={problem === p.key} onPress={() => setProblem(p.key)} />)}<Chip label={t.otherProblem} on={problem === 'other'} onPress={() => setProblem('other')} /></Row>
      <List>
        <Toggle label={t.showWs} sub={r.workshopName ?? '—'} value={showWs} onChange={setShowWs} />
        <Toggle label={t.showCost} sub={r.costSar != null ? fmt.sar(r.costSar, lang) : '—'} value={showCost} onChange={setShowCost} last />
      </List>
      <P muted small>{t.anonNote}</P>
      <P muted small>{x.sample ? t.publishLocalNote : ''}</P>
      <Button title={t.publishBtn} onPress={publish} />
    </Screen>
  );
}
