import { handler, ok, fail, requireAdmin, numId } from '@/lib/api';
import { exec } from '@/lib/db';
import { categorySchema } from '@/lib/validators';

export const PUT = handler(async (req, { params }) => {
  await requireAdmin();
  const d = categorySchema.parse(await req.json());
  const r = await exec('UPDATE categories SET name=?, description=?, image_url=? WHERE id=?', [d.name, d.description || null, d.image_url || null, numId(params.id)]);
  return r.affectedRows ? ok({ success: true }) : fail('Category not found', 404);
});

export const DELETE = handler(async (_req, { params }) => {
  await requireAdmin();
  const r = await exec('DELETE FROM categories WHERE id = ?', [numId(params.id)]);
  return r.affectedRows ? ok({ success: true }) : fail('Category not found', 404);
});
