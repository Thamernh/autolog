import { useState } from 'react';
import { router } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { KSA_CITIES, usePrefs } from '@/lib/prefs';
import { useStore } from '@/lib/store';
import { Button, Chip, Field, P, Row, Screen } from '@/ui/kit';

export default function EditProfile() {
  const { t, lang } = useI18n();
  const { prefs, setPrefs } = usePrefs();
  const s = useStore();
  const [name, setName] = useState(prefs.name);
  const [mobile, setMobile] = useState(prefs.mobile);
  const [city, setCity] = useState(prefs.city);
  const mobileOk = !mobile.trim() || /^(\+?966|0)?5\d{8}$/.test(mobile.replace(/[\s-]/g, ''));
  return (
    <Screen edges={['bottom']}>
      <Field label={t.fullName} value={name} onChangeText={setName} autoComplete="name" />
      {s.session?.user.email && <Field label={t.email} value={s.session.user.email} editable={false} />}
      <Field label={t.mobile} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" placeholder="05X XXX XXXX" error={mobileOk ? null : t.mobileBad} />
      <P bold>{t.city}</P>
      <Row>{KSA_CITIES.map((c) => <Chip key={c.en} label={c[lang]} on={city === c.en} onPress={() => setCity(c.en)} />)}</Row>
      <Button title={t.save} disabled={!mobileOk} onPress={() => { setPrefs({ name: name.trim(), mobile: mobile.trim(), city }); router.back(); }} />
    </Screen>
  );
}
