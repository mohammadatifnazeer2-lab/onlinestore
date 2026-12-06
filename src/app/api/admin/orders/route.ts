import { handler, ok, requireAdmin } from '@/lib/api';
import { query } from '@/lib/db';

export const GET = handler(async (req) => {
  await requireAdmin();
  const sp = req.nextUrl.searchParams;
  const where: string[] = [];
  const params: any[] = [];
  if (sp.get('status')) { where.push('o.status = ?'); params.push(sp.get('status')); }
  if (sp.get('q')) {
    where.push('(o.id = ? OR o.ship_name ILIKE ? OR u.email ILIKE ?)');
    params.push(Number(sp.get('q')) || 0, `%${sp.get('q')}%`, `%${sp.get('q')}%`);
  }
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const items = await query(
    `SELECT o.id, o.status, o.payment_method, o.payment_status, o.payment_detail, o.total, o.created_at, o.ship_name, u.email
     FROM orders o LEFT JOIN users u ON u.id = o.user_id ${w} ORDER BY o.id DESC LIMIT 200`, params);
  return ok({ items });
});
