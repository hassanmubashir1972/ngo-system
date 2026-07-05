// File Path: src/app/api/(erp_system)/donations/receipts/route.ts

import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db'; 

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const receipts = await prisma.donation.findMany({
      include: { donor: true },
      orderBy: { receivedDate: 'desc' }
    });
    return NextResponse.json(receipts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { master, details, schedules } = body;

    const count = await prisma.donation.count();
    const receiptNo = `REC-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(count + 1).padStart(4, '0')}`;

    const adminUser = await prisma.user.findFirst({ where: { role: { code: 'ADMIN' } } });
    if (!adminUser) throw new Error("Admin user not found.");

    const newDonation = await prisma.$transaction(async (prismaTx: any) => {
      
      const donation = await prismaTx.donation.create({
        data: {
          donationNo: receiptNo,
          donorId: master.donorId,
          totalAmount: master.totalAmount,
          receivedDate: new Date(master.receivedDate),
          paymentMethod: master.paymentMethod,
          referenceNo: master.referenceNo,
          createdById: adminUser.id,
          status: 'RECEIVED'
        }
      });

      for (const detail of details) {
        const createdDetail = await prismaTx.donationDetail.create({
          data: {
            donationId: donation.id,
            amount: Number(detail.amount),
            doneeId: detail.doneeId || null,
            category: detail.category,
            costCenterId: detail.costCenterId || null,
            periodMonths: Number(detail.periodMonths),
            startingMonth: Number(detail.startingMonth),
            startingYear: Number(detail.startingYear),
          }
        });

        const detailSchedules = schedules.filter((s: any) => s.detailLineId === detail.id);

        if (detailSchedules.length > 0) {
          await prismaTx.donationSchedule.createMany({
            data: detailSchedules.map((sch: any) => ({
              donationId: donation.id, 
              donationDetailId: createdDetail.id, 
              amount: Number(sch.amount),
              targetMonth: Number(sch.targetMonth),
              targetYear: Number(sch.targetYear),
              isDisbursed: false
            }))
          });
        }
      }

      // ✨ Auto Generate Receipt Voucher (CRV/BRV) ✨
      const jeCount = await prismaTx.journalEntry.count();
      const prefix = master.paymentMethod === 'CASH' ? 'CRV' : 'BRV'; 
      const entryNo = `${prefix}-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(jeCount + 1).padStart(4, '0')}`;

      await prismaTx.journalEntry.create({
        data: {
          entryNo,
          date: new Date(master.receivedDate),
          description: `Donation Received - Receipt Ref: ${receiptNo}`,
          reference: master.referenceNo,
          entryType: 'Donation Receipt',
          totalDebit: master.totalAmount,
          totalCredit: master.totalAmount,
          status: 'APPROVED',
          createdById: adminUser.id,
          donationId: donation.id, // Linking Voucher to Donation
        }
      });

      return donation;
    });

    return NextResponse.json({ message: "Receipt Saved Successfully", data: newDonation }, { status: 201 });

  } catch (error: any) {
    console.error("Error saving donation receipt:", error);
    return NextResponse.json({ error: error.message || 'رسید محفوظ کرنے میں مسئلہ پیش آیا' }, { status: 500 });
  }
}