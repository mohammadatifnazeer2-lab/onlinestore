import { handler, ok, fail, requireUser, numId } from '@/lib/api';
import { exec } from '@/lib/db';
import { addressSchema } from '@/lib/validators';

export const PUT = handler(async (req, { params }) => {
  const u = await requireUser();
  const id = numId(params.id);
  const a = addressSchema.parse(await req.json());
  if (a.is_default) await exec('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [u.id]);
  const r = await exec(
    `UPDATE addresses SET label=?, full_name=?, phone=?, line1=?, line2=?, city=?, state=?, postal_code=?, country=?, is_default=?
     WHERE id = ? AND user_id = ?`,
    [a.label, a.full_name, a.phone, a.line1, a.line2 || null, a.city, a.state || null, a.postal_code, a.country, a.is_default ? 1 : 0, id, u.id]);
  return r.affectedRows ? ok({ success: true }) : fail('Address not found', 404);
});

export const DELETE = handler(async (_req, { params }) => {
  const u = await requireUser();
  const r = await exec('DELETE FROM addresses WHERE id = ? AND user_id = ?', [numId(params.id), u.id]);
  return r.affectedRows ? ok({ success: true }) : fail('Address not found', 404);
});
