import { z } from 'zod';
import type { Prisma } from '@prisma/client';

// ── Reusable Prisma includes ──

export const batchIncludes = {
  createdBy: true,
  journalEntries: true,
  lines: {
    include: {
      donee: true,
      donationSchedules: {
        include: {
          donationDetail: true,
          donation: { include: { donor: true } },
        },
      },
    },
  },
} as const satisfies Prisma.DisbursementBatchInclude;

// ── Derived response types (matches the Prisma shape) ──

export type BatchApiResponse = Prisma.DisbursementBatchGetPayload<{
  include: typeof batchIncludes;
}>;

// ── Zod validation schemas ──

export const UpdateLineSchema = z.object({
  action: z.literal('UPDATE_LINE'),
  lineId: z.string().min(1, { message: 'lineId is required' }),
  doneeId: z.string().min(1, { message: 'doneeId is required' }),
  amount: z.coerce.number().positive({ message: 'amount must be positive' }),
  version: z.number().int().positive({ message: 'version must be a positive integer' }),
});

export type UpdateLineInput = z.infer<typeof UpdateLineSchema>;

// ── Unified API response types ──

export interface ApiSuccessResponse {
  success: true;
  message: string;
}

export interface ApiErrorResponse {
  error: string;
}

export type ApiResponseBody = ApiSuccessResponse | ApiErrorResponse;
