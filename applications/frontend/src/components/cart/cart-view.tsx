"use client";

import { ProductGrid } from "@/components/product/product-grid";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Headphones,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge, QtyStepper, Skeleton } from "@/components/ui/misc";
import type { Cart } from "@/types/cart";
import {
  useApplyDiscount,
  useCart,
  useRemoveDiscount,
  useRemoveFromCart,
  useUpdateCartQty,
} from "@/features/cart/hooks";
import { useRelatedProducts } from "@/features/catalog/hooks";
import { useCheckoutOptions } from "@/features/checkout/hooks";
import { messageFor } from "@/lib/error-messages";
import { QueryState } from "@/components/QueryState";
import { formatMoney } from "@/helpers/format";
import { cn } from "@/helpers/cn";
import { SummaryLines } from "./order-summary";
import { PaymentLogos } from "./payment-logos";

function DiscountBox({ applied }: { applied: string | null }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const apply = useApplyDiscount();
  const remove = useRemoveDiscount();
  const { data: options } = useCheckoutOptions();
  const coupons = options?.discountCodes ?? [];
  const error = apply.error ? messageFor(apply.error) : null;

  const handleApply = (value: string) => {
    const trimmed = value.trim().toUpperCase();
    if (!trimmed) return;
    setCode(trimmed);
    apply.mutate(trimmed, {
      onSuccess: () => {
        setOpen(false);
        setCode("");
      },
    });
  };

  return (
    <div className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface text-brand-700 dark:text-brand-300">
          <Tag size={18} strokeWidth={1.7} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {applied ? `Coupon ${applied} applied` : "Discount & Coupons"}
          </p>
          <p className="text-xs text-muted">
            {applied
              ? "Your coupon discount is already reflected in the order summary."
              : coupons.length > 0
                ? `${coupons.length} promo coupons available — click one to apply or enter your code.`
                : "Enter a promo code to save on your order."}
          </p>
        </div>
        {applied ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => remove.mutate(undefined)}
            loading={remove.isPending}
          >
            <X size={14} /> Remove
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Hide Coupons" : "Choose Coupon"}
          </Button>
        )}
      </div>

      {!applied && (
        <div
          className={cn(
            "mt-4 space-y-3 border-t border-line pt-4",
            !open && "hidden sm:block",
          )}
        >
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleApply(code);
            }}
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code (e.g. NOMAD10)"
              aria-label="Discount code"
              className="field h-9 flex-1"
            />
            <Button
              type="submit"
              size="sm"
              variant="dark"
              loading={apply.isPending}
              disabled={!code.trim()}
            >
              Apply
            </Button>
          </form>
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}

          {coupons.length > 0 && (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {coupons.map((c) => {
                const label =
                  c.type === "percent"
                    ? `${c.value}% OFF`
                    : `${formatMoney(c.value)} OFF`;
                return (
                  <button
                    key={c.code}
                    type="button"
                    disabled={apply.isPending}
                    onClick={() => handleApply(c.code)}
                    className="group flex flex-col justify-between rounded-xl border border-dashed border-brand-400/70 bg-surface/60 p-3 text-left transition hover:border-brand-700 hover:bg-surface disabled:opacity-60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold tracking-wide text-brand-800 dark:text-brand-200">
                        {c.code}
                      </span>
                      <Badge tone="brand" className="text-[10px]">
                        {label}
                      </Badge>
                    </div>
                    {c.description && (
                      <p className="mt-1.5 text-[11.5px] leading-snug text-muted">
                        {c.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CartView() {
  const query = useCart();
  return (
    <QueryState
      query={query}
      loading={<Skeleton className="h-[480px]" />}
      isEmpty={(cart) => !cart.items.length}
      empty={{
        icon: <ShoppingCart size={26} />,
        title: "Your cart is empty",
        description:
          "Looks like you haven't added any gear yet. Let's fix that.",
        action: (
          <div className="flex gap-3">
            <ButtonLink href="/shop" variant="dark">
              Browse Gear
            </ButtonLink>
            <ButtonLink href="/rent" variant="outline">
              Rent Instead
            </ButtonLink>
          </div>
        ),
      }}
    >
      {(cart) => <CartContent data={cart} />}
    </QueryState>
  );
}

function CartContent({ data }: { data: Cart }) {
  const update = useUpdateCartQty();
  const remove = useRemoveFromCart();
  const router = useRouter();
  const { data: related } = useRelatedProducts(
    data.items[0]?.productId ?? 1,
    4,
  );

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <div className="hidden grid-cols-[minmax(0,1fr)_100px_140px_100px_48px] px-4 pb-2.5 text-sm text-muted md:grid">
          <span>Product</span>
          <span className="text-center">Price</span>
          <span className="text-center">Quantity</span>
          <span className="text-center">Total</span>
          <span />
        </div>
        <ul className="card divide-y divide-line">
          {data.items.map((it) => (
            <li
              key={it.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4 md:grid-cols-[minmax(0,1fr)_100px_140px_100px_48px]"
            >
              <div className="flex min-w-0 gap-4">
                <Link
                  href={`/products/${it.product.slug}`}
                  className="relative h-[90px] w-[120px] shrink-0 overflow-hidden rounded-lg bg-surface"
                >
                  <ProductImage
                    src={it.product.image}
                    alt={it.product.name}
                    category={it.product.category}
                    fallbackIcon={it.product.fallbackIcon}
                    sizes="120px"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    href={`/products/${it.product.slug}`}
                    className="font-semibold hover:underline"
                  >
                    {it.product.name}
                  </Link>
                  <p className="text-[13px] text-muted">
                    {it.product.subtitle}
                  </p>
                  <p className="text-[13px] text-muted">
                    {[
                      it.size && `Size: ${it.size}`,
                      it.color && `Color: ${it.color}`,
                    ]
                      .filter(Boolean)
                      .join("  •  ")}
                  </p>
                  <p className="mt-1.5 flex items-center gap-2 text-[13px]">
                    {it.product.inStock ? (
                      <>
                        <CheckCircle2 size={15} className="text-success" /> In
                        stock
                      </>
                    ) : (
                      <span className="text-destructive">Out of stock</span>
                    )}
                    {it.product.badge && (
                      <Badge
                        tone="brand"
                        className="normal-case tracking-normal"
                      >
                        {it.product.badge}
                      </Badge>
                    )}
                  </p>
                  <p className="mt-1 font-semibold md:hidden">
                    {formatMoney(it.product.price * it.qty)}
                  </p>
                </div>
              </div>
              <span className="hidden text-center font-semibold tabular-nums md:block">
                {formatMoney(it.product.price)}
              </span>
              <div className="flex flex-col items-end gap-2 md:items-center">
                <QtyStepper
                  value={it.qty}
                  max={it.product.stock}
                  size="sm"
                  onChange={(qty) => update.mutate({ id: it.id, qty })}
                />
                <button
                  type="button"
                  onClick={() => remove.mutate(it.id)}
                  className="text-xs text-muted underline md:hidden"
                >
                  Remove
                </button>
              </div>
              <span className="hidden text-center font-semibold tabular-nums md:block">
                {formatMoney(it.product.price * it.qty)}
              </span>
              <button
                type="button"
                aria-label={`Remove ${it.product.name}`}
                onClick={() => remove.mutate(it.id)}
                className="hidden h-9 w-9 place-items-center rounded-lg border border-line text-muted transition hover:border-destructive hover:text-destructive md:grid"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-4">
          <DiscountBox applied={data.summary.discountCode} />
        </div>

        <Link
          href="/shop"
          className="mt-5 inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          <ArrowLeft size={16} /> Continue Shopping
        </Link>

        {!!related?.length && (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold">You May Also Like</h2>
            <ProductGrid products={related} imageClass="aspect-[16/9]" />
          </section>
        )}
      </div>

      <aside className="space-y-5">
        <div className="card p-5">
          <h2 className="mb-5 text-xl font-semibold">Order Summary</h2>
          <SummaryLines summary={data.summary} />
          <Button
            size="lg"
            variant="dark"
            className="mt-5 w-full"
            onClick={() => router.push("/checkout")}
          >
            <LockKeyhole size={16} /> Proceed to Checkout
          </Button>
          <p className="mb-2.5 mt-5 text-sm font-medium">We Accept</p>
          <PaymentLogos />
        </div>
        <ul className="card space-y-5 p-5">
          {[
            {
              icon: LockKeyhole,
              t: "Secure Checkout",
              d: "Your payment information is 100% secure.",
            },
            {
              icon: RefreshCw,
              t: "Easy Returns",
              d: "30-day return policy on most items.",
            },
            {
              icon: ShieldCheck,
              t: "Price Match Guarantee",
              d: "Found it cheaper? We'll match the price.",
            },
            {
              icon: Headphones,
              t: "Need Help?",
              d: "Contact our support team 24/7.",
            },
          ].map((x) => (
            <li key={x.t} className="flex gap-3.5">
              <x.icon size={22} strokeWidth={1.5} className="shrink-0" />
              <span>
                <span className="block text-sm font-semibold">{x.t}</span>
                <span className="text-xs text-muted">{x.d}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
