import { handler, ok, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';
import { placeOrder } from '@/lib/orders';
import { checkoutSchema } from '@/lib/validators';

export const GET = handler(async () => {
  const u = await requireUser();
  const items = await query(
    `SELECT o.id, o.status, o.payment_method, o.payment_status, o.total, o.created_at,
       (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS item_count,
       (SELECT image_url FROM order_items WHERE order_id = o.id ORDER BY id LIMIT 1) AS image_url
     FROM orders o WHERE o.user_id = ? ORDER BY o.id DESC`, [u.id]);
  return ok({ items });
});

export const POST = handler(async (req) => {
  const u = await requireUser();
  const d = checkoutSchema.parse(await req.json());
  const order = await placeOrder(u.id, u.email, {
    address: d.address,
    paymentMethod: d.paymentMethod,
    walletNumber: d.walletNumber || undefined,
    card: d.card,
    couponCode: d.couponCode || undefined,
    notes: d.notes,
  });
  if (d.saveAddress) {
    const a = d.address;
    const has = await query('SELECT id FROM addresses WHERE user_id = ? AND line1 = ? AND postal_code = ?', [u.id, a.line1, a.postal_code]);
    if (!has.length)
      await exec('INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [u.id, 'Saved at checkout', a.full_name, a.phone, a.line1, a.line2 || null, a.city, a.state || null, a.postal_code, a.country]);
  }
  return ok(order, 201);
});
