import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { handler, ok, fail } from '@/lib/api';
import { query } from '@/lib/db';
import { signToken, setAuthCookie } from '@/lib/auth';

const schema = z.object({ email: z.string().trim().toLowerCase().email('Please enter a valid email'), password: z.string().min(1, 'Please enter your password') });

// Simple in-memory brute-force protection (use Redis or similar when running multiple instances)
const attempts = new Map<string, { n: number; t: number }>();
const WINDOW = 15 * 60 * 1000;
const tooMany = (key: string) => {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || now - a.t > WINDOW) { attempts.set(key, { n: 1, t: now }); return false; }
  a.n++;
  return a.n > 8;
};
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

export const POST = handler(async (req) => {
  const d = schema.parse(await req.json());
  const key = `${req.headers.get('x-forwarded-for') || 'local'}:${d.email}`;
  if (tooMany(key)) return fail('Too many attempts. Please try again in 15 minutes.', 429);
  const [u] = await query('SELECT id, name, email, phone, role, password_hash FROM users WHERE email = ?', [d.email]);
  const valid = await bcrypt.compare(d.password, u ? u.password_hash : DUMMY_HASH); // constant-ish time either way
  if (!u || !valid) return fail('Incorrect email or password', 401);
  attempts.delete(key);
  const user = { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role };
  setAuthCookie(await signToken(user));
  return ok({ user });
});
