import { handler, ok } from '@/lib/api';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

export const GET = handler(async () => {
  const s = await getSession();
  if (!s) return ok({ user: null });
  const [user] = await query('SELECT id, name, email, phone, role FROM users WHERE id = ?', [s.id]);
  return ok({ user: user || null });
});
