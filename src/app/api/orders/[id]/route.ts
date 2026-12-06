import { z } from 'zod';
import { handler, ok, fail, requireUser, numId, HttpError } from '@/lib/api';
import { query, withTransaction } from '@/lib/db';
import { restockOrder } from '@/lib/orders';

async function load(id: number, userId: number, isAdmin: boolean) {
  const [order] = await query('SELECT * FROM orders WHERE id = ?', [id]);
  if (!order || (!isAdmin && order.user_id !== userId)) return null;
  return order;
}

export const GET = handler(async (_req, { params }) => {
  const u = await requireUser();
  const id = numId(params.id);
  const order = await load(id, u.id, u.role === 'admin');
  if (!order) return fail('Order not found', 404);
  const [items, events] = await Promise.all([
    query('SELECT oi.*, p.slug FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ? ORDER BY oi.id', [id]),
    query('SELECT status, note, created_at FROM order_events WHERE order_id = ? ORDER BY id', [id]),
  ]);
  return ok({ order, items, events });
});

/** Customers can cancel their own order while it has not shipped. */
export const PATCH = handler(async (req, { params }) => {
  const u = await requireUser();
  const id = numId(params.id);
  z.object({ action: z.literal('cancel') }).parse(await req.json());
  const order = await load(id, u.id, false);
  if (!order) return fail('Order not found', 404);

  await withTransaction(async (tx) => {
    // The status guard makes this atomic: a double click can never restock twice.
    const r = await tx.exec(
      `UPDATE orders SET status = 'cancelled',
         payment_status = CASE WHEN payment_status = 'paid' THEN 'refunded' ELSE payment_status END
       WHERE id = ? AND status IN ('pending', 'processing')`, [id]);
    if (!r.affectedRows) throw new HttpError(409, 'This order can no longer be cancelled');
    await restockOrder(id, tx);
    await tx.exec('INSERT INTO order_events (order_id, status, note) VALUES (?,?,?)', [id, 'cancelled', 'Cancelled by customer']);
  });
  return ok({ success: true });
});
