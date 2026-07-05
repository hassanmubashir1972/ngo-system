'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import type {
  DisbursementBatch, DoneeOption, Company,
} from '../components/types';

const fetchBatch = async (id: string): Promise<DisbursementBatch> => {
  const timestamp = new Date().getTime();
  const res = await fetch(`/api/donations/disbursements/batches/${id}?t=${timestamp}`);
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error((errData as { error?: string }).error || 'سرور سے ڈیٹا نہیں ملا');
  }
  return res.json();
};

const fetchDonees = async (): Promise<DoneeOption[]> => {
  const res = await fetch('/api/donations/donees');
  if (!res.ok) throw new Error('Failed to load donees');
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('Invalid donees response');
  return data;
};

const fetchCompanies = async (): Promise<Company[]> => {
  const res = await fetch('/api/setup/companies');
  if (!res.ok) throw new Error('Failed to load companies');
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('Invalid companies response');
  return data;
};

export function useBatchDetail(id: string) {
  const batchQuery = useQuery({
    queryKey: ['disbursement-batch', id],
    queryFn: () => fetchBatch(id),
    enabled: !!id,
  });

  const doneesQuery = useQuery({
    queryKey: ['donees'],
    queryFn: fetchDonees,
    staleTime: 5 * 60 * 1000,
  });

  const companiesQuery = useQuery({
    queryKey: ['companies'],
    queryFn: fetchCompanies,
    staleTime: 5 * 60 * 1000,
  });

  return {
    batch: batchQuery.data ?? null,
    donees: doneesQuery.data ?? [],
    companies: companiesQuery.data ?? [],
    isLoading: batchQuery.isLoading,
    error: batchQuery.error instanceof Error ? batchQuery.error.message : '',
    refetch: batchQuery.refetch,
  };
}

interface UpdateLineInput {
  id: string;
  lineId: string;
  doneeId: string;
  amount: string;
  version: number;
}

export function useUpdateLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, lineId, doneeId, amount, version }: UpdateLineInput) => {
      const res = await fetch(`/api/donations/disbursements/batches/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPDATE_LINE',
          lineId,
          doneeId,
          amount,
          version,
        }),
      });

      if (res.status === 409) {
        const data = await res.json();
        throw { status: 409, message: data.error || 'کسی اور صارف نے یہ ریکارڈ تبدیل کر دیا ہے۔ صفحہ دوبارہ لوڈ کریں۔' };
      }

      if (!res.ok) {
        throw { status: res.status, message: 'تبدیلی محفوظ کرنے میں مسئلہ پیش آیا' };
      }

      return res.json() as Promise<{ success: boolean; message: string }>;
    },
    onMutate: async ({ id, lineId, doneeId, amount }) => {
      // Cancel outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ['disbursement-batch', id] });

      // Snapshot previous state for rollback
      const previousBatch = queryClient.getQueryData<DisbursementBatch>(['disbursement-batch', id]);

      if (previousBatch) {
        queryClient.setQueryData<DisbursementBatch>(['disbursement-batch', id], (old) => {
          if (!old) return old;

          const updatedLines = old.lines.map((line) => {
            if (line.id !== lineId) return line;

            const newAmount = Number(amount);
            let newDonee: { id: string; name: string } | null = line.donee;

            // If donee changed, update the id; keep name if same, otherwise null
            if (line.doneeId !== doneeId) {
              // Look up the new donee name from the donees cache
              const donees = queryClient.getQueryData<DoneeOption[]>(['donees']);
              const matched = donees?.find((d) => d.id === doneeId);
              newDonee = matched ? { id: doneeId, name: matched.name } : { id: doneeId, name: '…' };
            }

            return { ...line, doneeId, amount: newAmount, donee: newDonee };
          });

          // Recalculate total and bump version
          const newTotal = updatedLines.reduce((sum, l) => sum + l.amount, 0);

          return { ...old, lines: updatedLines, totalAmount: newTotal, version: old.version + 1 };
        });
      }

      // Show success toast immediately — feels instant
      toast.success('لائن کامیابی سے محفوظ ہو گئی');

      return { previousBatch };
    },
    onError: (_error, variables, context) => {
      // Rollback to snapshot on failure
      if (context?.previousBatch) {
        queryClient.setQueryData<DisbursementBatch>(
          ['disbursement-batch', variables.id],
          context.previousBatch,
        );
      }

      const err = _error as { status?: number; message?: string };
      if (err.status === 409) {
        toast.error(err.message || 'کسی اور صارف نے یہ ریکارڈ تبدیل کر دیا ہے۔ صفحہ دوبارہ لوڈ کریں۔');
      } else {
        toast.error(err.message || 'تبدیلی محفوظ نہیں ہو سکی۔ سرور سے کنکشن کا مسئلہ ہے');
      }
    },
    onSettled: (_data, _error, variables) => {
      // Always refetch to sync with server
      queryClient.invalidateQueries({ queryKey: ['disbursement-batch', variables.id] });
    },
  });
}
