import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const COOKIE = 'token';
const MAX_AGE = 60 * 60 * 24 * 7;

const secret = () => {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error('JWT_SECRET must be set (16+ characters) in .env');
  return new TextEncoder().encode(s);
};

export type Session = { id: number; role: 'customer' | 'admin'; name: string; email: string };

export async function signToken(u: Session) {
  return new SignJWT({ role: u.role, name: u.name, email: u.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(u.id))
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: Number(payload.sub), role: payload.role as Session['role'], name: String(payload.name), email: String(payload.email) };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const t = cookies().get(COOKIE)?.value;
  return t ? verifyToken(t) : null;
}

export function setAuthCookie(token: string) {
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export function clearAuthCookie() {
  cookies().set(COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}
