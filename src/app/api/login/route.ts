import { NextResponse } from 'next/server';
import prisma from '../../../lib/db';
import bcrypt from 'bcryptjs';
import { createToken, getTokenCookieOptions } from '../../../lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password, companyId, rememberMe } = await request.json();

    // 1. صارف کو تلاش کریں
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'ای میل یا پاس ورڈ غلط ہے' }, { status: 401 });
    }

    // 2. پاس ورڈ چیک کریں
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'ای میل یا پاس ورڈ غلط ہے' }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: 'آپ کا اکاؤنٹ غیر فعال ہے' }, { status: 403 });
    }

    // 3. کمپنی چیک کریں
    const finalCompanyId = user.companyId || companyId;
    if (!finalCompanyId) {
       return NextResponse.json({ error: 'براہ کرم لاگ ان کے لیے کمپنی (برانچ) کا انتخاب کریں' }, { status: 400 });
    }

    // 4. میعاد کا تعین: Remember Me → 30 دن, ورنہ → 12 گھنٹے
    const maxAge = rememberMe
      ? 30 * 24 * 60 * 60  // 30 days
      : 12 * 60 * 60;       // 12 hours

    // 5. JWT ٹوکن بنائیں
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role?.code,
      companyId: finalCompanyId,
      rememberMe: !!rememberMe,
    }, maxAge);

    const response = NextResponse.json({
      message: 'لاگ ان کامیاب',
      user: { id: user.id, name: user.name, email: user.email, role: user.role?.name, companyId: finalCompanyId }
    }, { status: 200 });

    response.cookies.set('token', token, getTokenCookieOptions(maxAge));

    return response;

  } catch (error: any) {
    return NextResponse.json({ error: 'سرور کا مسئلہ: ' + error.message }, { status: 500 });
  }
}