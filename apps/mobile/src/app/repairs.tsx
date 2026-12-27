import { router } from 'expo-router';
import { fmt, recurringProblems } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { fill, vehicleName } from '@/lib/view';
import { Button, Card, Empty, List, ListItem, P, Screen, Section, Tag } from '@/ui/kit';
import { useVehicleFilter, VehicleFilter } from '@/ui/vehicle-filter';

export default function Repairs() {
  const { t, lang } = useI18n();
  const s = useStore();
  const f = useVehicleFilter();
  const repairs = s.records.filter((r) => r.type === 'repair' && f.match(r.vehicleId));
  const recurring = recurringProblems(repairs, s.today);
  const total = repairs.reduce((a, r) => a + (r.costSar ?? 0), 0);
  return (
    <Screen edges={[]}>
      <VehicleFilter value={f.vehicleId} onChange={f.setVehicleId} />
      <Button title={`+ ${t.addRecord} · ${t.repair}`} onPress={() => router.push({ pathname: '/record/new', params: { type: 'repair', ...(f.vehicleId ? { vehicleId: f.vehicleId } : {}) } })} />
      {recurring.length > 0 && (
        <>
          <Section title={t.recurring} />
          {recurring.map((x) => { const v = s.vehicles.find((y) => y.id === x.vehicleId); return (
            <Card key={x.vehicleId + x.category} style={{ borderColor: '#E0A100' }}>
              <P bold>{CATEGORY_LABEL[x.category][lang]} · {v ? vehicleName(v) : ''}</P>
              <P muted small>{fill(t.recurringBody, { n: x.count })}</P>
            </Card>
          ); })}
        </>
      )}
      {!repairs.length ? <Empty text={t.noRepairs} /> : (
        <>
          <Section title={`${t.repairs} · ${fmt.sar(total, lang)}`} />
          <List>{repairs.map((r, i) => { const v = s.vehicles.find((x) => x.id === r.vehicleId); return (
            <ListItem key={r.id} icon="alert" title={r.title} sub={[v && vehicleName(v), fmt.date(r.serviceDate, lang), r.workshopName].filter(Boolean).join(' · ')}
              right={r.costSar != null ? <P small bold>{fmt.sar(r.costSar, lang)}</P> : <Tag label={CATEGORY_LABEL[r.category][lang]} />} onPress={() => router.push({ pathname: '/record/[id]', params: { id: r.id } })} last={i === repairs.length - 1} />); })}</List>
        </>
      )}
    </Screen>
  );
}
