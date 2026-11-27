import { apiClient, params, unwrapItem, unwrapList, unwrapPage } from "@/lib/api-client";
import type { ActivityEvent, Transaction, TransactionDetail, TransactionSummary } from "@/types";

export const transactionsApi = {
  list: (q: { type: string; period: string; page: number }) =>
    unwrapPage<Transaction>(apiClient.get("/transactions", { params: params({ ...q, limit: 6 }) })),
  summary: (period: string) => unwrapItem<TransactionSummary>(apiClient.get("/transactions/summary", { params: { period } })),
  activity: (limit = 4) => unwrapList<ActivityEvent>(apiClient.get("/transactions/activity", { params: { limit } })),
  detail: (id: string) => unwrapItem<TransactionDetail>(apiClient.get(`/transactions/${id}`)),
  cancel: (id: number) => unwrapItem<Transaction>(apiClient.post(`/transactions/${id}/cancel`)),
  requestReturn: (id: number, reason: string) => unwrapItem<Transaction>(apiClient.post(`/transactions/${id}/return`, { reason })),
};
