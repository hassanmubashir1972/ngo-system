// File Path: src/app/api/(erp_system)/donations/disbursements/batches/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../../../../lib/db';
import { getCurrentUserId } from '../../../../../../../lib/auth';
import {
  batchIncludes,
  UpdateLineSchema,
} from './api-types';
import type {
  BatchApiResponse,
  ApiSuccessResponse,
  ApiErrorResponse,
  UpdateLineInput,
} from './api-types';
import type { DisbursementAuditLog } from '@prisma/client';

type RouteParams = Promise<{ id: string }>;

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: RouteParams }
): Promise<NextResponse<BatchApiResponse | ApiErrorResponse>> {
  try {
    const { id } = await params;

    const batch = await prisma.disbursementBatch.findUnique({
      where: { id },
      include: batchIncludes,
    });

    if (!batch) {
      return NextResponse.json<ApiErrorResponse>(
        { error: 'بیچ ریکارڈ نہیں ملا' },
        { status: 404 }
      );
    }

    return NextResponse.json<BatchApiResponse>(batch);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json<ApiErrorResponse>({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: RouteParams }
): Promise<NextResponse<ApiSuccessResponse | ApiErrorResponse>> {
  try {
    const { id } = await params;
    const body: unknown = await request.json();

    // ── Route-level action dispatch ──
    const rawAction = (body as Record<string, unknown>).action;

    if (rawAction === 'UPDATE_LINE') {
      return handleUpdateLine(id, body, request);
    }

    return NextResponse.json<ApiErrorResponse>(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json<ApiErrorResponse>(
        { error: 'Invalid JSON body' },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('Patch Error:', error);
    return NextResponse.json<ApiErrorResponse>({ error: message }, { status: 500 });
  }
}

// ── Action: UPDATE_LINE ──

async function handleUpdateLine(
  batchId: string,
  body: unknown,
  request: NextRequest,
): Promise<NextResponse<ApiSuccessResponse | ApiErrorResponse>> {
  // 1. Validate with Zod
  const parsed = UpdateLineSchema.safeParse(body);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'Validation failed';
    return NextResponse.json<ApiErrorResponse>({ error: firstError }, { status: 400 });
  }

  const { lineId, doneeId, amount, version }: UpdateLineInput = parsed.data;

  // 2. Optimistic locking: check version
  const existing = await prisma.disbursementBatch.findUnique({
    where: { id: batchId },
    select: { version: true },
  });

  if (!existing) {
    return NextResponse.json<ApiErrorResponse>(
      { error: 'بیچ ریکارڈ نہیں ملا' },
      { status: 404 }
    );
  }

  if (existing.version !== version) {
    return NextResponse.json<ApiErrorResponse>(
      { error: 'یہ ریکارڈ کسی اور صارف نے تبدیل کر دیا ہے۔ براہ کرم صفحہ دوبارہ لوڈ کریں۔' },
      { status: 409 }
    );
  }

  // 3. Read old line values (for audit log)
  const oldLine = await prisma.disbursementLine.findUnique({
    where: { id: lineId },
    select: { doneeId: true, amount: true },
  });

  // 4. Update the line
  await prisma.disbursementLine.update({
    where: { id: lineId },
    data: { doneeId, amount },
  });

  // 5. Recalculate batch total
  const allLines = await prisma.disbursementLine.findMany({ where: { batchId } });
  const newTotal = allLines.reduce<number>((sum, l) => sum + Number(l.amount), 0);

  // 6. Increment version
  await prisma.disbursementBatch.update({
    where: { id: batchId },
    data: { totalAmount: newTotal, version: { increment: 1 } },
  });

  // 7. Audit log
  const userId = await getCurrentUserId(request);
  if (userId && oldLine) {
    const auditEntries: Pick<DisbursementAuditLog, 'lineId' | 'userId' | 'field' | 'oldValue' | 'newValue'>[] = [];

    if (String(oldLine.doneeId) !== String(doneeId)) {
      auditEntries.push({
        lineId,
        userId,
        field: 'doneeId',
        oldValue: oldLine.doneeId,
        newValue: doneeId,
      });
    }

    if (String(oldLine.amount) !== String(amount)) {
      auditEntries.push({
        lineId,
        userId,
        field: 'amount',
        oldValue: String(oldLine.amount),
        newValue: String(amount),
      });
    }

    if (auditEntries.length > 0) {
      await prisma.disbursementAuditLog.createMany({ data: auditEntries });
    }
  }

  // 8. Auto-update linked accounting voucher
  const journalEntry = await prisma.journalEntry.findFirst({
    where: { disbursementBatchId: batchId },
  });

  if (journalEntry) {
    await prisma.journalEntry.update({
      where: { id: journalEntry.id },
      data: { totalDebit: newTotal, totalCredit: newTotal },
    });
  }

  return NextResponse.json<ApiSuccessResponse>({
    success: true,
    message: 'لائن اور واؤچر کامیابی سے اپ ڈیٹ ہو گئے',
  });
}