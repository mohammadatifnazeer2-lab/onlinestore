import { z } from 'zod';
import { handler, ok, fail, requireAdmin, numId } from '@/lib/api';
import { exec, query } from '@/lib/db';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '@/lib/config';
import { restockOrder } from '@/lib/orders';

const schema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  payment_status: z.enum(PAYMENT_STATUSES).optional(),
  note: z.string().trim().max(255).optional(),
});

export const PATCH = handler(async (req, { params }) => {
  await requireAdmin();
  const id = numId(params.id);
  const d = schema.parse(await req.json());
  const [order] = await query('SELECT status, payment_method, payment_status FROM orders WHERE id = ?', [id]);
  if (!order) return fail('Order not found', 404);

  if (d.status && d.status !== order.status) {
    if (order.status === 'cancelled') return fail('Cancelled orders cannot be changed', 409);
    let payment = d.payment_status ?? order.payment_status;
    if (d.status === 'delivered' && order.payment_method === 'cod' && !d.payment_status) payment = 'paid'; // cash collected
    await exec('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?', [d.status, payment, id]);
    if (d.status === 'cancelled') await restockOrder(id);
    await exec('INSERT INTO order_events (order_id, status, note) VALUES (?,?,?)', [id, d.status, d.note || `Status changed to ${d.status}`]);
  } else if (d.payment_status && d.payment_status !== order.payment_status) {
    await exec('UPDATE orders SET payment_status = ? WHERE id = ?', [d.payment_status, id]);
    await exec('INSERT INTO order_events (order_id, status, note) VALUES (?,?,?)', [id, 'payment', `Payment marked ${d.payment_status}`]);
  }
  return ok({ success: true });
});
