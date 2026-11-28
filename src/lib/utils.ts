import { CURRENCY } from './config';

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const formatPrice = (n: number | string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY }).format(Number(n) || 0);
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const formatDate = (d: string | Date, withTime = false) =>
  new Date(String(d).replace(' ', 'T')).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
export const discountPct = (price: number, compare?: number | null) =>
  compare && compare > price ? Math.round((1 - price / compare) * 100) : 0;
