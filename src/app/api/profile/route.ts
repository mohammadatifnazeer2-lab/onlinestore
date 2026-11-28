import { z } from 'zod';
import { handler, ok, requireUser } from '@/lib/api';
import { query, exec } from '@/lib/db';
import { signToken, setAuthCookie } from '@/lib/auth';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
});

export const PATCH = handler(async (req) => {
  const s = await requireUser();
  const d = schema.parse(await req.json());
  await exec('UPDATE users SET name = ?, phone = ? WHERE id = ?', [d.name, d.phone || null, s.id]);
  const [user] = await query('SELECT id, name, email, phone, role FROM users WHERE id = ?', [s.id]);
  setAuthCookie(await signToken(user));
  return ok({ user });
});
