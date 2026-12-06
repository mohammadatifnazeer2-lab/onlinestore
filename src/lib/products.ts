import { query } from './db';
import type { Product } from './types';

const SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

export const normProduct = (r: any): Product => ({
  ...r,
  images: typeof r.images === 'string' ? JSON.parse(r.images) : Array.isArray(r.images) ? r.images : [],
  rating_avg: Number(r.rating_avg),
});

export type ListParams = {
  q?: string; category?: string; min?: string; max?: string; sort?: string; page?: string; limit?: string;
  featured?: string; inStock?: string; rating?: string; deals?: string;
};

const SORTS: Record<string, string> = {
  newest: 'p.created_at DESC, p.id DESC',
  price_asc: 'p.price ASC, p.id ASC',
  price_desc: 'p.price DESC, p.id ASC',
  rating: 'p.rating_avg DESC, p.rating_count DESC, p.id ASC',
  name: 'p.name ASC',
  discount: '((p.compare_price - p.price) / NULLIF(p.compare_price, 0)) DESC NULLS LAST, p.id ASC',
};

/** Escapes LIKE wildcards so a search for "50%" matches literally. */
const likeEscape = (s: string) => s.replace(/[\\%_]/g, (m) => '\\' + m);

export async function listProducts(sp: ListParams, includeInactive = false) {
  const where: string[] = [];
  const params: any[] = [];
  if (!includeInactive) where.push('p.is_active = 1');
  if (sp.q) {
    const l = `%${likeEscape(sp.q.slice(0, 100))}%`;
    where.push('(p.name ILIKE ? OR p.description ILIKE ? OR c.name ILIKE ?)');
    params.push(l, l, l);
  }
  if (sp.category) { where.push('c.slug = ?'); params.push(sp.category); }
  if (sp.min && !isNaN(+sp.min)) { where.push('p.price >= ?'); params.push(+sp.min); }
  if (sp.max && !isNaN(+sp.max)) { where.push('p.price <= ?'); params.push(+sp.max); }
  if (sp.featured === '1') where.push('p.featured = 1');
  if (sp.inStock === '1') where.push('p.stock > 0');
  if (sp.deals === '1') where.push('p.compare_price IS NOT NULL AND p.compare_price > p.price');
  if (sp.rating && !isNaN(+sp.rating)) { where.push('p.rating_avg >= ?'); params.push(+sp.rating); }

  const page = Math.max(1, parseInt(sp.page || '1') || 1);
  const limit = Math.min(60, Math.max(1, parseInt(sp.limit || '12') || 12));
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const [{ total }] = await query(
    `SELECT COUNT(*) AS total FROM products p LEFT JOIN categories c ON c.id = p.category_id ${w}`, params);
  const rows = await query(
    `${SELECT} ${w} ORDER BY ${SORTS[sp.sort || ''] || SORTS.newest} LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]);
  return { items: rows.map(normProduct), total: Number(total), page, pages: Math.max(1, Math.ceil(total / limit)), limit };
}

export async function getProductBySlug(slug: string) {
  const r = await query(`${SELECT} WHERE p.slug = ? AND p.is_active = 1`, [slug]);
  return r[0] ? normProduct(r[0]) : null;
}

export async function getRelated(p: Product) {
  const r = await query(
    `${SELECT} WHERE p.is_active = 1 AND p.id <> ? AND p.category_id IS NOT DISTINCT FROM ? ORDER BY p.rating_avg DESC, p.id DESC LIMIT 4`,
    [p.id, p.category_id]);
  return r.map(normProduct);
}

export async function getReviews(productId: number) {
  return query(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.name FROM reviews r
     JOIN users u ON u.id = r.user_id WHERE r.product_id = ? ORDER BY r.created_at DESC LIMIT 50`, [productId]);
}

export async function getCategories() {
  return query(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS product_count
     FROM categories c ORDER BY c.name`);
}
