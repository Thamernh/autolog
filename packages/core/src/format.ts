import type { Locale } from './types';
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
};
/** Western digits in both languages (matches KSA invoices). */
export const num = (x: number) => Math.round(x).toLocaleString('en-US');
export const sar = (x: number, l: Locale) => (l === 'ar' ? `${num(x)} ر.س` : `SAR ${num(x)}`);
export const km = (x: number, l: Locale) => `${num(x)} ${l === 'ar' ? 'كم' : 'km'}`;
export const date = (iso: string, l: Locale) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[l][m - 1]} ${y}`; };
