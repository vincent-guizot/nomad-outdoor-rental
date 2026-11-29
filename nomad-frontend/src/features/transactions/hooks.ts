"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messageFor } from "@/lib/error-messages";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { transactionsApi } from "./api";

const useToken = () => useAuthStore((s) => s.token);

export function useTransactions(q: { type: string; period: string; page: number }) {
  const token = useToken();
  return useQuery({ queryKey: ["transactions", q], queryFn: () => transactionsApi.list(q), enabled: !!token, placeholderData: keepPreviousData });
}

export function useTransactionSummary(period: string) {
  const token = useToken();
  return useQuery({ queryKey: ["transactions", "summary", period], queryFn: () => transactionsApi.summary(period), enabled: !!token });
}

export function useActivity() {
  const token = useToken();
  return useQuery({ queryKey: ["transactions", "activity"], queryFn: () => transactionsApi.activity(4), enabled: !!token });
}

export function useTransaction(id: string) {
  const token = useToken();
  return useQuery({ queryKey: ["transactions", "detail", id], queryFn: () => transactionsApi.detail(id), enabled: !!token });
}

export function useCancelTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: transactionsApi.cancel,
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      toast.success(`${t.number} cancelled`);
    },
    onError: (e) => toast.error(messageFor(e)),
  });
}

export function useRequestReturn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => transactionsApi.requestReturn(id, reason),
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      toast.success(`Return ${t.number} requested`);
    },
    onError: (e) => toast.error(messageFor(e)),
  });
}
