import { useState } from 'react';
import { router } from 'expo-router';
import { filterWorkshops, fmt, type WorkshopFilter } from '@autolog/core';
import { useActiveVehicle } from '@/lib/attention';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Button, Card, Chip, Empty, P, Row, Screen } from '@/ui/kit';
import { SampleBanner, SchematicMap, specLabel, Stars, WorkshopRow } from '@/ui/explore';

const SPECS = ['engine', 'ac', 'brakes', 'electrical', 'tyres', 'suspension', 'transmission'];

export default function Workshops() {
  const { t, lang } = useI18n();
  const x = useExplore();
  const s = useStore();
  const { vehicle } = useActiveVehicle(s);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [f, setF] = useState<WorkshopFilter>({ sort: 'distance', make: undefined });
  const [sel, setSel] = useState<string | undefined>();
  const list = filterWorkshops(x.workshops, f);
  const selW = list.find((w) => w.id === sel);
  const set = (p: Partial<WorkshopFilter>) => setF((cur) => ({ ...cur, ...p }));
  return (
    <Screen edges={[]}>
      <SampleBanner />
      <Row><Chip label={t.list} on={view === 'list'} onPress={() => setView('list')} /><Chip label={t.map} on={view === 'map'} onPress={() => setView('map')} /></Row>
      <Row>
        {vehicle && <Chip label={`${t.fitsMy} ${vehicle.make}`} on={f.make === vehicle.make} onPress={() => set({ make: f.make ? undefined : vehicle.make })} />}
        <Chip label="★ 4.5+" on={f.minRating === 4.5} onPress={() => set({ minRating: f.minRating ? undefined : 4.5 })} />
        <Chip label={t.verified} on={!!f.verifiedOnly} onPress={() => set({ verifiedOnly: !f.verifiedOnly })} />
        <Chip label={t.budget} on={f.maxCost === 1} onPress={() => set({ maxCost: f.maxCost ? undefined : 1 })} />
      </Row>
      <Row>{SPECS.map((k) => <Chip key={k} label={specLabel(k, t)} on={f.spec === k} onPress={() => set({ spec: f.spec === k ? undefined : k })} />)}</Row>
      <Row>{([['distance', t.nearest], ['rating', t.topRated], ['cost', t.cheapest]] as const).map(([k, l]) => <Chip key={k} label={l} on={f.sort === k} onPress={() => set({ sort: k })} />)}</Row>
      {view === 'map' && <SchematicMap items={list} selected={sel} onSelect={setSel} />}
      {view === 'map' && selW && (
        <Card onPress={() => router.push({ pathname: '/explore/workshop/[id]', params: { id: selW.id } })}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{selW.name[lang]}</P><Stars value={selW.rating} /></Row>
          <P muted small>{selW.area[lang]} · {fmt.num(selW.distKm)} {lang === 'ar' ? 'كم' : 'km'} · {selW.casesCount} {t.casesN}</P>
        </Card>
      )}
      {!list.length ? <Empty text={t.noWorkshops} action={<Button kind="secondary" title={t.reset} onPress={() => setF({ sort: 'distance' })} />} /> : view === 'list' && list.map((w) => <WorkshopRow key={w.id} w={w} />)}
    </Screen>
  );
}
