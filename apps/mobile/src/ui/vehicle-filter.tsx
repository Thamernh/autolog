import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { vehicleName } from '@/lib/view';
import { Chip, Row } from './kit';

/** "All cars" + one chip per car. Starts from ?vehicleId= when given. Hidden with a single car. */
export function useVehicleFilter() {
  const p = useLocalSearchParams<{ vehicleId?: string }>();
  const [vehicleId, setVehicleId] = useState<string | undefined>(p.vehicleId);
  return { vehicleId, setVehicleId, match: (id: string) => !vehicleId || id === vehicleId };
}

export function VehicleFilter({ value, onChange }: { value?: string; onChange: (id?: string) => void }) {
  const { t } = useI18n();
  const { vehicles } = useStore();
  if (vehicles.length < 2) return null;
  return <Row><Chip label={t.allCars} on={!value} onPress={() => onChange(undefined)} />{vehicles.map((v) => <Chip key={v.id} label={vehicleName(v)} on={value === v.id} onPress={() => onChange(v.id)} />)}</Row>;
}
