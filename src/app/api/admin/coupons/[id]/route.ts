import { handler, ok, fail, requireAdmin, numId } from '@/lib/api';
import { exec } from '@/lib/db';
import { couponSchema } from '@/lib/validators';

export const PUT = handler(async (req, { params }) => {
  await requireAdmin();
  const d = couponSchema.parse(await req.json());
  const r = await exec('UPDATE coupons SET code=?, type=?, value=?, min_order=?, max_uses=?, expires_at=?, active=? WHERE id=?',
    [d.code, d.type, d.value, d.min_order, d.max_uses ?? null, d.expires_at || null, d.active ? 1 : 0, numId(params.id)]);
  return r.affectedRows ? ok({ success: true }) : fail('Coupon not found', 404);
});

export const DELETE = handler(async (_req, { params }) => {
  await requireAdmin();
  const r = await exec('DELETE FROM coupons WHERE id = ?', [numId(params.id)]);
  return r.affectedRows ? ok({ success: true }) : fail('Coupon not found', 404);
});
