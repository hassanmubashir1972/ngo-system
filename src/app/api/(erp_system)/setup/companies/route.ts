import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

// تمام کمپنیاں لانے کے لیے (List)
export async function GET() {
  try {
    const companies = await prisma.company.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(companies);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// نئی کمپنی بنانے کے لیے (Create)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // چیک کریں کہ کہیں اس کوڈ کی کمپنی پہلے سے تو نہیں ہے
    const existingCompany = await prisma.company.findUnique({
      where: { code: body.code.toUpperCase() }
    });

    if (existingCompany) {
      return NextResponse.json({ error: 'یہ کمپنی کوڈ پہلے سے موجود ہے!' }, { status: 400 });
    }

    const newCompany = await prisma.company.create({
      data: {
        code: body.code.toUpperCase(),
        name: body.name,
        email: body.email || null,
        phone: body.phone || null,
        address: body.address || null,
        website: body.website || null,
        isActive: true,
      },
    });

    return NextResponse.json(newCompany, { status: 201 });
  } catch (error: any) {
    console.error("Company Creation Error:", error);
    return NextResponse.json({ error: error.message || 'کمپنی محفوظ کرنے میں مسئلہ پیش آیا' }, { status: 500 });
  }
}