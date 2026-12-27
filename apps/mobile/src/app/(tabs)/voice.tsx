import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { CATEGORIES, daysBetween, findLastRecord, fmt, matchProblems, missingFields, type Problem, type Category, type Extraction, type ServiceRecord, type Vehicle } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { understand } from '@/lib/voice-api';
import { browserSpeechAvailable, listen, type Listening } from '@/lib/speech-web';
import { useExplore } from '@/lib/explore';
import { vehicleName } from '@/lib/view';
import { Button, Card, Chip, Empty, Field, H1, P, Row, Screen, Tag } from '@/ui/kit';
import { Icon } from '@/ui/icon';

type Phase = 'idle' | 'recording' | 'processing' | 'confirm' | 'saved';
const digits = (x: string) => Number(x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d.]/g, '')) || undefined;

function matchVehicle(hint: string | undefined, vs: Vehicle[]): Vehicle | undefined {
  if (!hint) return vs[0];
  const h = hint.toLowerCase();
  const alias: Record<string, string> = { 'رابتر': 'raptor', 'لاندكروزر': 'land cruiser', 'لاند': 'land', 'كامري': 'camry', 'باترول': 'patrol', 'تاهو': 'tahoe', 'اكسنت': 'accent', 'هايلكس': 'hilux' };
  const key = alias[h] ?? h;
  return vs.find((v) => `${v.make} ${v.model} ${v.nickname ?? ''}`.toLowerCase().includes(key)) ?? vs[0];
}

