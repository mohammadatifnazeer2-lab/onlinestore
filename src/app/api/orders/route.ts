import { z } from 'zod';
import { handler, ok, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';
import { placeOrder } from '@/lib/orders';

const addressSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter the recipient name').max(80),
  phone: z.string().trim().min(6, 'Enter a valid phone number').max(30),
  line1: z.string().trim().min(3, 'Enter your street address').max(190),
  line2: z.string().trim().max(190).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Enter your city').max(80),
  state: z.string().trim().max(80).optional().or(z.literal('')),
  postal_code: z.string().trim().min(2, 'Enter your postal code').max(20),
  country: z.string().trim().min(2, 'Enter your country').max(80),
});
const schema = z.object({
  address: addressSchema,
  paymentMethod: z.enum(['cod', 'card']),
  couponCode: z.string().trim().max(40).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  saveAddress: z.boolean().optional(),
});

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
  const d = schema.parse(await req.json());
  const order = await placeOrder(u.id, u.email, { address: d.address, paymentMethod: d.paymentMethod, couponCode: d.couponCode || undefined, notes: d.notes });
  if (d.saveAddress) {
    const a = d.address;
    const has = await query('SELECT id FROM addresses WHERE user_id = ? AND line1 = ? AND postal_code = ?', [u.id, a.line1, a.postal_code]);
    if (!has.length)
      await exec('INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [u.id, 'Saved at checkout', a.full_name, a.phone, a.line1, a.line2 || null, a.city, a.state || null, a.postal_code, a.country]);
  }
  return ok(order, 201);
});
