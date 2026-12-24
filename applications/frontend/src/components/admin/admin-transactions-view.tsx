"use client";

import { useState } from "react";
import { Eye, Search } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Input, Select } from "@/components/ui/form";
import { Badge, PageHeader, Pagination } from "@/components/ui/misc";
import { ADMIN_STATUS_OPTIONS } from "@/constants/admin";
import { useAdminTransactions, useUpdateAdminTransaction } from "@/features/admin/hooks";
import { formatDate, formatSignedMoney } from "@/helpers/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import type { AdminTransaction } from "@/types/admin";
import { TransactionDetailModal } from "./admin-modals";

export function AdminTransactionsView() {
  const [txSearch, setTxSearch] = useState("");
  const debouncedTxSearch = useDebouncedValue(txSearch.trim(), 250);
  const [txType, setTxType] = useState("all");
  const [txPage, setTxPage] = useState(1);

  const [selectedTx, setSelectedTx] = useState<AdminTransaction | null>(null);
  const [txPaymentDraft, setTxPaymentDraft] = useState("paid");
  const [txNotesDraft, setTxNotesDraft] = useState("");

  const transactionsQuery = useAdminTransactions(
    { type: txType, q: debouncedTxSearch || undefined, page: txPage, limit: 10 },
    true,
  );
  const updateTransaction = useUpdateAdminTransaction();

  function openTransactionModal(tx: AdminTransaction) {
    setSelectedTx(tx);
    setTxPaymentDraft(tx.paymentStatus);
    setTxNotesDraft(tx.notes ?? "");
  }

  function applyTransactionUpdate(
    tx: AdminTransaction,
    body: { status?: string; paymentStatus?: string; notes?: string | null },
    successMessage?: string,
  ) {
    updateTransaction.mutate(
      { id: tx.id, body },
      {
        onSuccess: (updated) => {
          toast.success(successMessage ?? `Updated ${updated.number} to ${updated.status}`);
          setSelectedTx((curr) => (curr && curr.id === updated.id ? updated : curr));
          setTxPaymentDraft(updated.paymentStatus);
          setTxNotesDraft(updated.notes ?? "");
        },
        onError: (err) => toast.error(messageFor(err)),
      },
    );
  }

  function handleStatusChange(tx: AdminTransaction, nextStatus: string) {
    if (nextStatus === tx.status) return;
    applyTransactionUpdate(tx, { status: nextStatus });
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Transactions"
        description="Track and update fulfillment status across all customer orders, rentals, and returns."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[240px] max-w-md flex-1">
          <Input
            value={txSearch}
            onChange={(e) => {
              setTxSearch(e.target.value);
              setTxPage(1);
            }}
            placeholder="Search order #, customer name, or email…"
            icon={<Search size={17} />}
          />
        </div>
        <Select
          aria-label="Filter transaction type"
          value={txType}
          onChange={(e) => {
            setTxType(e.target.value);
            setTxPage(1);
          }}
        >
          <option value="all">All types</option>
          <option value="order">Orders</option>
          <option value="rental">Rentals</option>
          <option value="return">Returns</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      <QueryState query={transactionsQuery} isEmpty={(d) => d.items.length === 0} empty={{ title: "No transactions found" }}>
        {(page) => (
          <>
            <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Number & Date</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Type & Items</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Fulfillment Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {page.items.map((tx) => (
                    <tr key={tx.id} className="transition hover:bg-surface/60">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openTransactionModal(tx)}
                          className="text-left font-semibold text-ink hover:text-brand-700 hover:underline dark:hover:text-brand-300"
                        >
                          {tx.number}
                        </button>
                        <div className="text-xs text-muted">{formatDate(tx.createdAt)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink">{tx.customer.name}</div>
                        <div className="text-xs text-muted">{tx.customer.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={tx.type === "rental" ? "info" : tx.type === "return" ? "warning" : "brand"}>
                          {tx.type}
                        </Badge>
                        <div className="mt-1 max-w-[230px] truncate text-xs text-muted">
                          {tx.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-ink">{formatSignedMoney(tx.total)}</td>
                      <td className="px-4 py-3">
                        <Badge tone={tx.paymentStatus === "paid" ? "success" : tx.paymentStatus === "pending" ? "warning" : "neutral"}>
                          {tx.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          aria-label={`Status for ${tx.number}`}
                          value={tx.status}
                          onChange={(e) => handleStatusChange(tx, e.target.value)}
                          disabled={updateTransaction.isPending}
                          className="h-9 text-xs capitalize"
                        >
                          {ADMIN_STATUS_OPTIONS[tx.type].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openTransactionModal(tx)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 text-xs font-medium text-ink transition hover:border-brand-400 hover:bg-surface"
                          aria-label={`Manage ${tx.number}`}
                        >
                          <Eye size={14} /> Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page.pagination.page} totalPages={page.pagination.totalPages} onChange={setTxPage} />
          </>
        )}
      </QueryState>

      {selectedTx && (
        <TransactionDetailModal
          tx={selectedTx}
          paymentDraft={txPaymentDraft}
          notesDraft={txNotesDraft}
          pending={updateTransaction.isPending}
          onPaymentDraftChange={setTxPaymentDraft}
          onNotesDraftChange={setTxNotesDraft}
          onStatusChange={handleStatusChange}
          onApplyUpdate={applyTransactionUpdate}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </div>
  );
}
