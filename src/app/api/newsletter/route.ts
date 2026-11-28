import { z } from 'zod';
import { handler, ok } from '@/lib/api';
import { exec } from '@/lib/db';

export const POST = handler(async (req) => {
  const { email } = z.object({ email: z.string().trim().toLowerCase().email('Please enter a valid email') }).parse(await req.json());
  await exec('INSERT IGNORE INTO newsletter (email) VALUES (?)', [email]);
  return ok({ success: true });
});
