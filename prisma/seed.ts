import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

// Prisma 7 کنکشن سیٹ اپ
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ... (باقی کا main فنکشن کا کوڈ ویسے ہی رہے گا)
async function main() {
  console.log('🌱 Seeding Chart of Accounts and Cost Centers...');

  // ════════════════════════════════════════════════════════════════
  // 1. SEED COST CENTERS (لاگتی مراکز / پراجیکٹس)
  // ════════════════════════════════════════════════════════════════
  
  const ccAdmin = await prisma.costCenter.upsert({
    where: { code: 'CC-100' },
    update: {},
    create: { code: 'CC-100', name: 'Head Office & Administration', nameUrdu: 'مرکزی دفتر اور انتظامیہ' }
  });

  const ccWelfare = await prisma.costCenter.upsert({
    where: { code: 'CC-200' },
    update: {},
    create: { code: 'CC-200', name: 'Welfare Projects', nameUrdu: 'فلاحی پراجیکٹس' }
  });

  const costCenters = [
    { code: 'CC-201', name: 'Maan Ghar Old Home', nameUrdu: 'ماں گھر اولڈ ہوم', parentId: ccWelfare.id },
    { code: 'CC-202', name: 'Medical Relief Scheme', nameUrdu: 'طبی امداد کا منصوبہ', parentId: ccWelfare.id },
    { code: 'CC-203', name: 'Marriage Support Project', nameUrdu: 'شادی فنڈ منصوبہ', parentId: ccWelfare.id },
    { code: 'CC-204', name: 'Ration & Food Distribution', nameUrdu: 'راشن اور خوراک کی تقسیم', parentId: ccWelfare.id },
  ];

  for (const cc of costCenters) {
    await prisma.costCenter.upsert({
      where: { code: cc.code },
      update: {},
      create: cc
    });
  }
  console.log('✅ Cost Centers seeded successfully.');

  // ════════════════════════════════════════════════════════════════
  // 2. SEED CHART OF ACCOUNTS (شجرہِ حسابات)
  // ════════════════════════════════════════════════════════════════
  
  // --- LEVEL 1: MAIN HEADS ---
  const assetHead = await prisma.account.upsert({
    where: { code: '1000' }, update: {},
    create: { code: '1000', name: 'Assets', nameUrdu: 'اثاثہ جات', type: 'ASSET' as any, isSystemAccount: true }
  });

  const liabilityHead = await prisma.account.upsert({
    where: { code: '2000' }, update: {},
    create: { code: '2000', name: 'Liabilities', nameUrdu: 'واجبات', type: 'LIABILITY' as any, isSystemAccount: true }
  });

  const equityHead = await prisma.account.upsert({
    where: { code: '3000' }, update: {},
    create: { code: '3000', name: 'Equity & Funds', nameUrdu: 'سرمایہ اور فنڈز', type: 'EQUITY' as any, isSystemAccount: true }
  });

  const revenueHead = await prisma.account.upsert({
    where: { code: '4000' }, update: {},
    create: { code: '4000', name: 'Income / Revenue', nameUrdu: 'آمدنی اور عطیات', type: 'INCOME' as any, isSystemAccount: true }
  });

  const expenseHead = await prisma.account.upsert({
    where: { code: '5000' }, update: {},
    create: { code: '5000', name: 'Expenses / Outflows', nameUrdu: 'اخراجات اور امداد', type: 'EXPENSE' as any, isSystemAccount: true }
  });

  // --- LEVEL 2 & 3: SUB ACCOUNTS ---
  const accountsData = [
    // 1. ASSETS
    { code: '1100', name: 'Current Assets', nameUrdu: 'موجودہ اثاثے', type: 'ASSET' as any, parentId: assetHead.id },
    { code: '1110', name: 'Cash in Hand', nameUrdu: 'کیش ان ہینڈ', type: 'ASSET' as any, parentId: '1100' },
    { code: '1120', name: 'Bank Accounts', nameUrdu: 'بینک اکاؤنٹس', type: 'ASSET' as any, parentId: '1100' },
    { code: '1121', name: 'Meezan Bank - Zakat A/C', nameUrdu: 'میزان بینک - زکوٰۃ اکاؤنٹ', type: 'ASSET' as any, parentId: '1120' },
    { code: '1122', name: 'HBL - General Donation A/C', nameUrdu: 'ایچ بی ایل - عام عطیات اکاؤنٹ', type: 'ASSET' as any, parentId: '1120' },

    // 2. LIABILITIES
    { code: '2100', name: 'Current Liabilities', nameUrdu: 'موجودہ واجبات', type: 'LIABILITY' as any, parentId: liabilityHead.id },
    { code: '2110', name: 'Accounts Payable', nameUrdu: 'واجب الادا حسابات', type: 'LIABILITY' as any, parentId: '2100' },

    // 3. EQUITY & FUNDS
    { code: '3100', name: 'Restricted Funds Capital', nameUrdu: 'مخصوص فنڈز کا سرمایہ', type: 'EQUITY' as any, parentId: equityHead.id },
    { code: '3110', name: 'Zakat Fund Balance', nameUrdu: 'زکوٰۃ فنڈ بیلنس', type: 'EQUITY' as any, parentId: '3100' },
    { code: '3120', name: 'Sadqah Fund Balance', nameUrdu: 'صدقہ فنڈ بیلنس', type: 'EQUITY' as any, parentId: '3100' },
    { code: '3200', name: 'Unrestricted Funds Capital', nameUrdu: 'عام فنڈز کا سرمایہ', type: 'EQUITY' as any, parentId: equityHead.id },
    { code: '3210', name: 'General Fund Balance', nameUrdu: 'عام فنڈ بیلنس', type: 'EQUITY' as any, parentId: '3200' },

    // 4. REVENUE / INCOME
    { code: '4100', name: 'Donations & Receipts', nameUrdu: 'عطیات اور وصولیاں', type: 'INCOME' as any, parentId: revenueHead.id },
    { code: '4110', name: 'General Donations', nameUrdu: 'عام عطیات', type: 'INCOME' as any, parentId: '4100' },
    { code: '4120', name: 'Zakat Inflows', nameUrdu: 'زکوٰۃ آمدنی', type: 'INCOME' as any, parentId: '4100' },
    { code: '4130', name: 'Sadqah Receipts', nameUrdu: 'صدقات وصولی', type: 'INCOME' as any, parentId: '4100' },
    { code: '4140', name: 'Fitrana Receipts', nameUrdu: 'فطرانہ وصولی', type: 'INCOME' as any, parentId: '4100' },

    // 5. EXPENSES / OUTFLOWS
    { code: '5100', name: 'Direct Welfare Disbursements', nameUrdu: 'مستحقین پر براہِ راست خرچ', type: 'EXPENSE' as any, parentId: expenseHead.id },
    { code: '5110', name: 'Medical Support Expense', nameUrdu: 'طبی امداد کا خرچ', type: 'EXPENSE' as any, parentId: '5100' },
    { code: '5120', name: 'Marriage Support Expense', nameUrdu: 'شادی فنڈ کا خرچ', type: 'EXPENSE' as any, parentId: '5100' },
    { code: '5130', name: 'Ration & Food Expense', nameUrdu: 'راشن اور خوراک کا خرچ', type: 'EXPENSE' as any, parentId: '5100' },
    { code: '5140', name: 'Maan Ghar Care Expense', nameUrdu: 'ماں گھر رہائشی اخراجات', type: 'EXPENSE' as any, parentId: '5100' },
    
    { code: '5200', name: 'Administrative Expenses', nameUrdu: 'انتظامی اخراجات', type: 'EXPENSE' as any, parentId: expenseHead.id },
    { code: '5210', name: 'Salaries & Allowances', nameUrdu: 'تنخواہیں اور مراعات', type: 'EXPENSE' as any, parentId: '5200' },
    { code: '5220', name: 'Office Utilities (Electricity/Water)', nameUrdu: 'دفتر کے بل (بجلی/پانی)', type: 'EXPENSE' as any, parentId: '5200' },
  ];

  for (const acc of accountsData) {
    // دوسرے ایرر کا حل: ہم نے یہاں سختی سے ٹائپ string | null کر دی ہے
    let finalParentId: string | null = acc.parentId || null;
    
    if (acc.parentId && !acc.parentId.match(/^[a-z0-9]{25}$/i)) {
      const parentAcc = await prisma.account.findUnique({ where: { code: acc.parentId } });
      finalParentId = parentAcc ? parentAcc.id : null;
    }

    await prisma.account.upsert({
      where: { code: acc.code },
      update: {},
      create: {
        code: acc.code,
        name: acc.name,
        nameUrdu: acc.nameUrdu,
        type: acc.type as any,
        parentId: finalParentId,
        openingBalance: 0,
        currentBalance: 0
      }
    });
  }

  console.log('✅ Chart of Accounts seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });