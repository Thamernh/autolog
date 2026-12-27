import { router } from 'expo-router';
import { View } from 'react-native';
import { fmt, type ServiceRecord } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName } from '@/lib/view';
import { Card, P, Row, Tag } from './kit';

export function RecordRow({ r, showVehicle = true }: { r: ServiceRecord; showVehicle?: boolean }) {
  const { t, lang } = useI18n();
  const { vehicles } = useStore();
  const v = vehicles.find((x) => x.id === r.vehicleId);
  return (
    <Card onPress={() => router.push({ pathname: '/record/[id]', params: { id: r.id } })}>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <P bold>{r.title}</P>
          <P muted small>{[fmt.date(r.serviceDate, lang), r.odometerKm != null ? fmt.km(r.odometerKm, lang) : null, showVehicle && v ? vehicleName(v) : null].filter(Boolean).join(' · ')}</P>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          {r.costSar != null && <P bold>{fmt.sar(r.costSar, lang)}</P>}
          <Row gap={4}>
            <Tag label={CATEGORY_LABEL[r.category][lang]} />
            {r.type === 'repair' && <Tag label={t.repair} tone="warn" />}
            {r.source === 'voice' && <Tag label={t.voiceSrc} tone="accent" />}
          </Row>
        </View>
      </Row>
    </Card>
  );
}
