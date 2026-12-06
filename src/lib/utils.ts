import { CURRENCY } from './config';

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const LOCALE = CURRENCY === 'PKR' ? 'en-PK' : 'en-US';
export const formatPrice = (n: number | string) => {
  const v = Number(n) || 0;
  const whole = Number.isInteger(v);
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(v);
};
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const formatDate = (d: string | Date, withTime = false) => {
  const t = new Date(String(d).replace(' ', 'T'));
  if (isNaN(t.getTime())) return '-';
  return t.toLocaleString('en-GB', {
    year: 'numeric', month: 'short', day: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};
export const discountPct = (price: number, compare?: number | null) =>
  compare && compare > price ? Math.round((1 - price / compare) * 100) : 0;

/** ISO timestamp -> value for <input type="datetime-local"> in the viewer's own timezone. */
export const toLocalInput = (d?: string | null) => {
  if (!d) return '';
  const t = new Date(String(d).replace(' ', 'T'));
  if (isNaN(t.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}T${p(t.getHours())}:${p(t.getMinutes())}`;
};
