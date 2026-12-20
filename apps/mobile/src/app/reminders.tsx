import { router } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { reminderView, vehicleName } from '@/lib/view';
import { Button, Card, Empty, H2, P, Row, Screen, Tag } from '@/ui/kit';

export default function Reminders() {
  const { t, lang } = useI18n();
  const s = useStore();
  const rank = { overdue: 0, soon: 1, upcoming: 2 } as const;
  const items = s.reminders.map((m) => { const v = s.vehicles.find((x) => x.id === m.vehicleId); return v ? { m, v, view: reminderView(m, v, s.today, t, lang) } : null; }).filter(Boolean) as { m: any; v: any; view: ReturnType<typeof reminderView> }[];
  const open = items.filter((x) => !x.m.done).sort((a, b) => rank[a.view.status] - rank[b.view.status]);
  const done = items.filter((x) => x.m.done);
  return (
    <Screen edges={[]}>
      <Button title={`+ ${t.addReminder}`} onPress={() => router.push('/reminder/new')} />
      {!open.length && <Empty text={t.noReminders} />}
      {open.map(({ m, v, view }) => (
        <Card key={m.id}>
          <Row style={{ justifyContent: 'space-between' }}><P bold>{m.title}</P><Tag label={view.label} tone={view.tone} /></Row>
          <P muted small>{vehicleName(v)} · {view.due}{view.detail ? ` · ${view.detail}` : ''}</P>
          <Row><Button kind="secondary" title={t.markDone} onPress={() => s.setReminderDone(m.id, true)} /><Button kind="ghost" title={t.delete} onPress={() => s.deleteReminder(m.id)} /></Row>
        </Card>
      ))}
      {done.length > 0 && <H2>{t.completed}</H2>}
      {done.map(({ m, v }) => (
        <Card key={m.id} style={{ opacity: 0.7 }}>
          <Row style={{ justifyContent: 'space-between' }}><P>{m.title} · {vehicleName(v)}</P><Button kind="ghost" title={t.undo} onPress={() => s.setReminderDone(m.id, false)} /></Row>
        </Card>
      ))}
    </Screen>
  );
}
