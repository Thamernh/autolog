import { useState } from 'react';
import { CATEGORIES, type Category } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Chip, Empty, Field, H2, Row, Screen } from '@/ui/kit';
import { RecordRow } from '@/ui/record-row';
import { useVehicleFilter, VehicleFilter } from '@/ui/vehicle-filter';

const norm = (x: string) => x.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/** Full service history: filter by car, kind and category, search, grouped by year. */
export default function Timeline() {
  const { t, lang } = useI18n();
  const s = useStore();
  const f = useVehicleFilter();
  const [cat, setCat] = useState<Category | undefined>();
  const [type, setType] = useState<'all' | 'maintenance' | 'repair'>('all');
  const [q, setQ] = useState('');
  const used = CATEGORIES.filter((k) => s.records.some((r) => r.category === k));
  const nq = norm(q.trim());
  const recs = s.records.filter((r) => f.match(r.vehicleId) && (!cat || r.category === cat) && (type === 'all' || r.type === type)
    && (!nq || norm([r.title, r.workshopName, r.parts, r.notes, CATEGORY_LABEL[r.category][lang]].filter(Boolean).join(' ')).includes(nq)));
  const years = [...new Set(recs.map((r) => r.serviceDate.slice(0, 4)))];
  return (
    <Screen edges={[]}>
      <Field label={t.search} value={q} onChangeText={setQ} placeholder={t.searchHint} />
      <VehicleFilter value={f.vehicleId} onChange={f.setVehicleId} />
      <Row>{([['all', t.all], ['maintenance', t.maintenance], ['repair', t.repair]] as const).map(([k, l]) => <Chip key={k} label={l} on={type === k} onPress={() => setType(k)} />)}</Row>
      {used.length > 1 && <Row><Chip label={t.all} on={!cat} onPress={() => setCat(undefined)} />{used.map((k) => <Chip key={k} label={CATEGORY_LABEL[k][lang]} on={cat === k} onPress={() => setCat(k)} />)}</Row>}
      {!recs.length && <Empty text={s.records.length ? t.noMatch : t.noRecords} />}
      {years.map((y) => (
        <Row key={y} style={{ flexDirection: 'column', alignItems: 'stretch' }} gap={10}>
          <H2>{y}</H2>
          {recs.filter((r) => r.serviceDate.startsWith(y)).map((r) => <RecordRow key={r.id} r={r} showVehicle={!f.vehicleId} />)}
        </Row>
      ))}
    </Screen>
  );
}
