import { useState } from 'react';
import { router } from 'expo-router';
import { CATEGORIES, fmt, reminderStatus } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { reminderView, vehicleName } from '@/lib/view';
import { Button, Chip, Empty, List, ListItem, P, Row, Screen, Stat, Tag } from '@/ui/kit';
import { useVehicleFilter, VehicleFilter } from '@/ui/vehicle-filter';

type Tab = 'upcoming' | 'overdue' | 'history' | 'cats';

export default function Maintenance() {
  const { t, lang } = useI18n();
  const s = useStore();
  const f = useVehicleFilter();
  const year = s.today.slice(0, 4);
  const open = s.reminders.filter((m) => !m.done && f.match(m.vehicleId)).map((m) => { const v = s.vehicles.find((x) => x.id === m.vehicleId); return v ? { m, v, st: reminderStatus(m, v, s.today), view: reminderView(m, v, s.today, t, lang) } : null; }).filter((x): x is NonNullable<typeof x> => !!x);
  const over = open.filter((x) => x.st.status === 'overdue');
  const upcoming = open.filter((x) => x.st.status !== 'overdue').sort((a, b) => (a.st.status === 'soon' ? 0 : 1) - (b.st.status === 'soon' ? 0 : 1));
  const history = s.records.filter((r) => r.type === 'maintenance' && f.match(r.vehicleId));
  const doneYear = history.filter((r) => r.serviceDate.startsWith(year)).length;
  const cats = CATEGORIES.map((k) => ({ k, n: history.filter((r) => r.category === k).length })).filter((x) => x.n);
  const [tabSel, setTab] = useState<Tab | null>(null);
  const tab: Tab = tabSel ?? (over.length ? 'overdue' : 'upcoming');
  const list = tab === 'overdue' ? over : upcoming;

  return (
    <Screen edges={[]}>
      <VehicleFilter value={f.vehicleId} onChange={f.setVehicleId} />
      <Row style={{ flexWrap: 'nowrap' }}>
        <Stat label={t.overdue} value={String(over.length)} tone={over.length ? 'bad' : undefined} onPress={() => setTab('overdue')} />
        <Stat label={t.dueSoon} value={String(open.filter((x) => x.st.status === 'soon').length)} tone="warn" onPress={() => setTab('upcoming')} />
        <Stat label={`${year} · ${t.done}`} value={String(doneYear)} tone="ok" onPress={() => setTab('history')} />
      </Row>
      <Row style={{ flexWrap: 'nowrap' }}>
        <Button kind="secondary" title={t.schedule} onPress={() => router.push({ pathname: '/schedule', params: f.vehicleId ? { vehicleId: f.vehicleId } : {} })} />
        <Button kind="secondary" title={`+ ${t.customRem}`} onPress={() => router.push({ pathname: '/reminder/new', params: f.vehicleId ? { vehicleId: f.vehicleId } : {} })} />
      </Row>
      <Row>{([['upcoming', t.upcoming], ['overdue', t.overdue], ['history', t.history], ['cats', t.byCategory]] as const).map(([k, l]) => <Chip key={k} label={l} on={tab === k} onPress={() => setTab(k)} />)}</Row>
      {(tab === 'upcoming' || tab === 'overdue') && (!list.length ? <Empty text={tab === 'overdue' ? t.noOverdue : t.noReminders} /> : (
        <List>{list.map(({ m, v, view }, i) => (
          <ListItem key={m.id} icon={m.kind === 'warranty' ? 'shield' : m.kind === 'document' ? 'doc' : 'wrench'} title={m.title} sub={`${vehicleName(v)} · ${view.due}${view.detail ? ' · ' + view.detail : ''}`}
            right={<Tag label={view.label} tone={view.tone} />} onPress={() => router.push('/reminders')} last={i === list.length - 1} />
        ))}</List>
      ))}
      {tab === 'history' && (!history.length ? <Empty text={t.noRecords} /> : (
        <List>{history.map((r, i) => { const v = s.vehicles.find((x) => x.id === r.vehicleId); return (
          <ListItem key={r.id} icon="check" title={r.title} sub={[v && vehicleName(v), fmt.date(r.serviceDate, lang), r.odometerKm != null ? fmt.km(r.odometerKm, lang) : null].filter(Boolean).join(' · ')}
            right={r.costSar != null ? <P small bold>{fmt.sar(r.costSar, lang)}</P> : undefined} onPress={() => router.push({ pathname: '/record/[id]', params: { id: r.id } })} last={i === history.length - 1} />); })}</List>
      ))}
      {tab === 'cats' && (!cats.length ? <Empty text={t.noRecords} /> : (
        <List>{cats.map((x, i) => <ListItem key={x.k} icon="wrench" title={CATEGORY_LABEL[x.k][lang]} right={<P muted small>{String(x.n)}</P>} onPress={() => router.push({ pathname: '/expense-category', params: { cat: x.k, ...(f.vehicleId ? { vehicleId: f.vehicleId } : {}) } })} last={i === cats.length - 1} />)}</List>
      ))}
    </Screen>
  );
}
