import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Empty, Screen } from '@/ui/kit';
import { RecordRow } from '@/ui/record-row';

export default function Invoices() {
  const { t } = useI18n();
  const s = useStore();
  const rs = s.records.filter((r) => r.hasInvoice);
  return <Screen edges={[]}>{!rs.length ? <Empty text={t.noInvoice} /> : rs.map((r) => <RecordRow key={r.id} r={r} />)}</Screen>;
}
