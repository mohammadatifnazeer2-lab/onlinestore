import { handler, ok, requireAdmin } from '@/lib/api';
import { exec, query } from '@/lib/db';
import { categorySchema } from '@/lib/validators';
import { slugify } from '@/lib/utils';

export const POST = handler(async (req) => {
  await requireAdmin();
  const d = categorySchema.parse(await req.json());
  let slug = slugify(d.name) || 'category';
  if ((await query('SELECT id FROM categories WHERE slug = ?', [slug])).length) slug += '-' + Date.now().toString(36);
  const r = await exec('INSERT INTO categories (name, slug, description, image_url) VALUES (?,?,?,?)', [d.name, slug, d.description || null, d.image_url || null]);
  return ok({ id: r.insertId }, 201);
});
