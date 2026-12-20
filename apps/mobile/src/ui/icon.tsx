import Svg, { Path } from 'react-native-svg';
import { useColors } from '@/lib/theme';

// Same stroke icon set as the prototype design system (24px grid, 1.8 stroke).
export const ICONS = {
  home: 'M3 11l9-7 9 7 M5 10v10h14V10',
  car: 'M5 17h14M6 17v2M18 17v2M3 13l2-5.5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5L21 13v4H3z',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M5 11a7 7 0 0 0 14 0 M12 18v3',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  plus: 'M12 5v14M5 12h14',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8 M10 20a2 2 0 0 0 4 0',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z M9 12l2 2 4-4',
  stop: 'M7 7h10v10H7z',
  check: 'M5 12l5 5L20 7',
  chevron: 'M9 6l6 6-6 6',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
};
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color, flipRtl, rtl }: { name: IconName; size?: number; color?: string; flipRtl?: boolean; rtl?: boolean }) {
  const c = useColors();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? c.tx} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      style={flipRtl && rtl ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path d={ICONS[name]} />
    </Svg>
  );
}
