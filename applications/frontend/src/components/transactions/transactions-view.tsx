"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CircleCheck,
  Clock3,
  ReceiptText,
  RotateCcw,
  ShoppingBag,
  Wallet,
  XCircle,
} from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import { ButtonLink } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import {
  Badge,
  Pagination,
  Skeleton,
  SkeletonList,
} from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import {
  useActivity,
  useTransactions,
  useTransactionSummary,
} from "@/features/transactions/hooks";
import {
  formatDate,
  formatMoney,
  formatSignedMoney,
  pluralize,
} from "@/helpers/format";
import { cn } from "@/helpers/cn";
import type { Transaction } from "@/types/transactions";

const TABS = [
  { id: "all", label: "All" },
  { id: "order", label: "Orders" },
  { id: "rental", label: "Rentals" },
  { id: "return", label: "Returns" },
  { id: "cancelled", label: "Canceled" },
];

const PERIODS = [
  { id: "all", label: "All Time" },
  { id: "30d", label: "Last 30 days" },
  { id: "6m", label: "Last 6 months" },
  { id: "12m", label: "Last 12 months" },
];

export const TYPE_BADGE = {
  order: { label: "Order", tone: "brand" as const },
  rental: { label: "Rental", tone: "info" as const },
  return: { label: "Return", tone: "sand" as const },
};

export const TONE_TEXT = {
  success: "text-success",
  warning: "text-warning-foreground",
  info: "text-info",
  neutral: "text-muted",
};

export function StatusNote({ t }: { t: Transaction }) {
  const Icon =
    t.status === "cancelled"
      ? XCircle
      : t.display.tone === "warning"
        ? Clock3
        : t.type === "rental" && t.status !== "active"
          ? Clock3
          : CircleCheck;
  return (
    <p
      className={cn(
        "mt-1.5 flex items-center gap-2 text-[13px]",
        t.display.tone === "warning" ? "text-warning-foreground" : "text-muted",
      )}
    >
      <Icon
        size={15}
        className={
          t.display.tone === "warning"
            ? ""
            : t.type === "rental"
              ? "text-info"
              : "text-success"
        }
      />
      <span className="text-ink/80">
        {t.display.note}
        {t.display.noteDate && ` ${formatDate(t.display.noteDate)}`}
      </span>
    </p>
  );
}

function TransactionRow({ t }: { t: Transaction }) {
  const first = t.items[0];
  const badge = TYPE_BADGE[t.type];
  return (
    <li className="card flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
      <Link
        href={`/transactions/${t.id}`}
        className="relative h-[82px] w-[112px] shrink-0 overflow-hidden rounded-lg bg-surface"
      >
        <ProductImage
          src={first?.image}
          alt={first?.name ?? ""}
          sizes="112px"
        />
      </Link>
      <Badge tone={badge.tone} className="self-start sm:mt-1">
        {badge.label}
      </Badge>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {badge.label} #{t.number}
        </p>
        <p className="mt-0.5 text-[13px] text-muted">
          {formatDate(t.createdAt)} &nbsp;•&nbsp;{" "}
          {pluralize(t.itemCount, "Item")}
        </p>
        <StatusNote t={t} />
      </div>
      <div className="text-right sm:w-28">
        <p className="font-semibold tabular-nums">
          {formatSignedMoney(t.total)}
        </p>
        <p className={cn("text-[13px]", TONE_TEXT[t.display.tone])}>
          {t.display.label}
        </p>
      </div>
      <div className="flex gap-2">
        <ButtonLink
          href={`/transactions/${t.id}`}
          variant={t.status === "active" ? "dark" : "outline"}
          size="sm"
        >
          View Details
        </ButtonLink>
        <ButtonLink
          href={`/transactions/${t.id}?print=1`}
          variant="outline"
          size="icon"
          aria-label={`Receipt for ${t.number}`}
        >
          <ReceiptText size={16} />
        </ButtonLink>
      </div>
    </li>
  );
}

