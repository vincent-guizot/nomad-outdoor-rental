"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { messageFor } from "@/lib/error-messages";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { transactionsApi } from "@/services/transactions";

const useToken = () => useAuthStore((s) => s.token);

export function useTransactions(
  q: { type: string; period: string; page: number },
  enabled = true,
) {
  const token = useToken();
  return useQuery({
    queryKey: ["transactions", q],
    queryFn: ({ signal }) => transactionsApi.list(q, signal),
    enabled: !!token && enabled,
    placeholderData: keepPreviousData,
  });
}

export function useTransactionSummary(period: string) {
  const token = useToken();
  return useQuery({
    queryKey: ["transactions", "summary", period],
    queryFn: ({ signal }) => transactionsApi.summary(period, signal),
    enabled: !!token,
  });
}

export function useActivity() {
  const token = useToken();
  return useQuery({
    queryKey: ["transactions", "activity"],
    queryFn: ({ signal }) => transactionsApi.activity(4, signal),
    enabled: !!token,
  });
}

export function useTransaction(id: string) {
  const token = useToken();
  return useQuery({
    queryKey: ["transactions", "detail", id],
    queryFn: ({ signal }) => transactionsApi.detail(id, signal),
    enabled: !!token && !!id.trim(),
  });
}

export function useCancelTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: transactionsApi.cancel,
    onSuccess: async (t) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["transactions"] }),
        qc.invalidateQueries({ queryKey: ["notifications"] }),
      ]);
      toast.success(`${t.number} cancelled`);
    },
    onError: (e) => toast.error(messageFor(e)),
  });
}

export function useRequestReturn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      transactionsApi.requestReturn(id, reason),
    onSuccess: async (t) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["transactions"] }),
        qc.invalidateQueries({ queryKey: ["notifications"] }),
      ]);
      toast.success(`Return ${t.number} requested`);
    },
    onError: (e) => toast.error(messageFor(e)),
  });
}
