import { router } from 'expo-router';
import { attentionItems } from '@/lib/attention';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Empty, List, ListItem, P, Screen, Tag } from '@/ui/kit';

/** Everything due or ending, newest risk first. Built from your data, so it is always current. */
export default function Notifications() {
  const { t, lang } = useI18n();
  const s = useStore();
  const items = attentionItems(s, t, lang);
  return (
    <Screen edges={[]}>
      {!items.length ? <Empty text={t.allClear} /> : (
        <List>{items.map((a, i) => <ListItem key={a.key} icon={a.icon} title={a.title} sub={[a.vehicle, a.sub].filter(Boolean).join(' · ')} right={<Tag label={a.tag} tone={a.tone} />} onPress={() => router.push(a.href)} last={i === items.length - 1} />)}</List>
      )}
      <P muted small>{t.notifsNote}</P>
    </Screen>
  );
}
