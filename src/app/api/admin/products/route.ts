import { handler, ok, requireAdmin } from '@/lib/api';
import { exec, query } from '@/lib/db';
import { listProducts } from '@/lib/products';
import { productSchema } from '@/lib/validators';
import { slugify } from '@/lib/utils';

export const GET = handler(async (req) => {
  await requireAdmin();
  return ok(await listProducts({ limit: '60', ...Object.fromEntries(req.nextUrl.searchParams) }, true));
});

export const POST = handler(async (req) => {
  await requireAdmin();
  const d = productSchema.parse(await req.json());
  let slug = slugify(d.name) || 'product';
  if ((await query('SELECT id FROM products WHERE slug = ?', [slug])).length) slug += '-' + Date.now().toString(36);
  const r = await exec(
    `INSERT INTO products (category_id, name, slug, description, price, compare_price, stock, image_url, images, featured, is_active)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [d.category_id ?? null, d.name, slug, d.description, d.price, d.compare_price ?? null, d.stock, d.image_url, JSON.stringify(d.images), d.featured ? 1 : 0, d.is_active ? 1 : 0]);
  return ok({ id: r.insertId, slug }, 201);
});
