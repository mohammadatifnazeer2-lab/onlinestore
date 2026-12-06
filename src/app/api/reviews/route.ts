import { z } from 'zod';
import { handler, ok, fail, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';

const schema = z.object({
  productId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1, 'Please choose a rating').max(5),
  comment: z.string().trim().max(1000).optional().or(z.literal('')),
});

export const POST = handler(async (req) => {
  const u = await requireUser();
  const d = schema.parse(await req.json());
  if (!(await query('SELECT id FROM products WHERE id = ?', [d.productId])).length) return fail('Product not found', 404);
  await exec(
    `INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?,?,?,?)
     ON CONFLICT (product_id, user_id) DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, created_at = NOW()`,
    [d.productId, u.id, d.rating, d.comment || null]);
  await exec(
    `UPDATE products SET
       rating_count = (SELECT COUNT(*) FROM reviews WHERE product_id = ?),
       rating_avg = COALESCE((SELECT AVG(rating) FROM reviews WHERE product_id = ?), 0)
     WHERE id = ?`, [d.productId, d.productId, d.productId]);
  return ok({ success: true });
});
