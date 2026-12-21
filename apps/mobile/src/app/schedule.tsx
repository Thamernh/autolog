import { router } from 'expo-router';
import { fmt, serviceSchedule } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useActiveVehicle } from '@/lib/attention';
import { vehicleName } from '@/lib/view';
import { Button, Card, Chip, Empty, H2, P, Row, Screen, Tag } from '@/ui/kit';
import { useVehicleFilter } from '@/ui/vehicle-filter';

/** Recommended KSA service plan per car: when each item was last done and when it is next due. */
export default function Schedule() {
  const { t, lang } = useI18n();
  const s = useStore();
  const { vehicle: active } = useActiveVehicle(s);
  const f = useVehicleFilter();
  const v = s.vehicles.find((x) => x.id === f.vehicleId) ?? active;
  if (!v) return <Screen edges={[]}><Empty text={t.noVehicles} /></Screen>;
  const items = serviceSchedule(v, s.records, s.today);
  const rank = { overdue: 0, soon: 1, never: 2, ok: 3 } as const;
  const tone = { overdue: 'bad', soon: 'warn', ok: 'ok', never: 'neutral' } as const;
  const label = { overdue: t.overdue, soon: t.dueSoon, ok: t.onTrack, never: t.noHistory };
  return (
    <Screen edges={[]}>
      {s.vehicles.length > 1 && <Row>{s.vehicles.map((x) => <Chip key={x.id} label={vehicleName(x)} on={x.id === v.id} onPress={() => f.setVehicleId(x.id)} />)}</Row>}
      <P muted small>{t.scheduleNote}</P>
      {[...items].sort((a, b) => rank[a.status] - rank[b.status]).map((it) => {
        const every = [it.rule.everyKm ? fmt.km(it.rule.everyKm, lang) : null, it.rule.everyMonths ? `${it.rule.everyMonths} ${t.months}` : null].filter(Boolean).join(` ${t.or} `);
        const due = [it.dueKm != null ? fmt.km(it.dueKm, lang) : null, it.dueDate ? fmt.date(it.dueDate, lang) : null].filter(Boolean).join(` ${t.or} `);
        return (
          <Card key={it.rule.key}>
            <Row style={{ justifyContent: 'space-between' }}><P bold>{CATEGORY_LABEL[it.rule.category][lang]}</P><Tag label={label[it.status]} tone={tone[it.status]} /></Row>
            <P muted small>{t.every} {every}</P>
            {it.last ? <P small>{t.lastDone}: {fmt.date(it.last.serviceDate, lang)}{it.last.odometerKm != null ? ` · ${fmt.km(it.last.odometerKm, lang)}` : ''}</P> : null}
            {due ? <P small bold>{t.nextDue}: {due}</P> : null}
            <Row>
              {it.status === 'never'
                ? <Button kind="secondary" title={`+ ${t.addRecord}`} onPress={() => router.push({ pathname: '/record/new', params: { vehicleId: v.id, category: it.rule.category } })} />
                : <Button kind="secondary" title={`+ ${t.addReminder}`} onPress={() => router.push({ pathname: '/reminder/new', params: { vehicleId: v.id, title: CATEGORY_LABEL[it.rule.category][lang], km: it.dueKm != null ? String(it.dueKm) : '', date: it.dueDate ?? '' } })} />}
            </Row>
          </Card>
        );
      })}
      <H2>{t.ksaWhy}</H2>
      <P muted small>{t.ksaWhyBody}</P>
    </Screen>
  );
}
