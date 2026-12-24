import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { useColors } from '@/lib/theme';
import { Button, Chip, Field, P, Row, Screen } from '@/ui/kit';

export default function WriteReview() {
  const c = useColors();
  const { wid } = useLocalSearchParams<{ wid: string }>();
  const { t, lang } = useI18n();
  const x = useExplore();
  const w = x.workshops.find((y) => y.id === wid);
  const [stars, setStars] = useState(0);
  const [good, setGood] = useState<string[]>([]);
  const [text, setText] = useState('');
  if (!w) return null;
  const submit = () => {
    const body = [good.join(' · '), text.trim()].filter(Boolean).join('\n');
    x.addReview({ workshopId: w.id, stars, text: body, verified: false });
    router.back();
  };
  return (
    <Screen edges={['bottom']}>
      <P bold>{w.name[lang]}</P>
      <P muted small>{t.yourRating}</P>
      <Row gap={4}>{[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${n}`} onPress={() => setStars(n)} hitSlop={6}>
          <Text style={{ fontSize: 34, color: n <= stars ? c.wa : c.ln }}>★</Text>
        </Pressable>
      ))}</Row>
      <P muted small>{t.whatWent}</P>
      <Row>{t.reviewTags.map((g) => <Chip key={g} label={g} on={good.includes(g)} onPress={() => setGood(good.includes(g) ? good.filter((y) => y !== g) : [...good, g])} />)}</Row>
      <Field label={t.reviewText} value={text} onChangeText={setText} multiline />
      <P muted small>{x.sample ? t.reviewLocalNote : t.reviewPublicNote}</P>
      <Button title={t.submit} onPress={submit} disabled={!stars} />
    </Screen>
  );
}
