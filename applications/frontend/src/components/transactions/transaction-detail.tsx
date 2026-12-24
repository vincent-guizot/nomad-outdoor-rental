"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Printer, RotateCcw, XCircle } from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import type { TransactionDetail } from "@/types/transactions";
import {
  useCancelTransaction,
  useRequestReturn,
  useTransaction,
} from "@/features/transactions/hooks";
import {
  formatDate,
  formatDateWithDay,
  formatMoney,
  formatSignedMoney,
} from "@/helpers/format";
import { cn } from "@/helpers/cn";
import { StatusNote, TONE_TEXT, TYPE_BADGE } from "./transactions-view";

export function TransactionDetailView({ id }: { id: string }) {
  const query = useTransaction(id);
  return (
    <QueryState
      query={query}
      loading={<Skeleton className="h-[500px]" />}
      errorTitle="Transaction not found"
    >
      {(t) => <Detail t={t} />}
    </QueryState>
  );
}

function Detail({ t }: { t: TransactionDetail }) {
  const cancel = useCancelTransaction();
  const requestReturn = useRequestReturn();
  const [reason, setReason] = useState("");
  const [showReturn, setShowReturn] = useState(false);
  const print = useSearchParams().get("print") === "1";

  useEffect(() => {
    if (print && t) setTimeout(() => window.print(), 400);
  }, [print, t]);

  const badge = TYPE_BADGE[t.type];
  const rows = [
    ["Subtotal", formatSignedMoney(t.subtotal)],
    ...(t.discount ? [["Discount", `-${formatMoney(t.discount)}`]] : []),
    [
      t.type === "rental" ? "Delivery" : "Shipping",
      t.shipping ? formatMoney(t.shipping) : "Free",
    ],
    ["Tax", formatMoney(t.tax)],
  ];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-5">
        <div className="card p-5">
          <div className="flex flex-wrap items-start gap-3">
            <Badge tone={badge.tone}>{badge.label}</Badge>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">#{t.number}</h1>
              <p className="text-sm text-muted">
                Placed on {formatDate(t.createdAt)}
              </p>
              <StatusNote t={t} />
            </div>
            <p
              className={cn("text-sm font-semibold", TONE_TEXT[t.display.tone])}
            >
              {t.display.label}
            </p>
          </div>

          <ol className="mt-6 grid gap-4 sm:grid-flow-col sm:auto-cols-fr">
            {t.timeline.map((s, i) => (
              <li key={s.label} className="flex gap-3 sm:flex-col sm:gap-2">
                <div className="flex items-center sm:w-full">
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-full border-2",
                      s.done
                        ? "border-brand-700 bg-brand-700 text-white"
                        : "border-line bg-card",
                    )}
                  >
                    {s.done && <Check size={14} />}
                  </span>
                  {i < t.timeline.length - 1 && (
                    <span
                      className={cn(
                        "hidden h-0.5 flex-1 sm:block",
                        t.timeline[i + 1].done ? "bg-brand-700" : "bg-line",
                      )}
                    />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">{s.label}</p>
                  <p className="text-xs text-muted">
                    {s.date ? formatDate(s.date) : "Pending"}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="card divide-y divide-line">
          {t.items.map((it) => (
            <div
              key={`${it.productId}-${it.color}-${it.size}`}
              className="flex items-center gap-4 p-4"
            >
              <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                <ProductImage src={it.image} alt={it.name} sizes="80px" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{it.name}</p>
                <p className="text-xs text-muted">
                  {[
                    it.subtitle,
                    it.size && `Size: ${it.size}`,
                    it.color && `Color: ${it.color}`,
                  ]
                    .filter(Boolean)
                    .join("  •  ")}
                </p>
                <p className="text-xs text-muted">Qty {it.qty}</p>
              </div>
              <p className="text-sm font-semibold tabular-nums">
                {formatSignedMoney(it.price)}
                {t.type === "rental" && (
                  <span className="font-normal text-muted"> / night</span>
                )}
              </p>
            </div>
          ))}
        </div>

        {t.rental && (
          <div className="card grid gap-4 p-5 text-sm sm:grid-cols-3">
            <div>
              <p className="text-muted">Pick-up</p>
              <p className="font-medium">
                {formatDateWithDay(t.rental.pickupDate)}
              </p>
            </div>
            <div>
              <p className="text-muted">Return</p>
              <p className="font-medium">
                {formatDateWithDay(t.rental.returnDate)}
              </p>
            </div>
            <div>
              <p className="text-muted">Duration</p>
              <p className="font-medium">
                {t.rental.days} {t.rental.days === 1 ? "night" : "nights"}
              </p>
            </div>
          </div>
        )}

        {showReturn && (
          <form
            className="card space-y-3 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              requestReturn.mutate(
                { id: t.id, reason },
                { onSuccess: () => setShowReturn(false) },
              );
            }}
          >
            <label htmlFor="reason" className="label">
              Why are you returning this order?
            </label>
            <textarea
              id="reason"
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="field h-auto py-2.5"
              placeholder="E.g. the size didn't fit"
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                variant="dark"
                loading={requestReturn.isPending}
              >
                Submit return request
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowReturn(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <Link
          href="/transactions"
          className="inline-flex items-center gap-2 text-sm font-medium hover:underline print:hidden"
        >
          <ArrowLeft size={16} /> Back to Transactions
        </Link>
      </div>

      <aside className="space-y-5">
        <div className="card p-5">
          <h2 className="mb-4 text-lg font-semibold">Payment Summary</h2>
          <dl className="space-y-2.5 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-muted">{k}</dt>
                <dd className="tabular-nums">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatSignedMoney(t.total)}</dd>
            </div>
            {t.status === "cancelled" && t.type !== "return" && (
              <>
                {Boolean(t.cancellationFee) && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Late-cancellation fee</dt>
                    <dd className="tabular-nums">
                      {formatMoney(t.cancellationFee ?? 0)}
                    </dd>
                  </div>
                )}
                {t.refundAmount != null && t.refundAmount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Refunded</dt>
                    <dd className="tabular-nums text-success">
                      {formatMoney(t.refundAmount)}
                    </dd>
                  </div>
                )}
              </>
            )}
          </dl>
          {t.rental?.deposit ? (
            <p className="mt-3 text-xs text-muted">
              Security deposit {formatMoney(t.rental.deposit)} ·{" "}
              {t.rental.depositWaived
                ? "waived for Nomad Club"
                : "held until return"}
            </p>
          ) : null}
          {t.cancellation && t.actions.cancel && (
            <p className="mt-2 text-xs text-muted">
              {t.cancellation.free
                ? `Free cancellation until ${formatDate(t.cancellation.deadline)}, 12:00 PM UTC.`
                : `Cancelling now keeps the first night (${formatMoney(t.cancellation.fee)}); ${formatMoney(t.cancellation.refund)} would be refunded.`}
            </p>
          )}
          <p className="mt-4 text-sm text-muted">
            Paid with{" "}
            {t.payment?.brand
              ? `${t.payment.brand} •••• ${t.payment.last4}`
              : t.paymentMethod}
          </p>
          {t.payment?.virtualAccount && t.paymentStatus === "pending" && (
            <p className="mt-2 rounded-lg bg-warning-light px-3 py-2 text-sm text-warning-foreground">
              Virtual account:{" "}
              <span className="font-semibold">{t.payment.virtualAccount}</span>
            </p>
          )}
        </div>

        {t.shippingAddress && (
          <div className="card p-5 text-sm">
            <h2 className="mb-2 text-lg font-semibold">
              {t.type === "rental" ? "Delivery address" : "Shipping address"}
            </h2>
            <p className="text-muted">
              {t.shippingAddress.name}
              <br />
              {t.shippingAddress.address}
              <br />
              {t.shippingAddress.city} {t.shippingAddress.postalCode},{" "}
              {t.shippingAddress.country}
            </p>
          </div>
        )}

        <div className="space-y-2.5 print:hidden">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => window.print()}
          >
            <Printer size={16} /> Print receipt
          </Button>
          {t.actions.return && !showReturn && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowReturn(true)}
            >
              <RotateCcw size={16} /> Request a return
            </Button>
          )}
          {t.actions.cancel && (
            <Button
              variant="outline"
              className="w-full text-destructive hover:border-destructive"
              loading={cancel.isPending}
              onClick={() =>
                window.confirm(
                  t.cancellation && !t.cancellation.free
                    ? `Cancel ${t.number}? The free-cancellation window has passed, so the first night (${formatMoney(t.cancellation.fee)}) is non-refundable. You'll get ${formatMoney(t.cancellation.refund)} back.`
                    : `Cancel ${t.number}?`,
                ) && cancel.mutate(t.id)
              }
            >
              <XCircle size={16} /> Cancel{" "}
              {t.type === "rental" ? "rental" : "order"}
            </Button>
          )}
        </div>
      </aside>
    </div>
  );
}
