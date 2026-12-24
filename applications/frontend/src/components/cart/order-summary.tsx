import { Info, Truck } from "lucide-react";
import { formatMoney } from "@/helpers/format";
import type { OrderSummary } from "@/types/cart";

/** Rincian Subtotal / Shipping / Tax / Total — dipakai di Cart & Checkout. */
export function SummaryLines({ summary }: { summary: OrderSummary }) {
  return (
    <>
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal ({summary.itemCount} items)</dt>
          <dd className="font-medium tabular-nums">
            {formatMoney(summary.subtotal)}
          </dd>
        </div>
        {summary.discount > 0 && (
          <div className="flex justify-between text-success">
            <dt>Discount ({summary.discountCode})</dt>
            <dd className="tabular-nums">-{formatMoney(summary.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="flex items-center gap-1.5 text-muted">
            Shipping{" "}
            <Info
              size={13}
              aria-label={`Free standard shipping on orders over $${summary.freeShippingThreshold}`}
            />
          </dt>
          <dd className="font-medium">
            {summary.shipping ? formatMoney(summary.shipping) : "Free"}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="flex items-center gap-1.5 text-muted">
            Estimated Tax{" "}
            <Info size={13} aria-label={`${summary.taxRate}% sales tax`} />
          </dt>
          <dd className="font-medium tabular-nums">
            {formatMoney(summary.tax)}
          </dd>
        </div>
      </dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
        <span className="text-lg font-semibold">Total</span>
        <span className="tabular-nums">
          <span className="mr-1.5 text-xs text-muted">USD</span>
          <span className="text-2xl font-bold">
            {formatMoney(summary.total)}
          </span>
        </span>
      </div>
      <div className="mt-5 flex items-start gap-3 rounded-lg bg-surface p-4 text-sm">
        <Truck size={22} strokeWidth={1.5} className="shrink-0" />
        {summary.eligibleForFreeShipping ? (
          <p>
            <span className="font-semibold">
              You&apos;re eligible for free shipping!
            </span>
            <br />
            <span className="text-xs text-muted">
              Standard delivery is on us.
            </span>
          </p>
        ) : (
          <p>
            <span className="font-semibold">Almost there!</span>
            <br />
            <span className="text-xs text-muted">
              Add {formatMoney(summary.amountToFreeShipping)} more to enjoy free
              shipping.
            </span>
          </p>
        )}
      </div>
    </>
  );
}
