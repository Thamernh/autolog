import { useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { blendRating, fmt, priceByWorkshop, rankCases } from '@autolog/core';
import { useExplore } from '@/lib/explore';
import { useI18n } from '@/lib/i18n';
import { useColors } from '@/lib/theme';
import { cap } from '@/lib/view';
import { Button, Card, Chip, Empty, KV, P, Row, Screen, Tag } from '@/ui/kit';
import { CaseRow, SampleBanner, specLabel, Stars } from '@/ui/explore';

export default function WorkshopProfile() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const x = useExplore();
  const [tab, setTab] = useState<'overview' | 'reviews' | 'repairs' | 'prices'>('overview');
  const w = x.workshops.find((y) => y.id === id);
  if (!w) return <Screen edges={[]}><Empty text={t.noWorkshops} /></Screen>;
  const reviews = x.reviewsFor(w.id);
  const mineStars = reviews.filter((r) => r.author === 'you').map((r) => r.stars);
  const rating = blendRating(w.rating, w.reviewCount, mineStars);
  const cases = rankCases(x.cases.filter((k) => k.workshopId === w.id));
  const prices = priceByWorkshop(cases).find((p) => p.workshopId === w.id);
  const saved = x.mine.savedWs.includes(w.id);
  const pending = x.mine.bookings.filter((b) => b.workshopId === w.id);
  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: w.name[lang] }} />
      <SampleBanner />
      <Row>{w.verified && <Tag label={t.verified} tone="ok" />}</Row>
      <Text style={{ color: c.tx, fontSize: 24, fontWeight: '700' }}>{w.name[lang]}</Text>
      <P muted small>{w.area[lang]} · {fmt.num(w.distKm)} {lang === 'ar' ? 'كم' : 'km'} · {'$'.repeat(w.costLevel)}</P>
      <Row style={{ alignItems: 'baseline' }}><Stars value={rating.rating} size={22} /><P muted small>{fmt.num(rating.count)} {t.reviewsN}</P></Row>
      <Row>
        <Button title={t.requestBooking} onPress={() => router.push({ pathname: '/explore/book', params: { wid: w.id } })} />
        <Button kind="secondary" title={saved ? t.savedOn : t.save} onPress={() => x.toggleSaveWs(w.id)} />
        <Button kind="secondary" title={t.writeReview} onPress={() => router.push({ pathname: '/explore/review', params: { wid: w.id } })} />
      </Row>
      {pending.length > 0 && <Card><P small bold>{t.bookingPending}</P><P muted small>{pending.map((b) => `${b.service} · ${fmt.date(b.date, lang)} ${b.slot}`).join('\n')}</P></Card>}
      <Row>{([['overview', t.overview], ['reviews', `${cap(t.reviewsN)} (${reviews.length})`], ['repairs', `${t.repairs} (${cases.length})`], ['prices', t.prices]] as const).map(([k, l]) => <Chip key={k} label={l} on={tab === k} onPress={() => setTab(k)} />)}</Row>
      {tab === 'overview' && (
        <Card style={{ gap: 0 }}>
          <KV k={t.hours} v={w.hours[lang]} />
          <KV k={t.phone} v={x.sample ? t.samplePhone : w.phone} />
          <KV k={t.expertise} v={w.makes.join(', ')} />
          <KV k={t.specialties} v={w.specs.map((s) => specLabel(s, t)).join(', ')} />
          <KV k={cap(t.casesN)} v={String(w.casesCount)} />
        </Card>
      )}
      {tab === 'reviews' && (!reviews.length ? <Empty text={t.noReviews} /> : reviews.map((r) => (
        <Card key={r.id}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{r.author === 'you' ? t.yours : r.author}</P><Text style={{ color: c.wa }}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</Text></Row>
          <P small>{r.text}</P>
          <Row><P muted small>{fmt.date(r.date, lang)}</P>{r.verified && <Tag label={t.invoiceVerified} tone="ok" />}</Row>
        </Card>
      )))}
      {tab === 'repairs' && (!cases.length ? <Empty text={t.noCases} /> : cases.map((k) => <CaseRow key={k.id} k={k} />))}
      {tab === 'prices' && (prices ? (
        <Card style={{ gap: 0 }}>
          <KV k={t.median} v={fmt.sar(prices.median, lang)} />
          <KV k={t.range} v={`${fmt.sar(prices.min, lang)} – ${fmt.sar(prices.max, lang)}`} />
          <KV k={t.basedOn} v={`${prices.n} ${t.casesN}`} />
        </Card>
      ) : <Empty text={t.noPrices} />)}
    </Screen>
  );
}
