import { useColorScheme } from 'react-native';
import { usePrefs } from './prefs';

const light = { bg: '#F4F5F7', sf: '#FFFFFF', sf2: '#EDEFF3', tx: '#0E1116', mu: '#566070', ln: '#E1E4EA', ac: '#2F5BEA', aci: '#FFFFFF', acs: '#E6ECFF', ok: '#0B7F52', oks: '#E2F5EC', wa: '#9A5B00', was: '#FFF1DC', ba: '#C02A2A', bas: '#FDE7E7' };
const dark: typeof light = { bg: '#0A0C10', sf: '#14171D', sf2: '#1C2028', tx: '#F2F4F7', mu: '#9AA3B2', ln: '#272C35', ac: '#7B93FF', aci: '#0A0C10', acs: '#1E2648', ok: '#3DD68C', oks: '#10291D', wa: '#F5B544', was: '#2E2210', ba: '#FF7676', bas: '#331414' };
export type Colors = typeof light;
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };
export function useIsDark() { const sys = useColorScheme(); const { prefs } = usePrefs(); return prefs.theme === 'system' ? sys === 'dark' : prefs.theme === 'dark'; }
export function useColors(): Colors { return useIsDark() ? dark : light; }
