import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // پبلک راستے (یہاں ہم نے '/api/setup/companies' کو بھی شامل کر دیا ہے تاکہ لاگ ان پیج پر کمپنیوں کی لسٹ آ سکے)
  const isPublicPath = path === '/login' || path === '/api/login' || path === '/api/setup/companies';

  // براؤزر کی کوکیز سے لاگ ان ٹوکن (JWT) حاصل کریں
  const token = request.cookies.get('token')?.value || '';

  // 1. اگر ٹوکن موجود ہے اور یوزر دوبارہ لاگ ان پیج پر جانے کی کوشش کرے تو اسے ڈیش بورڈ پر بھیج دیں
  if (path === '/login' && token) {
    return NextResponse.redirect(new URL('/', request.nextUrl));
  }

  // 2. اگر ٹوکن نہیں ہے اور یوزر کسی محفوظ (Protected) پیج پر جانے کی کوشش کرے
  if (!isPublicPath && !token) {
    // اگر وہ کوئی بیک اینڈ API کال کر رہا ہے تو 401 Unauthorized کا ایرر دیں
    if (path.startsWith('/api/')) {
        return NextResponse.json({ error: 'غیر مجاز رسائی (Unauthorized Access)' }, { status: 401 });
    }
    // اگر وہ کوئی فرنٹ اینڈ پیج کھول رہا ہے تو اسے لاگ ان پیج پر ری ڈائریکٹ کریں
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }

  return NextResponse.next();
}

// یہ بتاتا ہے کہ یہ سیکیورٹی چیک کن کن لنکس پر چلے گا
export const config = {
  matcher: [
    '/',
    '/donors/:path*',
    '/donees/:path*',
    '/donations/:path*',
    '/vouchers/:path*',
    '/setup/:path*',
    '/api/:path*',
    '/login'
  ]
};