import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { handler, ok, fail, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';

const schema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(72),
});

export const PATCH = handler(async (req) => {
  const s = await requireUser();
  const d = schema.parse(await req.json());
  const [u] = await query('SELECT password_hash FROM users WHERE id = ?', [s.id]);
  if (!u || !(await bcrypt.compare(d.currentPassword, u.password_hash))) return fail('Current password is incorrect', 400);
  await exec('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(d.newPassword, 12), s.id]);
  return ok({ success: true });
});
