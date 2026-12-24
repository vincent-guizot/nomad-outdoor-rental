"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Eye, Layers, MessageSquareQuote, PackagePlus, ReceiptText, Ticket } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { ButtonLink } from "@/components/ui/button";
import { Badge, PageHeader } from "@/components/ui/misc";
import { useAdminOverview, useAdminTransactions, useUpdateAdminTransaction } from "@/features/admin/hooks";
import { useProducts } from "@/features/catalog/hooks";
import { formatDate, formatMoney, formatSignedMoney } from "@/helpers/format";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import type { AdminTransaction } from "@/types/admin";
import { AdminKpiStrip } from "./admin-kpi-strip";
import { TransactionDetailModal } from "./admin-modals";

export function AdminOverviewView() {
  const overviewQuery = useAdminOverview();
  const recentTxQuery = useAdminTransactions({ type: "all", page: 1, limit: 5 });
  const lowStockQuery = useProducts({ sort: "-createdAt", page: 1, limit: 100 });
  const updateTransaction = useUpdateAdminTransaction();

  const [selectedTx, setSelectedTx] = useState<AdminTransaction | null>(null);
  const [txPaymentDraft, setTxPaymentDraft] = useState("paid");
  const [txNotesDraft, setTxNotesDraft] = useState("");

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

  const lowStockItems = (lowStockQuery.data?.items ?? [])
    .filter((p) => p.stock <= 5)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Snapshot of store inventory, customer orders, rental operations, and pending alerts."
      >
        <ButtonLink href="/admin/gear" variant="dark">
          <PackagePlus size={17} /> Manage Gear
        </ButtonLink>
      </PageHeader>

      <AdminKpiStrip overview={overviewQuery.data} />

      {/* Quick Actions */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { href: "/admin/gear", label: "Gear & Inventory", desc: "Products & stock", icon: PackagePlus },
          { href: "/admin/transactions", label: "Transactions", desc: "Orders & rentals", icon: ReceiptText },
          { href: "/admin/categories", label: "Categories", desc: "Catalog groups", icon: Layers },
          { href: "/admin/coupons", label: "Coupons", desc: "Promo codes", icon: Ticket },
          { href: "/admin/reviews", label: "Reviews", desc: "Customer feedback", icon: MessageSquareQuote },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-4 shadow-card transition hover:border-brand-400"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface text-brand-700 dark:text-brand-300">
                <action.icon size={18} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{action.label}</p>
                <p className="truncate text-xs text-muted">{action.desc}</p>
              </div>
            </div>
            <ArrowRight size={16} className="shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-ink" />
          </Link>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent Transactions */}
        <section className="space-y-3 xl:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-semibold text-ink">Recent Transactions</h2>
            <Link
              href="/admin/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <QueryState
            query={recentTxQuery}
            isEmpty={(d) => d.items.length === 0}
            empty={{ title: "No recent transactions" }}
          >
            {(page) => (
              <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Number</th>
                      <th className="px-4 py-3 font-semibold">Customer</th>
                      <th className="px-4 py-3 font-semibold">Type & Status</th>
                      <th className="px-4 py-3 text-right font-semibold">Total</th>
                      <th className="px-4 py-3 text-right font-semibold">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {page.items.map((tx) => (
                      <tr key={tx.id} className="transition hover:bg-surface/60">
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => openTransactionModal(tx)}
                            className="font-semibold text-ink hover:text-brand-700 hover:underline dark:hover:text-brand-300"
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
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone={tx.type === "rental" ? "info" : tx.type === "return" ? "warning" : "brand"}>
                              {tx.type}
                            </Badge>
                            <Badge tone={tx.status === "cancelled" ? "neutral" : "success"}>
                              {tx.status}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">
                          {formatSignedMoney(tx.total)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openTransactionModal(tx)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-card px-2.5 text-xs font-medium text-ink transition hover:border-brand-400"
                          >
                            <Eye size={13} /> Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </QueryState>
        </section>

        {/* Low Stock Alerts */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-heading text-lg font-semibold text-ink">
              <AlertTriangle size={18} className="text-warning" /> Low Stock Alerts
            </h2>
            <Link
              href="/admin/gear"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              Inventory <ArrowRight size={13} />
            </Link>
          </div>
          <div className="rounded-xl border border-line bg-card shadow-card">
            {lowStockQuery.isLoading ? (
              <p className="p-5 text-sm text-muted">Checking inventory…</p>
            ) : lowStockItems.length === 0 ? (
              <p className="p-5 text-sm text-muted">All catalog items are well stocked (&gt; 5 units).</p>
            ) : (
              <ul className="divide-y divide-line">
                {lowStockItems.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/gear/${item.slug}`}
                        className="block truncate text-sm font-semibold text-ink hover:text-brand-700 hover:underline dark:hover:text-brand-300"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-muted">
                        {item.brand} · {formatMoney(item.price)}
                      </p>
                    </div>
                    <Badge tone={item.stock === 0 ? "warning" : "sand"}>
                      {item.stock === 0 ? "Out of stock" : `${item.stock} left`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {selectedTx && (
        <TransactionDetailModal
          tx={selectedTx}
          paymentDraft={txPaymentDraft}
          notesDraft={txNotesDraft}
          pending={updateTransaction.isPending}
          onPaymentDraftChange={setTxPaymentDraft}
          onNotesDraftChange={setTxNotesDraft}
          onStatusChange={(tx, nextStatus) => {
            if (nextStatus !== tx.status) applyTransactionUpdate(tx, { status: nextStatus });
          }}
          onApplyUpdate={applyTransactionUpdate}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </div>
  );
}
