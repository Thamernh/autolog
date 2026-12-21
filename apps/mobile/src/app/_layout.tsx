import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { StoreProvider } from '@/lib/store';
import { useColors } from '@/lib/theme';

function Nav() {
  const c = useColors();
  const { t } = useI18n();
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: c.bg }, headerTintColor: c.tx, headerShadowVisible: false, contentStyle: { backgroundColor: c.bg }, headerBackTitle: '' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="expenses" options={{ title: t.expenses }} />
      <Stack.Screen name="reminders" options={{ title: t.reminders }} />
      <Stack.Screen name="invoices" options={{ title: t.invoices }} />
      <Stack.Screen name="warranties" options={{ title: t.warranties }} />
      <Stack.Screen name="documents" options={{ title: t.documents }} />
      <Stack.Screen name="document/new" options={{ title: t.addDocument, presentation: 'modal' }} />
      <Stack.Screen name="reminder/new" options={{ title: t.addReminder, presentation: 'modal' }} />
      <Stack.Screen name="vehicle/new" options={{ title: t.addVehicle, presentation: 'modal' }} />
      <Stack.Screen name="vehicle/[id]" options={{ title: '' }} />
      <Stack.Screen name="record/new" options={{ title: t.addRecord, presentation: 'modal' }} />
      <Stack.Screen name="record/[id]" options={{ title: '' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <StoreProvider>
          <StatusBar style="auto" />
          <Nav />
        </StoreProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
