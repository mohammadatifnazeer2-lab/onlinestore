import { handler, ok, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';
import { addressSchema } from '@/lib/validators';

export const GET = handler(async () => {
  const u = await requireUser();
  return ok({ items: await query('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', [u.id]) });
});

export const POST = handler(async (req) => {
  const u = await requireUser();
  const a = addressSchema.parse(await req.json());
  if (a.is_default) await exec('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [u.id]);
  const r = await exec(
    'INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country, is_default) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    [u.id, a.label, a.full_name, a.phone, a.line1, a.line2 || null, a.city, a.state || null, a.postal_code, a.country, a.is_default ? 1 : 0]);
  return ok({ id: r.insertId }, 201);
});
