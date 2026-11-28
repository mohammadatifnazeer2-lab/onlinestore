import { z } from 'zod';
import { handler, ok, fail, requireUser, numId } from '@/lib/api';
import { query, exec } from '@/lib/db';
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
    query('SELECT oi.*, p.slug FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?', [id]),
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
  if (!['pending', 'processing'].includes(order.status)) return fail('This order can no longer be cancelled', 409);
  await exec("UPDATE orders SET status = 'cancelled', payment_status = IF(payment_status = 'paid', 'refunded', payment_status) WHERE id = ?", [id]);
  await restockOrder(id);
  await exec('INSERT INTO order_events (order_id, status, note) VALUES (?,?,?)', [id, 'cancelled', 'Cancelled by customer']);
  return ok({ success: true });
});
