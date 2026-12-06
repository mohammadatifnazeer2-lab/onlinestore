import crypto from 'node:crypto';
import { HttpError } from './api';
import type { PaymentMethod } from './config';
import { PAYMENT_LABELS } from './config';
import { cardBrand, digitsOnly, maskWallet, normalizePkMobile, type CardInput } from './payment-utils';

/**
 * Payment gateway abstraction for ShopWave.
 *
 *  cod        Cash on delivery - stays "unpaid" until the courier collects the cash.
 *  card       Credit / debit card.
 *  jazzcash   JazzCash mobile wallet.
 *  easypaisa  Easypaisa mobile wallet.
 *
 * PAYMENT_PROVIDER=mock (default) simulates card / JazzCash / Easypaisa so you can build, demo and test the whole
 * flow without merchant credentials. Test values in mock mode:
 *    card 4242 4242 4242 4242 (any future expiry, any CVC) ... approved
 *    card 4000 0000 0000 0002 ................................. declined
 *    wallet number ending in 0000 ............................ declined, anything else ... approved
 *
 * PAYMENT_PROVIDER=live switches to the real providers at the bottom of this file. They are intentionally NOT
 * implemented: each gateway needs your own merchant account, credentials and its official, current API
 * documentation. Implement `charge()` for the ones you use, then (for asynchronous wallet approvals) have the
 * gateway call POST /api/payments/webhook with an HMAC-SHA256 hex signature in the `x-signature` header.
 *
 * SECURITY: never store full card numbers or CVC. This app only keeps the brand and last four digits. For real card
 * processing use your gateway's hosted fields / tokenisation so raw card data never reaches this server (PCI-DSS).
 */
export type PaymentResult = { status: 'paid' | 'unpaid' | 'failed'; reference: string | null; detail?: string | null; message?: string };
export type ChargeInput = {
  orderId: number; amount: number; currency: string; email: string;
  walletNumber?: string; card?: CardInput;
};
export interface PaymentProvider {
  name: string;
  charge(input: ChargeInput): Promise<PaymentResult>;
}

/* ---------------------------------- Cash on delivery ---------------------------------- */
const cod: PaymentProvider = {
  name: 'cod',
  async charge() {
    return { status: 'unpaid', reference: null, detail: null };
  },
};

/* ------------------------------------ Mock (simulated) ------------------------------------ */
const mockCard: PaymentProvider = {
  name: 'mock-card',
  async charge({ orderId, card }) {
    const n = digitsOnly(card?.number || '');
    if (n === '4000000000000002') return { status: 'failed', reference: null, message: 'Your card was declined. Please try another card or payment method.' };
    return { status: 'paid', reference: `MOCK-CARD-${orderId}-${Date.now()}`, detail: `${cardBrand(n)} ending ${n.slice(-4)}` };
  },
};

const mockWallet = (method: 'jazzcash' | 'easypaisa'): PaymentProvider => ({
  name: `mock-${method}`,
  async charge({ orderId, walletNumber }) {
    const w = normalizePkMobile(walletNumber || '');
    if (!w) return { status: 'failed', reference: null, message: 'Invalid mobile account number.' };
    if (w.endsWith('0000'))
      return { status: 'failed', reference: null, message: `${PAYMENT_LABELS[method]} could not approve this payment. Check your balance or try another method.` };
    return { status: 'paid', reference: `MOCK-${method === 'jazzcash' ? 'JC' : 'EP'}-${orderId}-${Date.now()}`, detail: maskWallet(w) };
  },
});

/* ----------------------------------- Live (to implement) ----------------------------------- */
const notConfigured = (method: PaymentMethod): PaymentProvider => ({
  name: `live-${method}`,
  async charge() {
    // Replace this body with your gateway call. Return { status: 'paid', reference } when the gateway confirms
    // immediately, or { status: 'unpaid', reference } while a wallet approval is pending (the webhook then marks
    // the order paid).
    throw new HttpError(501, `${PAYMENT_LABELS[method]} is not set up on this store yet. Please choose another payment method.`);
  },
});

export function getProvider(method: PaymentMethod): PaymentProvider {
  if (method === 'cod') return cod;
  if (process.env.PAYMENT_PROVIDER === 'live') return notConfigured(method);
  if (method === 'card') return mockCard;
  return mockWallet(method);
}

export function verifyWebhookSignature(rawBody: string, signature: string | null) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
