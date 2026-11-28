import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getSession } from './auth';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function requireUser() {
  const s = await getSession();
  if (!s) throw new HttpError(401, 'Please log in to continue');
  return s;
}
export async function requireAdmin() {
  const s = await requireUser();
  if (s.role !== 'admin') throw new HttpError(403, 'Admin access required');
  return s;
}

type Ctx = { params: Record<string, string> };

/** Wraps a route handler with consistent error handling (validation, auth, unexpected). */
export const handler =
  (fn: (req: NextRequest, ctx: Ctx) => Promise<Response>) =>
  async (req: NextRequest, ctx: Ctx) => {
    try {
      return await fn(req, ctx);
    } catch (e: any) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      if (e instanceof ZodError) return fail(e.issues[0]?.message || 'Invalid input', 422);
      if (e instanceof SyntaxError) return fail('Invalid request body', 400);
      if (e?.code === 'ER_DUP_ENTRY') return fail('That value already exists', 409);
      console.error('[API ERROR]', e);
      return fail('Something went wrong. Please try again.', 500);
    }
  };

export const numId = (v: string) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(400, 'Invalid id');
  return n;
};
