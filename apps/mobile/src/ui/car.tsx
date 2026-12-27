import Svg, { Circle, Path } from 'react-native-svg';
import type { Vehicle } from '@autolog/core';
import { useColors } from '@/lib/theme';

/** Side silhouette by body style, same shapes as the prototype: pickup, large SUV, or sedan. */
export function bodyPath(v: Pick<Vehicle, 'make' | 'model'>) {
  const m = `${v.make} ${v.model}`;
  if (/raptor|f-?150|hilux|tundra|ram|silverado|sierra|navara|d-?max|pickup|ranger/i.test(m)) return 'M3 27V20h10l5-8h15l3 8h21v7z';
  if (/land ?cruiser|gxr|vxr|prado|patrol|tahoe|yukon|suburban|lx|gx|expedition|escalade|fortuner|pajero|x5|x7|q7|q8|suv|rav4|cx-|tucson|santa|sportage|sorento|highlander|explorer|4runner/i.test(m)) return 'M3 27v-7l6-1 6-7h26l7 8 9 1v6z';
  return 'M3 27v-5l9-2 7-7h18l8 7 11 2v5z';
}

export function CarSilhouette({ vehicle, width = 92 }: { vehicle: Pick<Vehicle, 'make' | 'model'>; width?: number }) {
  const c = useColors();
  return (
    <Svg width={width} height={(width * 36) / 62} viewBox="0 0 62 36" accessibilityElementsHidden importantForAccessibility="no">
      <Path d={bodyPath(vehicle)} fill={c.tx} />
      <Circle cx={15} cy={27} r={5} fill={c.sf} stroke={c.tx} strokeWidth={2.5} />
      <Circle cx={47} cy={27} r={5} fill={c.sf} stroke={c.tx} strokeWidth={2.5} />
    </Svg>
  );
}
