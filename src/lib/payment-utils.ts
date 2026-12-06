// Pure helpers shared by the checkout form (browser) and the API (server). No secrets, no I/O.
import type { PaymentMethod } from './config';

export type CardInput = { number: string; name: string; expiry: string; cvc: string };
export type PaymentFields = { method: PaymentMethod; walletNumber?: string; card?: CardInput };

export const digitsOnly = (s: string) => (s || '').replace(/\D/g, '');

/** Luhn checksum used by every major card network. */
export function luhn(num: string) {
  const n = digitsOnly(num);
  if (n.length < 12) return false;
  let sum = 0;
  let alt = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let d = Number(n[i]);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function cardBrand(num: string) {
  const n = digitsOnly(num);
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  if (/^(62|81)/.test(n)) return 'UnionPay';
  return 'Card';
}

export const formatCardNumber = (s: string) => digitsOnly(s).slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
export const formatExpiry = (s: string) => {
  const d = digitsOnly(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export function expiryValid(expiry: string) {
  const m = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

/** Accepts 03XX XXXXXXX, +92 3XX XXXXXXX, 0092..., 92... and returns 03XXXXXXXXX (or null). */
export function normalizePkMobile(input: string) {
  let d = digitsOnly(input);
  if (d.startsWith('0092')) d = '0' + d.slice(4);
  else if (d.startsWith('92') && d.length === 12) d = '0' + d.slice(2);
  else if (d.length === 10 && d.startsWith('3')) d = '0' + d;
  return /^03\d{9}$/.test(d) ? d : null;
}

export const maskWallet = (n: string) => `${n.slice(0, 4)}\u2022\u2022\u2022\u2022\u2022${n.slice(-2)}`;

/** Returns a human-readable error, or null when the payment details are acceptable. */
export function validatePayment(p: PaymentFields): string | null {
  if (p.method === 'cod') return null;
  if (p.method === 'jazzcash' || p.method === 'easypaisa') {
    return normalizePkMobile(p.walletNumber || '')
      ? null
      : `Enter the mobile number of your ${p.method === 'jazzcash' ? 'JazzCash' : 'Easypaisa'} account (for example 0300 1234567)`;
  }
  const c = p.card;
  if (!c) return 'Enter your card details';
  if (!luhn(c.number)) return 'That card number does not look right. Please check it.';
  if (!expiryValid(c.expiry)) return 'Your card expiry date is invalid or in the past (use MM/YY)';
  if (!/^\d{3,4}$/.test(c.cvc.trim())) return 'Enter the 3 or 4 digit security code (CVC)';
  if (c.name.trim().length < 2) return 'Enter the name printed on your card';
  return null;
}
