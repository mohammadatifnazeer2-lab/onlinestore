import crypto from 'node:crypto';

/**
 * Payment gateway abstraction.
 * - "cod"  : cash on delivery, stays unpaid until delivery.
 * - "mock" : simulated card payment (default, for development).
 * To add Stripe / PayPal / JazzCash / Safepay etc.:
 *   1. implement PaymentProvider below,
 *   2. register it in getProvider(),
 *   3. set PAYMENT_PROVIDER in .env,
 *   4. have the gateway call POST /api/payments/webhook (HMAC-signed) to confirm payment.
 */
export type PaymentResult = { status: 'paid' | 'unpaid' | 'failed'; reference: string | null };
export type ChargeInput = { orderId: number; amount: number; currency: string; email: string };
export interface PaymentProvider {
  name: string;
  charge(input: ChargeInput): Promise<PaymentResult>;
}

const cod: PaymentProvider = {
  name: 'cod',
  async charge() {
    return { status: 'unpaid', reference: null };
  },
};

const mock: PaymentProvider = {
  name: 'mock',
  async charge({ orderId }) {
    return { status: 'paid', reference: `MOCK-${orderId}-${Date.now()}` };
  },
};

export function getProvider(method: 'cod' | 'card'): PaymentProvider {
  if (method === 'cod') return cod;
  switch (process.env.PAYMENT_PROVIDER) {
    // case 'stripe': return stripeProvider;
    default:
      return mock;
  }
}

export function verifyWebhookSignature(rawBody: string, signature: string | null) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
