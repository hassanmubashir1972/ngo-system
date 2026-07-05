import { NextResponse } from 'next/server';
import { createToken, verifyToken, getTokenCookieOptions } from '../../../../lib/auth';

export async function POST(request: Request) {
  try {
    const tokenCookie = request.headers.get('cookie')
      ?.split('; ')
      .find(c => c.startsWith('token='));

    if (!tokenCookie) {
      return NextResponse.json({ error: 'No session' }, { status: 401 });
    }

    const token = tokenCookie.split('=')[1];
    const payload = await verifyToken(token);

    if (!payload) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
    }

    // Issue a new token with the same payload but fresh expiry
    const maxAge = payload.rememberMe
      ? 30 * 24 * 60 * 60  // 30 days
      : 12 * 60 * 60;       // 12 hours

    const newToken = await createToken(payload, maxAge);
    const response = NextResponse.json({
      user: {
        id: payload.userId,
        email: payload.email,
        role: payload.role,
        companyId: payload.companyId,
      },
    });

    response.cookies.set('token', newToken, getTokenCookieOptions(maxAge));

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: 'Refresh failed' }, { status: 500 });
  }
}
