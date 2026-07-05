// File Path: src/app/api/(erp_system)/donations/receipts/[id]/route.ts

import { NextResponse } from 'next/server';
import prisma from '../../../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const receipt = await prisma.donation.findUnique({
      where: { id: id },
      include: {
        donor: true,
        createdBy: true,
        journalEntries: true, 
        details: {
          include: {
            donee: true,
            costCenter: true,
          }
        },
        schedules: true
      }
    });

    if (!receipt) return NextResponse.json({ error: 'رسید کا ریکارڈ نہیں ملا' }, { status: 404 });
    return NextResponse.json(receipt);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action } = body;

    // ✨ Auto Update Line and Voucher ✨
    if (action === 'UPDATE_DETAIL_LINE') {
      const { detailId, amount, category } = body;
      
      await prisma.donationDetail.update({
        where: { id: detailId },
        data: { amount: Number(amount), category }
      });

      // Recalculate Master Total
      const allDetails = await prisma.donationDetail.findMany({ where: { donationId: id } });
      const newTotal = allDetails.reduce((sum, d) => sum + Number(d.amount), 0);
      
      await prisma.donation.update({
        where: { id },
        data: { totalAmount: newTotal }
      });

      // Auto Update Voucher
      const journalEntry = await prisma.journalEntry.findFirst({
        where: { donationId: id }
      });

      if (journalEntry) {
        await prisma.journalEntry.update({
          where: { id: journalEntry.id },
          data: { totalDebit: newTotal, totalCredit: newTotal }
        });
      }

      return NextResponse.json({ success: true, message: 'تفصیل اور واؤچر اپ ڈیٹ ہو گئے' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}