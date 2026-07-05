// File Path: src/app/api/(erp_system)/donations/disbursements/route.ts

import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const pendingSchedules = await prisma.donationSchedule.findMany({
      where: { isDisbursed: false },
      include: {
        donationDetail: {
          include: { donee: true }
        },
        donation: {
          include: { donor: true } 
        }
      },
      orderBy: [
        { targetYear: 'asc' },
        { targetMonth: 'asc' }
      ]
    });
    return NextResponse.json(pendingSchedules);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { date, paymentMethod, referenceNo, selectedScheduleIds } = body;

    if (!selectedScheduleIds || selectedScheduleIds.length === 0) {
      throw new Error("کوئی شیڈول منتخب نہیں کیا گیا۔");
    }

    const schedules = await prisma.donationSchedule.findMany({
      where: { id: { in: selectedScheduleIds } },
      include: { donationDetail: true }
    });

    const doneeMap = new Map<string, { amount: number, scheduleIds: string[] }>();
    let totalBatchAmount = 0;

    schedules.forEach(sch => {
      const dId = sch.donationDetail.doneeId || 'general'; 
      const amt = Number(sch.amount);
      totalBatchAmount += amt;

      if (!doneeMap.has(dId)) {
        doneeMap.set(dId, { amount: 0, scheduleIds: [] });
      }
      const group = doneeMap.get(dId)!;
      group.amount += amt;
      group.scheduleIds.push(sch.id);
    });

    const count = await prisma.disbursementBatch.count();
    const batchNo = `DB-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(count + 1).padStart(4, '0')}`;

    const adminUser = await prisma.user.findFirst({ where: { role: { code: 'ADMIN' } } });
    if (!adminUser) throw new Error("Admin user not found.");

    const result = await prisma.$transaction(async (tx: any) => {
      const batch = await tx.disbursementBatch.create({
        data: {
          batchNo,
          totalAmount: totalBatchAmount,
          disbursementDate: new Date(date),
          paymentMethod,
          referenceNo,
          createdById: adminUser.id,
          status: 'COMPLETED'
        }
      });

      for (const [doneeId, data] of Array.from(doneeMap.entries())) {
         if (doneeId === 'general') continue;

         const line = await tx.disbursementLine.create({
           data: {
             batchId: batch.id,
             doneeId: doneeId,
             amount: data.amount,
             status: 'SUCCESS'
           }
         });

         for(const sid of data.scheduleIds) {
            await tx.donationSchedule.update({
               where: { id: sid },
               data: {
                  isDisbursed: true,
                  disbursementId: line.id
               }
            });
         }
      }
      return batch;
    });

    return NextResponse.json({ message: "Disbursement successful", data: result }, { status: 201 });
  } catch (error: any) {
    console.error("Disbursement Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}