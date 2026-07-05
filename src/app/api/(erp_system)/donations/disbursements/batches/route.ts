// File Path: src/app/api/(erp_system)/donations/disbursements/batches/route.ts

import { NextResponse } from 'next/server';
import prisma from '../../../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const batches = await prisma.disbursementBatch.findMany({
      orderBy: { disbursementDate: 'desc' },
      include: {
        createdBy: true,
        _count: {
          select: { lines: true }
        }
      }
    });
    return NextResponse.json(batches);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}