import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { handler, ok, fail } from '@/lib/api';
import { query, exec } from '@/lib/db';
import { signToken, setAuthCookie } from '@/lib/auth';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().toLowerCase().email('Please enter a valid email').max(190),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password is too long'),
});

export const POST = handler(async (req) => {
  const d = schema.parse(await req.json());
  if ((await query('SELECT id FROM users WHERE email = ?', [d.email])).length)
    return fail('An account with this email already exists', 409);
  const hash = await bcrypt.hash(d.password, 12);
  const r = await exec('INSERT INTO users (name, email, phone, password_hash) VALUES (?,?,?,?)', [d.name, d.email, d.phone || null, hash]);
  const user = { id: r.insertId, name: d.name, email: d.email, phone: d.phone || null, role: 'customer' as const };
  setAuthCookie(await signToken(user));
  return ok({ user }, 201);
});
