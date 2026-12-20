import { fmt, reminderStatus, warrantyStatus, type Locale, type Reminder, type Vehicle, type Warranty } from '@autolog/core';
import type { Dict } from './i18n';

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
