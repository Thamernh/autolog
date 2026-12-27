import { useI18n } from '@/lib/i18n';
import { Card, P, Screen } from '@/ui/kit';

export default function Support() {
  const { t } = useI18n();
  return (
    <Screen edges={[]}>
      {t.faq.map(([q, a]) => <Card key={q}><P bold>{q}</P><P muted small>{a}</P></Card>)}
    </Screen>
  );
}
