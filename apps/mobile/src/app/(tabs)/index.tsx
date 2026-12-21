import { router } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { Icon } from '@/ui/icon';
import { CATEGORIES, fmt } from '@autolog/core';
import { CATEGORY_LABEL, useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { documentView, fill, reminderView, vehicleName } from '@/lib/view';
import { useState } from 'react';
import { Button, Card, Chip, Empty, H1, H2, P, Row, Screen, Tag } from '@/ui/kit';
import { RecordRow } from '@/ui/record-row';

export default function Home() {
  const c = useColors();
  const { t, lang } = useI18n();
  const s = useStore();
  const year = s.today.slice(0, 4);
  const yearRecs = s.records.filter((r) => r.serviceDate.startsWith(year));
  const spent = yearRecs.reduce((a, r) => a + (r.costSar ?? 0), 0);
  const open = s.reminders.filter((m) => !m.done).map((m) => { const v = s.vehicles.find((x) => x.id === m.vehicleId); return v ? { m, v, view: reminderView(m, v, s.today, t, lang) } : null; }).filter(Boolean) as any[];
  const attention = open.filter((x) => x.view.status !== 'upcoming').sort((a, b) => (a.view.status === 'overdue' ? -1 : 1) - (b.view.status === 'overdue' ? -1 : 1));
  const byCat = CATEGORIES.map((k) => ({ k, v: yearRecs.filter((r) => r.category === k).reduce((a, r) => a + (r.costSar ?? 0), 0) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
  const max = Math.max(1, ...byCat.map((x) => x.v));
  const docs = s.documents.map((d) => ({ d, view: documentView(d, s.today, t, lang) })).filter((x) => x.view.status !== 'valid').sort((a, b) => a.view.daysLeft - b.view.daysLeft);
  const [moveMsg, setMoveMsg] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const move = async () => {
    setMoving(true);
    try {
      const r = await s.moveLocalToCloud();
      setMoveMsg([fill(t.moveDone, { v: r.vehicles, r: r.records }), r.invoicesFailed ? fill(t.moveInvoiceFail, { n: r.invoicesFailed }) : ''].filter(Boolean).join(' '));
    } catch (e: any) { setMoveMsg(e.message); } finally { setMoving(false); }
  };

  if (s.loading && !s.vehicles.length) return <Screen><ActivityIndicator style={{ marginTop: 80 }} color={c.ac} /></Screen>;
  return (
    <Screen>
      <View style={{ gap: 4 }}><P muted>{t.hello}</P><H1>{t.appName}</H1></View>
      {s.pendingLocal && (
        <Card style={{ gap: 10 }}>
          <P bold>{t.moveTitle}</P>
          <P small>{fill(t.moveBody, { v: s.pendingLocal.vehicles, r: s.pendingLocal.records })}</P>
          <Row><Button title={moving ? t.moving : t.moveNow} loading={moving} onPress={move} /><Button kind="ghost" title={t.keepLocal} onPress={s.dismissLocal} /></Row>
        </Card>
      )}
      {moveMsg && <Card><P small>{moveMsg}</P></Card>}
      {s.error && <Card><P small>{s.error}</P><Button kind="secondary" title="Retry" onPress={s.refresh} /></Card>}
      {!s.vehicles.length ? (
        <Empty text={t.noVehicles} action={<Button title={t.addVehicle} onPress={() => router.push('/vehicle/new')} />} />
      ) : (
        <>
          <Row gap={12} style={{ flexWrap: 'nowrap' }}>
            <Card style={{ flex: 1 }}><P muted small>{t.spentYear}</P><P bold>{fmt.sar(spent, lang)}</P></Card>
            <Card style={{ flex: 1 }}><P muted small>{t.overdue}</P><P bold>{String(open.filter((x) => x.view.status === 'overdue').length)}</P></Card>
          </Row>
          <Card onPress={() => router.push('/voice')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.ac, borderColor: c.ac }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.aci, alignItems: 'center', justifyContent: 'center' }}><Icon name="mic" color={c.ac} /></View>
            <View style={{ flex: 1, gap: 2 }}><Text style={{ color: c.aci, fontSize: 16, fontWeight: '700' }}>{t.voiceTitle}</Text><Text style={{ color: c.aci, opacity: 0.85, fontSize: 13 }}>{t.voiceHint}</Text></View>
          </Card>
          <Row>
            <Chip label={t.expenses} onPress={() => router.push('/expenses')} />
            <Chip label={`${t.reminders} (${open.length})`} onPress={() => router.push('/reminders')} />
            <Chip label={`${t.warranties} (${s.warranties.length})`} onPress={() => router.push('/warranties')} />
            <Chip label={`${t.documents} (${s.documents.length})`} onPress={() => router.push('/documents')} />
            <Chip label={t.invoices} onPress={() => router.push('/invoices')} />
          </Row>
          {docs.length > 0 && <H2>{t.documents}</H2>}
          {docs.map(({ d, view }) => (
            <Card key={d.id} onPress={() => router.push({ pathname: '/document/new', params: { id: d.id } })}>
              <Row style={{ justifyContent: 'space-between' }}><P bold>{view.name}</P><Tag label={view.label} tone={view.tone} /></Row>
              <P muted small>{(() => { const v = s.vehicles.find((x) => x.id === d.vehicleId); return v ? vehicleName(v) + ' · ' : ''; })()}{t.expiresOn} {view.end} · {view.detail}</P>
            </Card>
          ))}
          {attention.length > 0 && <H2>{t.reminders}</H2>}
          {attention.map(({ m, v, view }) => (
            <Card key={m.id} onPress={() => router.push({ pathname: '/vehicle/[id]', params: { id: v.id } })}>
              <Row style={{ justifyContent: 'space-between' }}><P bold>{m.title}</P><Tag label={view.label} tone={view.tone} /></Row>
              <P muted small>{vehicleName(v)} · {view.detail}</P>
            </Card>
          ))}
          <H2>{t.recent}</H2>
          {!s.records.length ? <Empty text={t.noRecords} /> : s.records.slice(0, 5).map((r) => <RecordRow key={r.id} r={r} />)}
          {byCat.length > 0 && <H2>{t.byCategory}</H2>}
          {byCat.length > 0 && (
            <Card style={{ gap: 12 }}>
              {byCat.map((x) => (
                <View key={x.k} style={{ gap: 4 }}>
                  <Row style={{ justifyContent: 'space-between' }}><P small>{CATEGORY_LABEL[x.k][lang]}</P><P small bold>{fmt.sar(x.v, lang)}</P></Row>
                  <View style={{ height: 8, borderRadius: 8, backgroundColor: c.sf2 }}><View style={{ width: `${(100 * x.v) / max}%`, height: 8, borderRadius: 8, backgroundColor: c.ac }} /></View>
                </View>
              ))}
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
