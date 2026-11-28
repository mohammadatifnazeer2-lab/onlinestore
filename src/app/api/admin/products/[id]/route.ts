import { z } from 'zod';
import { handler, ok, fail, requireAdmin, numId } from '@/lib/api';
import { exec } from '@/lib/db';
import { productSchema } from '@/lib/validators';

export const PUT = handler(async (req, { params }) => {
  await requireAdmin();
  const d = productSchema.parse(await req.json());
  const r = await exec(
    `UPDATE products SET category_id=?, name=?, description=?, price=?, compare_price=?, stock=?, image_url=?, images=?, featured=?, is_active=? WHERE id=?`,
    [d.category_id ?? null, d.name, d.description, d.price, d.compare_price ?? null, d.stock, d.image_url, JSON.stringify(d.images), d.featured ? 1 : 0, d.is_active ? 1 : 0, numId(params.id)]);
  return r.affectedRows ? ok({ success: true }) : fail('Product not found', 404);
});

/** Quick inventory update. */
export const PATCH = handler(async (req, { params }) => {
  await requireAdmin();
  const { stock } = z.object({ stock: z.coerce.number().int().min(0).max(1_000_000) }).parse(await req.json());
  await exec('UPDATE products SET stock = ? WHERE id = ?', [stock, numId(params.id)]);
  return ok({ success: true });
});

export const DELETE = handler(async (_req, { params }) => {
  await requireAdmin();
  const r = await exec('DELETE FROM products WHERE id = ?', [numId(params.id)]);
  return r.affectedRows ? ok({ success: true }) : fail('Product not found', 404);
});
