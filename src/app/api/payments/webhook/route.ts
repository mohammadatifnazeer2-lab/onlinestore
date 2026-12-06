import { z } from 'zod';
import { handler, ok, fail } from '@/lib/api';
import { exec } from '@/lib/db';
import { verifyWebhookSignature } from '@/lib/payments';

/**
 * Gateway webhook endpoint. The gateway must send an HMAC-SHA256 hex signature of the raw body
 * in the `x-signature` header, signed with PAYMENT_WEBHOOK_SECRET.
 * Body: { "orderId": 12, "status": "paid" | "failed" | "refunded", "reference": "txn_123" }
 */
export const POST = handler(async (req) => {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get('x-signature'))) return fail('Invalid signature', 401);
  const d = z.object({ orderId: z.number().int().positive(), status: z.enum(['paid', 'failed', 'refunded']), reference: z.string().max(120).optional() }).parse(JSON.parse(raw));
  await exec('UPDATE orders SET payment_status = ?, payment_ref = COALESCE(?::varchar, payment_ref) WHERE id = ?', [d.status, d.reference ?? null, d.orderId]);
  await exec('INSERT INTO order_events (order_id, status, note) VALUES (?,?,?)', [d.orderId, 'payment', `Payment ${d.status} (gateway)`]);
  return ok({ received: true });
});
