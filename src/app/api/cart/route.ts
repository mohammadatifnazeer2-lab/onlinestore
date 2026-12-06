import { z } from 'zod';
import { handler, ok, fail, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';
import { getCart } from '@/lib/orders';

const schema = z.object({ productId: z.coerce.number().int().positive(), quantity: z.coerce.number().int().min(0).max(99).default(1) });

export const GET = handler(async () => ok(await getCart((await requireUser()).id)));

export const POST = handler(async (req) => {
  const u = await requireUser();
  const d = schema.parse(await req.json());
  const [p] = await query('SELECT stock, is_active FROM products WHERE id = ?', [d.productId]);
  if (!p || !p.is_active) return fail('Product not found', 404);
  if (p.stock < 1) return fail('Sorry, this item is out of stock', 409);
  await exec(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?,?,?)
     ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, ?::int)`,
    [u.id, d.productId, Math.max(1, Math.min(d.quantity, p.stock)), p.stock]);
  return ok(await getCart(u.id));
});

export const PATCH = handler(async (req) => {
  const u = await requireUser();
  const d = schema.parse(await req.json());
  if (d.quantity === 0) {
    await exec('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [u.id, d.productId]);
  } else {
    const [p] = await query('SELECT stock FROM products WHERE id = ?', [d.productId]);
    if (!p) return fail('Product not found', 404);
    await exec('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?', [Math.min(d.quantity, Math.max(p.stock, 1)), u.id, d.productId]);
  }
  return ok(await getCart(u.id));
});

export const DELETE = handler(async (req) => {
  const u = await requireUser();
  const pid = req.nextUrl.searchParams.get('productId');
  if (pid) await exec('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [u.id, Number(pid)]);
  else await exec('DELETE FROM cart_items WHERE user_id = ?', [u.id]);
  return ok(await getCart(u.id));
});
