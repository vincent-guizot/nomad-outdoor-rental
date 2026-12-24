import {
  apiClient,
  params,
  unwrapItem,
  unwrapList,
  unwrapPage,
} from "@/services/axios";
import type {
  ActivityEvent,
  Transaction,
  TransactionDetail,
  TransactionSummary,
} from "@/types/transactions";

export const transactionsApi = {
  list: (
    q: { type: string; period: string; page: number },
    signal?: AbortSignal,
  ) =>
    unwrapPage<Transaction>(
      apiClient.get("/transactions", {
        params: params({ ...q, limit: 6 }),
        signal,
      }),
    ),
  summary: (period: string, signal?: AbortSignal) =>
    unwrapItem<TransactionSummary>(
      apiClient.get("/transactions/summary", { params: { period }, signal }),
    ),
  activity: (limit = 4, signal?: AbortSignal) =>
    unwrapList<ActivityEvent>(
      apiClient.get("/transactions/activity", { params: { limit }, signal }),
    ),
  detail: (id: string, signal?: AbortSignal) =>
    unwrapItem<TransactionDetail>(
      apiClient.get(`/transactions/${id}`, { signal }),
    ),
  cancel: (id: string) =>
    unwrapItem<Transaction>(apiClient.post(`/transactions/${id}/cancel`)),
  requestReturn: (id: string, reason: string) =>
    unwrapItem<Transaction>(
      apiClient.post(`/transactions/${id}/return`, { reason }),
    ),
};