export default function Voice() {
  const c = useColors();
  const { t, lang } = useI18n();
  const s = useStore();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [phase, setPhase] = useState<Phase>('idle');
  const [text, setText] = useState('');
  const [transcript, setTranscript] = useState('');
  const [ex, setEx] = useState<Extraction | null>(null);
  const [vehicleId, setVehicleId] = useState<string | undefined>();
  const [msg, setMsg] = useState<string | null>(null);
  const [found, setFound] = useState<ServiceRecord | null>(null);
  const x = useExplore();
  // Cloud: record audio, our server transcribes. Otherwise: the browser's speech service, when it has one.
  const engine: 'server' | 'browser' | 'none' = s.mode === 'cloud' ? 'server' : browserSpeechAvailable() ? 'browser' : 'none';
  const canRecord = engine !== 'none';
  const [pickedLang, setSpeechLang] = useState<'ar' | 'en' | null>(null);
  const speechLang = pickedLang ?? lang; // follows the app language until the user picks one
  const [live, setLive] = useState('');
  const [problem, setProblem] = useState<Problem | null>(null);
  const listening = useRef<Listening | null>(null);
  useEffect(() => () => listening.current?.cancel(), []);

  useEffect(() => { if (!vehicleId && s.vehicles[0]) setVehicleId(s.vehicles[0].id); }, [s.vehicles, vehicleId]);

  const handle = async (input: { audioUri?: string; text?: string }) => {
    setPhase('processing'); setMsg(null); setFound(null); setProblem(null);
    try {
      const res = await understand(input, { lang, today: s.today, vehicles: s.vehicles.map((v) => ({ id: v.id, label: `${v.year} ${v.make} ${v.model}` })) });
      setTranscript(res.transcript);
      if (res.extraction.intent === 'find') {
        const r = findLastRecord(res.extraction, s.records, s.vehicles);
        setFound(r); setMsg(r ? null : t.notFound); setPhase('idle'); return;
      }
      if (res.extraction.intent === 'problem') {
        const hit = matchProblems(res.transcript, x.problems)[0] ?? null;
        setProblem(hit); setMsg(hit ? null : t.problemNoMatch); setPhase('idle'); return;
      }
      if (res.extraction.intent !== 'record') { setMsg(t.notRecord); setPhase('idle'); return; }
      setEx(res.extraction);
      setVehicleId(matchVehicle(res.extraction.vehicleHint, s.vehicles)?.id);
      setPhase('confirm');
    } catch {
      setMsg(t.voiceOffline); setPhase('idle');
    }
  };

  const toggleMic = async () => {
    if (!canRecord) { setMsg(t.voiceUnsupported); return; }
    if (engine === 'browser') {
      if (phase === 'recording') { listening.current?.stop(); return; }
      setMsg(null); setLive(''); setFound(null); setProblem(null);
      listening.current = listen(speechLang, {
        onText: setLive,
        onDone: (txt) => { listening.current = null; setText(txt); handle({ text: txt }); },
        onError: (r) => { listening.current = null; setPhase('idle'); setMsg(r === 'denied' ? t.micDenied : r === 'no-speech' ? t.noSpeech : t.speechFailed); },
      });
      if (listening.current) setPhase('recording');
      return;
    }
    if (phase === 'recording') {
      await recorder.stop();
      if (recorder.uri) handle({ audioUri: recorder.uri }); else setPhase('idle');
      return;
    }
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) { setMsg(t.micDenied); return; }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setPhase('recording'); setMsg(null);
  };

  const set = (k: keyof Extraction, v: any) => setEx((e) => (e ? { ...e, [k]: v } : e));
  const v = s.vehicles.find((x) => x.id === vehicleId);
  const missing = ex ? missingFields(ex) : [];

  const save = async () => {
    if (!ex || !v || !ex.category) return;
    await s.saveExtraction(ex, v, lang, transcript);
    setPhase('saved');
  };
  const reset = () => { setPhase('idle'); setEx(null); setText(''); setTranscript(''); setMsg(null); };

  if (!s.vehicles.length) return <Screen><H1>{t.voice}</H1><Empty text={t.noVehicles} action={<Button title={t.addVehicle} onPress={() => router.push('/vehicle/new')} />} /></Screen>;

  if (phase === 'confirm' && ex) return (
    <Screen>
      <H1>{t.confirmTitle}</H1>
      {transcript ? <Card style={{ backgroundColor: c.sf2 }}><P small muted>“{transcript}”</P></Card> : null}
      <P bold>{t.vehicle}</P>
      <Row>{s.vehicles.map((x) => <Chip key={x.id} label={vehicleName(x)} on={x.id === vehicleId} onPress={() => setVehicleId(x.id)} />)}</Row>
      <P bold>{t.category}</P>
      <Row>{CATEGORIES.map((k) => <Chip key={k} label={CATEGORY_LABEL[k][lang]} on={ex.category === k} onPress={() => { set('category', k as Category); set('title', CATEGORY_LABEL[k]); }} />)}</Row>
      <Field label={t.date} value={ex.serviceDate ?? ''} onChangeText={(x) => set('serviceDate', x)} />
      <Field label={t.mileage} value={ex.odometerKm != null ? String(ex.odometerKm) : ''} onChangeText={(x) => set('odometerKm', digits(x))} keyboardType="number-pad" error={missing.includes('odometerKm') ? t.required : null} />
      <Field label={t.cost} value={ex.costSar != null ? String(ex.costSar) : ''} onChangeText={(x) => set('costSar', digits(x))} keyboardType="decimal-pad" error={missing.includes('costSar') ? t.required : null} />
      <Field label={t.parts} value={[ex.brand, ex.grade].filter(Boolean).join(' ')} onChangeText={(x) => { set('brand', x || undefined); set('grade', undefined); }} />
      <Field label={t.workshop} value={ex.workshopName ?? ''} onChangeText={(x) => set('workshopName', x || undefined)} />
      <Field label={t.warrantyMonths} value={ex.warrantyMonths ? String(ex.warrantyMonths) : ''} onChangeText={(x) => set('warrantyMonths', digits(x))} keyboardType="number-pad" />
      {(ex.category === 'oil' || ex.nextIntervalKm) && <Field label={t.nextKm} value={ex.nextIntervalKm ? String(ex.nextIntervalKm) : '10000'} onChangeText={(x) => set('nextIntervalKm', digits(x))} keyboardType="number-pad" />}
      <Button title={t.save} onPress={save} disabled={!ex.category || !v} />
      <Button kind="ghost" title={t.cancel} onPress={reset} />
    </Screen>
  );

  if (phase === 'saved') return (
    <Screen>
      <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 32 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.oks, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" color={c.ok} size={28} /></View>
        <P bold center>{t.savedOk}</P>
        {ex && v && <P muted small center>{[ex.title?.[lang], ex.odometerKm ? fmt.km(ex.odometerKm, lang) : null, ex.costSar ? fmt.sar(ex.costSar, lang) : null].filter(Boolean).join(' · ')}</P>}
      </Card>
      {v && <Button kind="secondary" title={vehicleName(v)} onPress={() => router.push({ pathname: '/vehicle/[id]', params: { id: v.id } })} />}
      <Button title={t.tapToTalk} onPress={reset} />
    </Screen>
  );

  const rec = phase === 'recording';
  return (
    <Screen>
      <H1>{t.voiceTitle}</H1>
      <P muted>{t.voiceHint}</P>
      <View style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={rec ? t.listening : t.tapToTalk} onPress={toggleMic} disabled={phase === 'processing'}
          style={({ pressed }) => ({ width: 132, height: 132, borderRadius: 66, backgroundColor: rec ? c.ba : c.ac, alignItems: 'center', justifyContent: 'center', opacity: canRecord ? (pressed ? 0.85 : 1) : 0.5, borderWidth: rec ? 10 : 0, borderColor: c.bas })}>
          {phase === 'processing' ? <ActivityIndicator color={c.aci} size="large" /> : <Icon name={rec ? 'stop' : 'mic'} color={c.aci} size={52} />}
        </Pressable>
        <Text style={{ color: c.mu, fontSize: 14, fontWeight: '600' }}>{phase === 'processing' ? t.processing : rec ? t.listening : t.tapToTalk}</Text>
        {engine === 'browser' && phase !== 'recording' && <Row><Chip label="العربية" on={speechLang === 'ar'} onPress={() => setSpeechLang('ar')} /><Chip label="English" on={speechLang === 'en'} onPress={() => setSpeechLang('en')} /></Row>}
        {!canRecord && <Tag label={t.voiceTypeOnly} tone="warn" />}
      </View>
      {rec && live ? <Card style={{ backgroundColor: c.sf2 }}><P>“{live}”</P></Card> : null}
      {problem && (
        <Card style={{ borderColor: c.ac }}>
          <P muted small>{t.soundsLikeProblem}{transcript ? ` · “${transcript}”` : ''}</P>
          <P bold>{problem.title[lang]}</P>
          <Button title={t.seeFixes} onPress={() => router.push({ pathname: '/explore/problem', params: { key: problem.key, q: transcript } })} />
        </Card>
      )}
      {msg && <Card style={{ backgroundColor: c.was, borderColor: c.was }}><P small>{msg}</P></Card>}
      {found && (() => { const fv = s.vehicles.find((x) => x.id === found.vehicleId); const ago = daysBetween(found.serviceDate, s.today); return (
        <Card style={{ borderColor: c.ac }}>
          <P muted small>{t.lastTime}{transcript ? ` · “${transcript}”` : ''}</P>
          <P bold>{found.title}{fv ? ` · ${vehicleName(fv)}` : ''}</P>
          <P>{[fmt.date(found.serviceDate, lang), lang === 'ar' ? `قبل ${ago} يوم` : `${ago} days ago`, found.odometerKm != null ? fmt.km(found.odometerKm, lang) : null, found.costSar != null ? fmt.sar(found.costSar, lang) : null].filter(Boolean).join(' · ')}</P>
          <Button kind="secondary" title={t.openRecord} onPress={() => router.push({ pathname: '/record/[id]', params: { id: found.id } })} />
        </Card>); })()}
      <Field label={t.orType} value={text} onChangeText={setText} multiline placeholder={t.voiceHint} />
      <Button title={t.extract} onPress={() => handle({ text })} disabled={!text.trim() || phase === 'processing'} />
      {engine === 'browser' && <P muted small>{t.browserSpeechNote}</P>}
      <Card style={{ gap: 6 }}>
        <P bold small>{t.trySaying}</P>
        {t.voiceExamples.map((ex2) => <P key={ex2} muted small>• {ex2}</P>)}
      </Card>
    </Screen>
  );
}