export function TransactionsView() {
  const [type, setType] = useState("all");
  const [period, setPeriod] = useState("all");
  const [summaryPeriod, setSummaryPeriod] = useState("all");
  const [page, setPage] = useState(1);
  const query = useTransactions({ type, period, page });
  const { data: summary } = useTransactionSummary(summaryPeriod);
  const { data: activity } = useActivity();

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line">
          <div
            role="tablist"
            aria-label="Transaction type"
            className="scrollbar-none flex gap-1 overflow-x-auto"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={type === t.id}
                onClick={() => {
                  setType(t.id);
                  setPage(1);
                }}
                className={cn(
                  "-mb-px shrink-0 border-b-2 px-4 py-3 text-sm transition",
                  type === t.id
                    ? "border-brand-800 font-medium dark:border-brand-300"
                    : "border-transparent text-muted hover:text-ink",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <Select
            aria-label="Time period"
            value={period}
            onChange={(e) => {
              setPeriod(e.target.value);
              setPage(1);
            }}
            className="mb-2"
          >
            {PERIODS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </Select>
        </div>

        <QueryState
          query={query}
          loading={
            <div className="space-y-3">
              <SkeletonList count={4} className="h-28" />
            </div>
          }
          errorTitle="Couldn't load your transactions"
          isEmpty={(d) => !d.items.length}
          empty={{
            icon: <ShoppingBag size={26} />,
            title: "No transactions here yet",
            description: "When you buy or rent gear, it will show up here.",
            action: (
              <ButtonLink href="/shop" variant="dark">
                Start exploring
              </ButtonLink>
            ),
          }}
        >
          {(d) => (
            <>
              <ul className={cn("space-y-3", query.isFetching && "opacity-60")}>
                {d.items.map((t) => (
                  <TransactionRow key={t.id} t={t} />
                ))}
              </ul>
              <div className="mt-6">
                <Pagination
                  page={d.pagination.page}
                  totalPages={d.pagination.totalPages}
                  onChange={setPage}
                />
              </div>
            </>
          )}
        </QueryState>
      </div>

      <aside className="space-y-5">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="whitespace-nowrap text-lg font-semibold">
              Transaction Summary
            </h2>
            <Select
              aria-label="Summary period"
              value={summaryPeriod}
              onChange={(e) => setSummaryPeriod(e.target.value)}
              className="h-8 border-0 bg-transparent pl-1 text-xs"
            >
              {PERIODS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
          </div>
          {summary ? (
            <dl className="space-y-4 text-sm">
              {[
                {
                  icon: ShoppingBag,
                  label: "Total Orders",
                  value: summary.totalOrders,
                },
                {
                  icon: Wallet,
                  label: "Total Spent",
                  value: formatMoney(summary.totalSpent),
                },
                {
                  icon: CalendarDays,
                  label: "Active Rentals",
                  value: summary.activeRentals,
                },
                {
                  icon: CalendarDays,
                  label: "Total Rentals",
                  value: summary.totalRentals,
                },
                { icon: RotateCcw, label: "Returns", value: summary.returns },
              ].map((r) => (
                <div key={r.label} className="flex items-center gap-3">
                  <r.icon
                    size={18}
                    className="text-brand-600 dark:text-brand-300"
                  />
                  <dt className="flex-1 text-muted">{r.label}</dt>
                  <dd className="font-semibold tabular-nums">{r.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <Skeleton className="h-40" />
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm transition hover:bg-surface"
          >
            <BarChart3 size={16} /> Print Summary Report
          </button>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
          <ul className="space-y-4">
            {activity?.map((a) => (
              <li key={`${a.orderId}-${a.title}`}>
                <Link
                  href={`/transactions/${a.orderId}`}
                  className="group flex gap-3"
                >
                  <span className="relative h-[52px] w-[60px] shrink-0 overflow-hidden rounded-lg bg-surface">
                    <ProductImage src={a.image} alt="" sizes="60px" />
                  </span>
                  <span className="min-w-0 text-[13px]">
                    <span className="block font-semibold group-hover:underline">
                      {a.title}
                    </span>
                    <span className="block truncate text-muted">{a.item}</span>
                    <span className="block text-xs text-subtle">
                      {formatDate(a.date)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden rounded-xl bg-surface p-5">
          <h2 className="text-lg font-semibold">Need Help?</h2>
          <p className="mt-2 max-w-[13rem] text-[13px] text-muted">
            If you have any questions about your orders, rentals, or returns.
          </p>
          <ButtonLink href="/help" variant="dark" size="sm" className="mt-4">
            Visit Help Center <ArrowRight size={14} />
          </ButtonLink>
          <Image
            src="/icons/navigation.png"
            alt=""
            width={70}
            height={70}
            className="absolute bottom-4 right-4 h-[70px] w-[70px] object-contain opacity-70"
          />
        </div>
      </aside>
    </div>
  );
}
