import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { StoreProvider } from '@/lib/store';
import { useColors, useIsDark } from '@/lib/theme';
import { PrefsProvider } from '@/lib/prefs';
import { ExploreProvider } from '@/lib/explore';
import { ProfileSync } from '@/lib/profile-sync';

function Nav() {
  const c = useColors();
  const dark = useIsDark();
  const { t } = useI18n();
  return (
    <>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerStyle: { backgroundColor: c.bg }, headerTintColor: c.tx, headerShadowVisible: false, contentStyle: { backgroundColor: c.bg }, headerBackTitle: '' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="auth/sign-in" options={{ title: t.signIn }} />
      <Stack.Screen name="auth/register" options={{ title: t.createAcc }} />
      <Stack.Screen name="auth/forgot" options={{ title: t.resetPassword }} />
      <Stack.Screen name="expenses" options={{ title: t.expenses }} />
      <Stack.Screen name="reminders" options={{ title: t.reminders }} />
      <Stack.Screen name="invoices" options={{ title: t.invoices }} />
      <Stack.Screen name="warranties" options={{ title: t.warranties }} />
      <Stack.Screen name="documents" options={{ title: t.documents }} />
      <Stack.Screen name="maintenance" options={{ title: t.maint }} />
      <Stack.Screen name="schedule" options={{ title: t.schedule }} />
      <Stack.Screen name="repairs" options={{ title: t.repairs }} />
      <Stack.Screen name="timeline" options={{ title: t.timeline }} />
      <Stack.Screen name="notifications" options={{ title: t.notifs }} />
      <Stack.Screen name="settings" options={{ title: t.settings }} />
      <Stack.Screen name="edit-profile" options={{ title: t.editProfile, presentation: 'modal' }} />
      <Stack.Screen name="support" options={{ title: t.support }} />
      <Stack.Screen name="warranty/[id]" options={{ title: t.warranties }} />
      <Stack.Screen name="expense-category" options={{ title: t.expenses }} />
      <Stack.Screen name="explore/problem" options={{ title: t.carFixes }} />
      <Stack.Screen name="explore/case/[id]" options={{ title: t.repairCase }} />
      <Stack.Screen name="explore/community" options={{ title: t.community }} />
      <Stack.Screen name="explore/workshops" options={{ title: t.workshops }} />
      <Stack.Screen name="explore/workshop/[id]" options={{ title: '' }} />
      <Stack.Screen name="explore/review" options={{ title: t.writeReview, presentation: 'modal' }} />
      <Stack.Screen name="explore/book" options={{ title: t.requestBooking, presentation: 'modal' }} />
      <Stack.Screen name="explore/costs" options={{ title: t.costCompare }} />
      <Stack.Screen name="explore/saved" options={{ title: t.saved }} />
      <Stack.Screen name="explore/publish" options={{ title: t.shareCase, presentation: 'modal' }} />
      <Stack.Screen name="document/new" options={{ title: t.addDocument, presentation: 'modal' }} />
      <Stack.Screen name="reminder/new" options={{ title: t.addReminder, presentation: 'modal' }} />
      <Stack.Screen name="vehicle/new" options={{ title: t.addVehicle, presentation: 'modal' }} />
      <Stack.Screen name="vehicle/[id]" options={{ title: '' }} />
      <Stack.Screen name="record/new" options={{ title: t.addRecord, presentation: 'modal' }} />
      <Stack.Screen name="record/[id]" options={{ title: '' }} />
    </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PrefsProvider>
      <I18nProvider>
        <StoreProvider>
        <ExploreProvider>
          <ProfileSync />
          <Nav />
        </ExploreProvider>
        </StoreProvider>
      </I18nProvider>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}
