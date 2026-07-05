import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-for-ngo-erp');
const SESSION_COOKIE = 'token';

const PUBLIC_PATHS = ['/login', '/api/login', '/api/logout', '/api/auth/refresh', '/api/setup/companies'];

async function isTokenValid(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, SECRET_KEY);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get(SESSION_COOKIE)?.value || '';

  // پبلک راستوں کے لیے کوئی چیک نہیں
  const isPublicPath = PUBLIC_PATHS.some(p => path === p || path.startsWith(p + '/'));

  if (isPublicPath) {
    // اگر یوزر لاگ ان ہے اور /login پر جانے کی کوشش کر رہا ہے
    if (path === '/login' && token) {
      const isValid = await isTokenValid(token);
      if (isValid) {
        return NextResponse.redirect(new URL('/dashboard', request.nextUrl));
      }
    }
    return NextResponse.next();
  }

  // ٹوکن چیک کریں — اگر غائب یا میعاد ختم ہو گئی ہو
  const isValid = token ? await isTokenValid(token) : false;

  if (!isValid) {
    // 1. اصل مطلوبہ یو آر ایل کو کوارے سٹرنگ میں بھیجیں (صفحات کے لیے)
    if (!path.startsWith('/api/')) {
      const loginUrl = new URL('/login', request.nextUrl);
      loginUrl.searchParams.set('redirect', path + request.nextUrl.search);
      return NextResponse.redirect(loginUrl);
    }
    // 2. API روٹس کے لیے 401
    return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/donors/:path*',
    '/donees/:path*',
    '/donations/:path*',
    '/vouchers/:path*',
    '/setup/:path*',
    '/analytics/:path*',
    '/hrm/:path*',
    '/crm/:path*',
    '/administration/:path*',
    '/database/:path*',
    '/reports/:path*',
    '/api/:path*',
    '/login',
  ],
};
