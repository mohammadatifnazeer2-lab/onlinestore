import { z } from 'zod';
import { handler, ok, fail, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';
import { normProduct } from '@/lib/products';

export const GET = handler(async (req) => {
  const u = await requireUser();
  if (req.nextUrl.searchParams.get('ids') === '1') {
    const rows = await query('SELECT product_id FROM wishlist WHERE user_id = ?', [u.id]);
    return ok({ ids: rows.map((r: any) => r.product_id) });
  }
  const rows = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM wishlist w
     JOIN products p ON p.id = w.product_id LEFT JOIN categories c ON c.id = p.category_id
     WHERE w.user_id = ? AND p.is_active = 1 ORDER BY w.id DESC`, [u.id]);
  return ok({ items: rows.map(normProduct) });
});

/** Toggles a product in the wishlist. */
export const POST = handler(async (req) => {
  const u = await requireUser();
  const { productId } = z.object({ productId: z.coerce.number().int().positive() }).parse(await req.json());
  const del = await exec('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [u.id, productId]);
  if (del.affectedRows) return ok({ wished: false });
  if (!(await query('SELECT id FROM products WHERE id = ?', [productId])).length) return fail('Product not found', 404);
  await exec('INSERT INTO wishlist (user_id, product_id) VALUES (?,?) ON CONFLICT (user_id, product_id) DO NOTHING', [u.id, productId]);
  return ok({ wished: true });
});
