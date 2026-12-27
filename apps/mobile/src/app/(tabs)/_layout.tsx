import { Redirect, Tabs } from 'expo-router';
import { View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { Icon } from '@/ui/icon';

export default function TabsLayout() {
  const c = useColors();
  const { t, ready } = useI18n();
  const { mode, onboarded, vehicles, loading } = useStore();
  // Keep <Tabs> mounted while state loads: unmounting it on first load drops the URL's tab
  // (e.g. /explore) and the navigator falls back to Home. Cover it instead, and only
  // redirect once we know the user must sign in or onboard.
  const waiting = !ready || mode === 'unknown' || (mode !== 'signedOut' && (onboarded === null || (loading && !vehicles.length)));
  if (!waiting && mode === 'signedOut') return <Redirect href="/welcome" />;
  if (!waiting && !onboarded && !vehicles.length) return <Redirect href="/onboarding" />;
  return (
    <View style={{ flex: 1 }}>
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.ac, tabBarInactiveTintColor: c.mu, tabBarStyle: { backgroundColor: c.sf, borderTopColor: c.ln, height: 64, paddingTop: 6 }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' } }}>
      <Tabs.Screen name="index" options={{ title: t.home, tabBarIcon: ({ color }) => <Icon name="home" color={color as string} /> }} />
      <Tabs.Screen name="garage" options={{ title: t.garage, tabBarIcon: ({ color }) => <Icon name="car" color={color as string} /> }} />
      <Tabs.Screen name="voice" options={{ title: t.voice, tabBarIcon: ({ focused }) => (
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.ac, alignItems: 'center', justifyContent: 'center', marginTop: -18, opacity: focused ? 1 : 0.92 }}>
          <Icon name="mic" color={c.aci} size={24} />
        </View>) }} />
      <Tabs.Screen name="explore" options={{ title: t.explore, tabBarIcon: ({ color }) => <Icon name="compass" color={color as string} /> }} />
      <Tabs.Screen name="profile" options={{ title: t.profile, tabBarIcon: ({ color }) => <Icon name="user" color={color as string} /> }} />
    </Tabs>
    {waiting && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.bg }} />}
    </View>
  );
}
