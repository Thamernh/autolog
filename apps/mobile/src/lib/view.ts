import { documentStatus, fmt, reminderStatus, warrantyStatus, type CarDocument, type Locale, type Reminder, type Vehicle, type Warranty } from '@autolog/core';
import { DOC_LABEL, fill, type Dict } from './i18n';

export const vehicleName = (v: Vehicle) => v.nickname || `${v.year} ${v.make} ${v.model}`;
export const vehicleFull = (v: Vehicle) => `${v.year} ${v.make} ${v.model}`;

export function reminderView(r: Reminder, v: Vehicle, today: string, t: Dict, lang: Locale) {
  const st = reminderStatus(r, v, today);
  const tone = st.status === 'overdue' ? 'bad' : st.status === 'soon' ? 'warn' : 'neutral';
  const label = st.status === 'overdue' ? t.overdue : st.status === 'soon' ? t.dueSoon : t.upcoming;
  const detail = st.kmLeft != null
    ? `${fmt.num(Math.abs(st.kmLeft))} ${st.kmLeft < 0 ? t.kmOver : t.kmLeft}`
    : st.daysLeft != null && Number.isFinite(st.daysLeft) ? `${Math.abs(st.daysLeft)} ${st.daysLeft < 0 ? t.daysOver : t.daysLeft}` : '';
  const due = r.dueKm != null ? fmt.km(r.dueKm, lang) : r.dueDate ? fmt.date(r.dueDate, lang) : '';
  return { ...st, tone: tone as 'bad' | 'warn' | 'neutral', label, detail, due };
}

export function warrantyView(w: Warranty, today: string, t: Dict, lang: Locale) {
  const st = warrantyStatus(w, today);
  return { ...st, end: fmt.date(st.endDate, lang), label: st.status === 'expired' ? t.expired : st.status === 'expiring' ? t.expiring : t.active, tone: (st.status === 'expired' ? 'neutral' : st.status === 'expiring' ? 'warn' : 'ok') as 'neutral' | 'warn' | 'ok' };
}

export const documentName = (d: CarDocument, lang: Locale) => (d.kind === 'other' && d.label ? d.label : DOC_LABEL[d.kind][lang]);

export function documentView(d: CarDocument, today: string, t: Dict, lang: Locale) {
  const st = documentStatus(d, today);
  const label = st.status === 'expired' ? t.expired : st.status === 'expiring' ? t.expiring : t.valid;
  const tone = (st.status === 'expired' ? 'bad' : st.status === 'expiring' ? 'warn' : 'ok') as 'bad' | 'warn' | 'ok';
  const detail = st.daysLeft < 0 ? `${-st.daysLeft} ${t.daysOver}` : `${st.daysLeft} ${t.daysLeft}`;
  return { ...st, label, tone, detail, end: fmt.date(d.expiryDate, lang), name: documentName(d, lang) };
}
export { fill };

/** Sentence-case a label (no effect on Arabic). */
export const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
