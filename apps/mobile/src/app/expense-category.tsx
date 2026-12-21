import { Stack, useLocalSearchParams } from 'expo-router';
import { fmt, type Category } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Card, Empty, H1, P, Screen } from '@/ui/kit';
import { RecordRow } from '@/ui/record-row';
import { useVehicleFilter, VehicleFilter } from '@/ui/vehicle-filter';

export default function ExpenseCategory() {
  const { cat } = useLocalSearchParams<{ cat: Category }>();
  const { t, lang } = useI18n();
  const s = useStore();
  const f = useVehicleFilter();
  const recs = s.records.filter((r) => r.category === cat && f.match(r.vehicleId));
  const total = recs.reduce((a, r) => a + (r.costSar ?? 0), 0);
  const label = CATEGORY_LABEL[cat]?.[lang] ?? cat;
  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: label }} />
      <VehicleFilter value={f.vehicleId} onChange={f.setVehicleId} />
      <Card><P muted small>{t.total} · {t.allTime}</P><H1>{fmt.sar(total, lang)}</H1><P muted small>{recs.length} {t.records}{recs.length ? ` · ${t.avg} ${fmt.sar(Math.round(total / recs.length), lang)}` : ''}</P></Card>
      {!recs.length ? <Empty text={t.noRecords} /> : recs.map((r) => <RecordRow key={r.id} r={r} showVehicle={!f.vehicleId} />)}
    </Screen>
  );
}
