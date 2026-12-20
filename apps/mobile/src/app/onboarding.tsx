import { useState } from 'react';
import { router } from 'expo-router';
import { Platform, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { requestNotifications } from '@/lib/notify';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { Button, Card, Chip, Field, H1, P, Row, Screen } from '@/ui/kit';
import { Icon } from '@/ui/icon';

const MAKES = ['Toyota', 'Hyundai', 'Nissan', 'Ford', 'Chevrolet', 'GMC', 'Lexus', 'Kia', 'Honda', 'Mitsubishi'];
const digits = (x: string) => x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d]/g, '');

export default function Onboarding() {
  const c = useColors();
  const { t } = useI18n();
  const s = useStore();
  const [step, setStep] = useState(0);
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [odo, setOdo] = useState('');
  const [busy, setBusy] = useState(false);
  const y = Number(digits(year));
  const steps = Platform.OS === 'web' ? 3 : 4;

  const finish = async () => { await s.finishOnboarding(); router.replace('/'); };
  const saveVehicle = async () => {
    setBusy(true);
    try { await s.addVehicle({ make: make.trim(), model: model.trim(), year: y, odometerKm: Number(digits(odo)) || 0, nickname: null, plate: null }); setStep(2); }
    finally { setBusy(false); }
  };

  return (
    <Screen>
      <Row gap={6} style={{ marginTop: 8 }}>{Array.from({ length: steps }, (_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 4, backgroundColor: i <= step ? c.ac : c.ln }} />)}</Row>
      {step === 0 && (
        <>
          <H1>{t.obVehicleTitle}</H1>
          <Row>{MAKES.map((m) => <Chip key={m} label={m} on={make === m} onPress={() => setMake(m)} />)}</Row>
          <Field label={t.make} value={make} onChangeText={setMake} />
          <Field label={t.model} value={model} onChangeText={setModel} placeholder="Camry" />
          <Field label={t.year} value={year} onChangeText={setYear} keyboardType="number-pad" maxLength={4} placeholder="2021" />
          <Button title={t.next} onPress={() => setStep(1)} disabled={!make.trim() || !model.trim() || y < 1960 || y > new Date().getFullYear() + 1} />
          <Button kind="ghost" title={t.skip} onPress={finish} />
        </>
      )}
      {step === 1 && (
        <>
          <H1>{t.obMileageTitle}</H1>
          <P muted>{t.obMileageHint}</P>
          <Field label={t.odometer} value={odo} onChangeText={setOdo} keyboardType="number-pad" placeholder="98750" autoFocus />
          <Button title={t.next} onPress={saveVehicle} loading={busy} />
        </>
      )}
      {step === 2 && (
        <>
          <View style={{ alignItems: 'center', paddingVertical: 20 }}>
            <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: c.ac, alignItems: 'center', justifyContent: 'center' }}><Icon name="mic" color={c.aci} size={46} /></View>
          </View>
          <H1>{t.obVoiceTitle}</H1>
          <P muted>{t.obVoiceBody}</P>
          <Card style={{ backgroundColor: c.sf2 }}><P small>{t.voiceHint}</P></Card>
          <Button title={steps === 4 ? t.next : t.finish} onPress={() => (steps === 4 ? setStep(3) : finish())} />
        </>
      )}
      {step === 3 && (
        <>
          <H1>{t.obNotifTitle}</H1>
          <P muted>{t.obNotifBody}</P>
          <Button title={t.allow} onPress={async () => { await requestNotifications(); finish(); }} />
          <Button kind="ghost" title={t.notNow} onPress={finish} />
        </>
      )}
    </Screen>
  );
}
