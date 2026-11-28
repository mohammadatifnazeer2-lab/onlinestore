import { handler, ok, requireAdmin } from '@/lib/api';
import { query } from '@/lib/db';

export const GET = handler(async () => {
  await requireAdmin();
  const [[totals], daily, top, low, byStatus, recent] = await Promise.all([
    query(`SELECT
      (SELECT COALESCE(SUM(total),0) FROM orders WHERE status <> 'cancelled') AS revenue,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending,
      (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
      (SELECT COUNT(*) FROM products WHERE is_active = 1) AS products`),
    query(`SELECT DATE(created_at) AS d, COUNT(*) AS orders, SUM(total) AS revenue FROM orders
      WHERE status <> 'cancelled' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) GROUP BY DATE(created_at)`),
    query(`SELECT oi.name, SUM(oi.quantity) AS sold, SUM(oi.quantity * oi.price) AS revenue FROM order_items oi
      JOIN orders o ON o.id = oi.order_id WHERE o.status <> 'cancelled' GROUP BY oi.name ORDER BY sold DESC LIMIT 5`),
    query('SELECT id, name, stock FROM products WHERE stock <= 5 AND is_active = 1 ORDER BY stock ASC LIMIT 8'),
    query('SELECT status, COUNT(*) AS n FROM orders GROUP BY status'),
    query(`SELECT o.id, o.total, o.status, o.created_at, u.name FROM orders o LEFT JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 6`),
  ]);
  // Fill in days without orders so the chart always shows 14 bars
  const map = new Map<string, any>(daily.map((r: any) => [String(r.d).slice(0, 10), r]));
  const days = Array.from({ length: 14 }, (_, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (13 - i));
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const r = map.get(key);
    return { date: key, orders: r ? Number(r.orders) : 0, revenue: r ? Number(r.revenue) : 0 };
  });
  return ok({ totals, days, top, low, byStatus, recent });
});
