"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Clock3,
  Tent,
  X,
} from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import { Button, ButtonLink } from "@/components/ui/button";
import { QtyStepper, Skeleton } from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import { useSession } from "@/features/auth/hooks";
import {
  useRemoveFromRental,
  useRentalCart,
  useUpdateRentalQty,
} from "@/features/cart/hooks";
import { formatDateWithDay, formatMoney, pluralize } from "@/helpers/format";
import { useRentalStore } from "@/store/rental-store";

/** Panel "Your Rental" di kanan halaman Rent (sesuai mockup). */
export function RentalPanel() {
  const { isLoggedIn, ready } = useSession();
  const { pickupDate, returnDate } = useRentalStore();
  const validDates = pickupDate < returnDate;
  const query = useRentalCart(
    validDates ? pickupDate : undefined,
    validDates ? returnDate : undefined,
  );
  const remove = useRemoveFromRental();
  const updateQty = useUpdateRentalQty();
  const router = useRouter();
  const { data } = query;

  if (!ready) return <Skeleton className="h-[520px]" />;

  if (!isLoggedIn)
    return (
      <div className="card p-6 text-center">
        <Tent size={30} strokeWidth={1.4} className="mx-auto text-brand-600" />
        <p className="mt-3 font-display text-lg font-semibold uppercase">
          Your Rental
        </p>
        <p className="mt-1.5 text-sm text-muted">
          Log in to build your rental list and see live pricing for your dates.
        </p>
        <ButtonLink
          href="/login?next=/rent"
          variant="dark"
          className="mt-5 w-full"
        >
          Log in to rent
        </ButtonLink>
      </div>
    );

  const items = data?.items ?? [];
  const s = data?.summary;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="section-title text-xl">Your Rental</h2>
        <span className="rounded-lg bg-surface px-3 py-1 text-sm">
          {pluralize(s?.itemCount ?? 0, "Item")}
        </span>
      </div>

      <div className="mt-5">
        <QueryState
          query={query}
          loading={<Skeleton className="h-40" />}
          errorTitle="Couldn't load your rental"
          isEmpty={(d) => !d.items.length}
          empty={{
            title: "Nothing here yet",
            description: "Tap + on any gear to add it to your rental.",
          }}
          className="px-4 py-8 shadow-none"
        >
          {(d) => (
            <ul className="divide-y divide-line">
              {d.items.map((it) => (
                <li key={it.id} className="flex gap-3.5 py-3.5 first:pt-0">
                  <Link
                    href={`/products/${it.product.slug}?mode=rent`}
                    className="relative h-[74px] w-[80px] shrink-0 overflow-hidden rounded-lg bg-surface"
                  >
                    <ProductImage
                      src={it.product.image}
                      alt={it.product.name}
                      category={it.product.category}
                      fallbackIcon={it.product.fallbackIcon}
                      sizes="80px"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-snug">
                        {it.product.name}
                      </p>
                      <button
                        aria-label={`Remove ${it.product.name}`}
                        onClick={() => remove.mutate(it.id)}
                        className="text-muted hover:text-ink"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <p className="mt-0.5 text-sm">
                      <span className="font-semibold">
                        {formatMoney(it.product.rentPricePerDay ?? 0)}
                      </span>
                      <span className="text-muted"> / night</span>
                    </p>
                    <div className="mt-1.5">
                      <QtyStepper
                        size="sm"
                        value={it.qty}
                        max={it.product.rentalStock}
                        onChange={(qty) => updateQty.mutate({ id: it.id, qty })}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </div>

      <div className="mt-4 space-y-4 border-t border-line pt-4 text-sm">
        {[
          {
            icon: CalendarDays,
            label: "Pick-up Date",
            value: formatDateWithDay(pickupDate),
            sub: "10:00 AM - 6:00 PM",
          },
          {
            icon: CalendarCheck,
            label: "Return Date",
            value: formatDateWithDay(returnDate),
            sub: "10:00 AM - 6:00 PM",
          },
          {
            icon: Clock3,
            label: "Duration",
            value: validDates
              ? pluralize(s?.nights ?? 0, "Night")
              : "Check your dates",
          },
        ].map((r) => (
          <div key={r.label} className="flex gap-3.5">
            <r.icon
              size={22}
              strokeWidth={1.5}
              className="shrink-0 text-ink/80"
            />
            <div>
              <p className="text-xs text-muted">{r.label}</p>
              <p className="font-medium">{r.value}</p>
              {r.sub && <p className="text-xs text-muted">{r.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      {s && (
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="tabular-nums">{formatMoney(s.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">
              Duration Discount ({s.discountPercent}%)
            </dt>
            <dd className="tabular-nums">
              {s.discount ? `-${formatMoney(s.discount)}` : formatMoney(0)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd>{s.delivery ? formatMoney(s.delivery) : "Free"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Taxes & Fees</dt>
            <dd className="tabular-nums">{formatMoney(s.tax)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4 text-lg font-bold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatMoney(s.total)}</dd>
          </div>
          {s.deposit > 0 && (
            <div className="flex justify-between text-xs">
              <dt className="text-muted">
                Security deposit ({formatMoney(s.deposit)})
              </dt>
              <dd className="font-medium text-success">
                {s.depositWaived
                  ? "Waived for members"
                  : formatMoney(s.deposit)}
              </dd>
            </div>
          )}
          {s.discountPercent === 0 && items.length > 0 && (
            <p className="text-xs text-muted">
              Tip: rent 3+ nights to save 15% — up to 35% for 7+ nights.
            </p>
          )}
        </dl>
      )}

      <Button
        size="lg"
        variant="dark"
        className="mt-5 w-full"
        disabled={!items.length || !validDates}
        onClick={() => router.push("/checkout?mode=rental")}
      >
        Proceed to Checkout <ArrowRight size={18} />
      </Button>
      <ButtonLink
        href="/rent#gear"
        variant="outline-dark"
        size="lg"
        className="mt-3 w-full"
      >
        Continue Browsing
      </ButtonLink>
    </div>
  );
}
