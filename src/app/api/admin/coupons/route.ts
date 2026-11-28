import { handler, ok, requireAdmin } from '@/lib/api';
import { exec, query } from '@/lib/db';
import { couponSchema } from '@/lib/validators';

export const GET = handler(async () => {
  await requireAdmin();
  return ok({ items: await query('SELECT * FROM coupons ORDER BY id DESC') });
});

export const POST = handler(async (req) => {
  await requireAdmin();
  const d = couponSchema.parse(await req.json());
  const r = await exec('INSERT INTO coupons (code, type, value, min_order, max_uses, expires_at, active) VALUES (?,?,?,?,?,?,?)',
    [d.code, d.type, d.value, d.min_order, d.max_uses ?? null, d.expires_at || null, d.active ? 1 : 0]);
  return ok({ id: r.insertId }, 201);
});
