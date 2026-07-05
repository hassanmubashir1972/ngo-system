import { NextResponse } from 'next/server';
import prisma from '../../../../../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const logs = await prisma.disbursementAuditLog.findMany({
      where: {
        line: { batchId: id }
      },
      include: {
        user: { select: { id: true, name: true } },
        line: { select: { id: true, donee: { select: { id: true, name: true } } } },
      },
      orderBy: { changedAt: 'desc' },
    });

    return NextResponse.json(logs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
