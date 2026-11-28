import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('token')?.value;
  let role: string | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET || ''));
      role = String(payload.role);
    } catch {}
  }
  const isApi = pathname.startsWith('/api/');
  if (!role) {
    if (isApi) return NextResponse.json({ error: 'Please log in to continue' }, { status: 401 });
    const url = new URL('/login', req.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  if ((pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) && role !== 'admin') {
    return isApi ? NextResponse.json({ error: 'Admin access required' }, { status: 403 }) : NextResponse.redirect(new URL('/', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*', '/checkout/:path*', '/admin/:path*', '/api/admin/:path*'],
};
