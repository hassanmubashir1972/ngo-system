import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

// تمام واؤچرز لانے کے لیے (List)
export async function GET() {
  try {
    const vouchers = await prisma.journalEntry.findMany({
      include: {
        lines: {
          include: {
            account: true,
            costCenter: true,
            donor: true,
            donee: true,
          }
        },
        createdBy: true,
        company: true, // کمپنی کی تفصیلات بھی لائیں
        currency: true // کرنسی کی تفصیلات بھی لائیں
      },
      orderBy: { date: 'desc' },
    });
    return NextResponse.json(vouchers);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// نیا واؤچر بنانے کے لیے (Create)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // سیکیورٹی: چیک کریں کہ ڈیبٹ اور کریڈٹ برابر ہیں
    const totalDebit = body.lines.reduce((sum: number, line: any) => sum + Number(line.debitAmount || 0), 0);
    const totalCredit = body.lines.reduce((sum: number, line: any) => sum + Number(line.creditAmount || 0), 0);
    
    // اعشاریہ کے فرق سے بچنے کے لیے تھوڑی سی گنجائش (Tolerance) دیتے ہیں
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
       return NextResponse.json({ error: `ڈیبٹ (${totalDebit}) اور کریڈٹ (${totalCredit}) برابر نہیں ہیں!` }, { status: 400 });
    }

    // واؤچر نمبر جنریٹ کریں (مثال: JE-2026-10-0001)
    const count = await prisma.journalEntry.count();
    const entryNo = `JE-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(count + 1).padStart(4, '0')}`;

    // فی الحال ہم ایک ڈمی یوزر آئی ڈی استعمال کر رہے ہیں۔ 
    // جب سیشن مینجمنٹ مکمل ہو جائے گی، تو یہ لاگ ان یوزر سے آئے گی۔
    const adminUser = await prisma.user.findFirst({ where: { role: { code: 'ADMIN' } } });
    if (!adminUser) throw new Error("سسٹم میں کوئی ایڈمن یوزر موجود نہیں ہے، انٹری نہیں ہو سکتی۔");

    // ڈیفالٹ کمپنی اور کرنسی لانا (فی الحال پہلی کمپنی لے رہے ہیں)
    const defaultCompany = await prisma.company.findFirst();
    const defaultCurrency = await prisma.currency.findFirst({ where: { code: 'PKR' } });

    const newVoucher = await prisma.journalEntry.create({
      data: {
        entryNo: entryNo,
        date: new Date(body.date),
        description: body.description,
        reference: body.reference || null,
        entryType: body.entryType || 'General',
        totalDebit: totalDebit,
        totalCredit: totalCredit,
        createdById: adminUser.id, // یہاں ایکٹو یوزر کی آئی ڈی آئے گی
        companyId: defaultCompany?.id || null, // کمپنی آئی ڈی منسلک کریں
        currencyId: defaultCurrency?.id || null, // کرنسی آئی ڈی منسلک کریں
        lines: {
          create: body.lines.map((line: any) => ({
            accountId: line.accountId,
            costCenterId: line.costCenterId || null,
            donorId: line.donorId || null,
            doneeId: line.doneeId || null,
            debitAmount: Number(line.debitAmount || 0),
            creditAmount: Number(line.creditAmount || 0),
            companyId: defaultCompany?.id || null, // لائن لیول پر بھی کمپنی آئی ڈی
            narration: line.narration || null,
          }))
        }
      },
      include: { lines: true }
    });

    // اکاؤنٹ کے موجودہ بیلنس (currentBalance) کو اپڈیٹ کرنا (Optional but Recommended)
    // ہم اسے بعد میں ایک الگ پروسیس یا ٹریگر کے ذریعے بھی کر سکتے ہیں، فی الحال انٹری کروا دی ہے۔

    return NextResponse.json(newVoucher, { status: 201 });
  } catch (error: any) {
    console.error("Voucher Creation Error:", error);
    return NextResponse.json({ error: error.message || 'واؤچر محفوظ کرنے میں مسئلہ پیش آیا' }, { status: 500 });
  }
}