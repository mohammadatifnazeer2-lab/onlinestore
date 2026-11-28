import { handler, ok, requireAdmin } from '@/lib/api';
import { query } from '@/lib/db';

export const GET = handler(async () => {
  await requireAdmin();
  const items = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at, COUNT(o.id) AS orders,
       COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.total END), 0) AS spent
     FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id ORDER BY u.id DESC`);
  return ok({ items });
});
