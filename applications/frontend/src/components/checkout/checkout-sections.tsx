"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  CreditCard,
  Info,
  LockKeyhole,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { SummaryLines } from "@/components/cart/order-summary";
import { ProductImage } from "@/components/product/product-image";
import { Field, Input, Select } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/misc";
import {
  CARD_TEST_HINT,
  CHECKOUT_COUNTRIES,
  formatCardExpiry,
  formatCardNumber,
  type CardDraft,
  type FormErrors,
} from "@/constants/checkout";
import { useCart, useRentalCart } from "@/features/cart/hooks";
import { useCheckoutOptions } from "@/features/checkout/hooks";
import { cn } from "@/helpers/cn";
import { formatDateWithDay, formatMoney, pluralize } from "@/helpers/format";
import { useCheckoutStore } from "@/store/checkout-store";
import { useRentalStore } from "@/store/rental-store";
import type { Address, PaymentMethodId } from "@/types/checkout";

// ------------------------------------------------------------------ address form
export function AddressForm({
  value,
  onChange,
  errors,
  prefix,
}: {
  value: Address;
  onChange: (a: Address) => void;
  errors: FormErrors;
  prefix: string;
}) {
  const f = (k: keyof Address) => ({
    id: `${prefix}-${k}`,
    value: value[k],
    invalid: !!errors[`${prefix}.${k}`],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value }),
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" htmlFor={`${prefix}-name`} error={errors[`${prefix}.name`]}>
        <Input autoComplete="name" placeholder="Recipient name" {...f("name")} />
      </Field>
      <Field label="Phone number" htmlFor={`${prefix}-phone`} error={errors[`${prefix}.phone`]}>
        <Input type="tel" autoComplete="tel" placeholder="+62 812 3456 7890" {...f("phone")} />
      </Field>
      <Field label="Street address" htmlFor={`${prefix}-address`} error={errors[`${prefix}.address`]} className="sm:col-span-2">
        <Input autoComplete="street-address" placeholder="Street, building, unit" {...f("address")} />
      </Field>
      <Field label="City" htmlFor={`${prefix}-city`} error={errors[`${prefix}.city`]}>
        <Input autoComplete="address-level2" placeholder="City" {...f("city")} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Postal code" htmlFor={`${prefix}-postalCode`} error={errors[`${prefix}.postalCode`]}>
          <Input autoComplete="postal-code" placeholder="11480" {...f("postalCode")} />
        </Field>
        <Field label="Country" htmlFor={`${prefix}-country`}>
          <Select id={`${prefix}-country`} value={value.country} onChange={(e) => onChange({ ...value, country: e.target.value })} className="h-11 w-full">
            {CHECKOUT_COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ payment methods
const PAYMENT_METHOD_META: Record<PaymentMethodId, { icon: React.ReactNode; badge: React.ReactNode; note: string }> = {
  card: {
    icon: <CreditCard size={18} />,
    badge: (
      <span className="flex gap-1.5 text-[10px] font-bold">
        <span className="rounded border border-line bg-white px-1.5 py-0.5 italic text-partner-visa">VISA</span>
        <span className="rounded border border-line bg-white px-1.5 py-0.5 text-partner-mastercard">MC</span>
        <span className="rounded bg-partner-amex px-1.5 py-0.5 text-white">AMEX</span>
        <span className="rounded border border-line bg-white px-1.5 py-0.5 text-partner-jcb">JCB</span>
      </span>
    ),
    note: "",
  },
  paypal: {
    icon: <Wallet size={18} />,
    badge: <span className="text-sm font-bold italic text-partner-paypal">PayPal</span>,
    note: "You'll confirm the payment in a PayPal window after reviewing your order.",
  },
  ewallet: {
    icon: <Wallet size={18} />,
    badge: (
      <span className="text-xs font-bold">
        <span className="text-partner-gopay">gopay</span> · <span className="text-partner-ovo">OVO</span> · <span className="text-partner-dana">DANA</span>
      </span>
    ),
    note: "A QR code / deep link will be shown so you can pay from your e-wallet app.",
  },
  bank_transfer: {
    icon: <Building2 size={18} />,
    badge: <Building2 size={20} />,
    note: "We'll create a virtual account number. Your order is confirmed once the transfer arrives.",
  },
  paylater: {
    icon: <CalendarDays size={18} />,
    badge: <span className="rounded bg-partner-atome px-2 py-0.5 text-xs font-bold text-black">atome</span>,
    note: "Split your payment into 3 interest-free installments.",
  },
};

export function PaymentMethods({ errors }: { errors: FormErrors }) {
  const { data: options } = useCheckoutOptions();
  const { paymentMethod, card, set } = useCheckoutStore();
  const [saveCard, setSaveCard] = useState(true);
  const c = (k: keyof CardDraft) => errors[`card.${k}`];

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      {(options?.paymentMethods ?? []).map((m) => {
        const active = paymentMethod === m.id;
        const meta = PAYMENT_METHOD_META[m.id];
        return (
          <div key={m.id} className="border-b border-line last:border-0">
            <label className={cn("flex cursor-pointer items-center gap-4 px-5 py-4", active && "bg-surface/60")}>
              <input
                type="radio"
                name="payment"
                className="h-[18px] w-[18px] accent-brand-800"
                checked={active}
                onChange={() => set({ paymentMethod: m.id })}
              />
              <span className="flex-1 text-[15px] font-medium">{m.label}</span>
              <span className="hidden sm:block">{meta.badge}</span>
              <ChevronDown size={16} className={cn("text-muted transition", active && "rotate-180")} />
            </label>
            {active && m.id === "card" && (
              <div className="grid gap-4 border-t border-line px-5 py-5 sm:grid-cols-[1.6fr_1fr]">
                <Field label="Card Number" htmlFor="card-number" error={c("number")} className="sm:col-span-2">
                  <Input
                    id="card-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={card.number}
                    invalid={!!c("number")}
                    onChange={(e) => set({ card: { ...card, number: formatCardNumber(e.target.value) } })}
                    trailing={<CreditCard size={18} className="text-muted" />}
                  />
                </Field>
                <Field label="Cardholder Name" htmlFor="card-name" error={c("name")}>
                  <Input
                    id="card-name"
                    autoComplete="cc-name"
                    placeholder="Name on card"
                    value={card.name}
                    invalid={!!c("name")}
                    onChange={(e) => set({ card: { ...card, name: e.target.value } })}
                  />
                </Field>
                <Field label="Expiration Date" htmlFor="card-expiry" error={c("expiry")}>
                  <Input
                    id="card-expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM / YY"
                    value={card.expiry}
                    invalid={!!c("expiry")}
                    onChange={(e) => set({ card: { ...card, expiry: formatCardExpiry(e.target.value) } })}
                  />
                </Field>
                <Field label="CVV" htmlFor="card-cvv" error={c("cvv")}>
                  <Input
                    id="card-cvv"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={card.cvv}
                    invalid={!!c("cvv")}
                    onChange={(e) => set({ card: { ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) } })}
                    trailing={<Info size={16} className="text-muted" aria-label="3 digits on the back of your card" />}
                  />
                </Field>
                <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
                  <input type="checkbox" checked={saveCard} onChange={(e) => setSaveCard(e.target.checked)} className="h-4 w-4 accent-brand-800" />
                  Save this card for faster checkout
                </label>
                <p className="text-xs text-muted sm:col-span-2">{CARD_TEST_HINT}</p>
              </div>
            )}
            {active && m.id !== "card" && <p className="border-t border-line px-5 py-4 text-sm text-muted">{meta.note}</p>}
          </div>
        );
      })}
      {!options && <Skeleton className="m-4 h-40" />}
    </div>
  );
}

// ------------------------------------------------------------------ order summary panel
const TRUST_ITEMS = [
  { icon: LockKeyhole, title: "Secure Payment", description: "Your payment information is 100% secure." },
  { icon: RefreshCw, title: "Easy Returns", description: "30-day return policy on most items." },
  { icon: ShieldCheck, title: "Price Match Guarantee", description: "Found it cheaper? We'll match the price." },
];

export function SummaryPanel({ rental }: { rental: boolean }) {
  const shippingMethod = useCheckoutStore((s) => s.shippingMethod);
  const deliveryMethod = useCheckoutStore((s) => s.deliveryMethod);
  const { pickupDate, returnDate } = useRentalStore();
  const cart = useCart(rental ? undefined : shippingMethod);
  const rentalCart = useRentalCart(rental ? pickupDate : undefined, rental ? returnDate : undefined);

  const lines = rental
    ? (rentalCart.data?.items ?? []).map((i) => ({
        id: i.id,
        product: i.product,
        qty: i.qty,
        meta: `${formatMoney(i.product.rentPricePerDay ?? 0)} / night`,
        amount: (i.product.rentPricePerDay ?? 0) * i.qty * (rentalCart.data?.summary.nights ?? 1),
      }))
    : (cart.data?.items ?? []).map((i) => ({
        id: i.id,
        product: i.product,
        qty: i.qty,
        meta: [i.size && `Size: ${i.size}`, i.color && `Color: ${i.color}`].filter(Boolean).join("  •  "),
        amount: i.product.price * i.qty,
      }));

  const rs = rentalCart.data?.summary;

  return (
    <div className="card p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Order Summary</h2>
        <Link href={rental ? "/rent" : "/cart"} className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300">
          Edit {rental ? "Rental" : "Cart"}
        </Link>
      </div>
      <ul className="space-y-4">
        {lines.map((l) => (
          <li key={l.id} className="flex gap-3.5">
            <span className="relative h-[68px] w-[76px] shrink-0">
              <span className="absolute inset-0 overflow-hidden rounded-lg bg-surface">
                <ProductImage src={l.product.image} alt={l.product.name} category={l.product.category} fallbackIcon={l.product.fallbackIcon} sizes="76px" />
              </span>
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-800 px-1 text-[10px] font-semibold text-white">
                {l.qty}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{l.product.name}</span>
              <span className="block text-xs text-muted">{l.product.subtitle}</span>
              {l.meta && <span className="block text-xs text-muted">{l.meta}</span>}
            </span>
            <span className="text-sm font-semibold tabular-nums">{formatMoney(l.amount)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 border-t border-line pt-5">
        {rental ? (
          rs ? (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Dates</dt>
                <dd className="text-right">
                  {formatDateWithDay(pickupDate)} → {formatDateWithDay(returnDate)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal ({pluralize(rs.nights, "night")})</dt>
                <dd className="tabular-nums">{formatMoney(rs.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Duration Discount ({rs.discountPercent}%)</dt>
                <dd className="tabular-nums">-{formatMoney(rs.discount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd>{deliveryMethod === "pickup" || !rs.delivery ? "Free" : formatMoney(rs.delivery)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Taxes & Fees</dt>
                <dd className="tabular-nums">{formatMoney(rs.tax)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <dt className="text-lg font-semibold">Total</dt>
                <dd className="text-2xl font-bold tabular-nums">{formatMoney(deliveryMethod === "pickup" ? rs.total - rs.delivery : rs.total)}</dd>
              </div>
            </dl>
          ) : (
            <Skeleton className="h-40" />
          )
        ) : cart.data ? (
          <SummaryLines summary={cart.data.summary} />
        ) : (
          <Skeleton className="h-40" />
        )}
      </div>
      <ul className="mt-6 space-y-5 border-t border-line pt-5">
        {TRUST_ITEMS.map((item) => (
          <li key={item.title} className="flex gap-3.5">
            <item.icon size={22} strokeWidth={1.5} className="shrink-0" />
            <span>
              <span className="block text-sm font-semibold">{item.title}</span>
              <span className="text-xs text-muted">{item.description}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 border-t border-line pt-5 text-sm">
        <p className="font-semibold">Need help?</p>
        <p className="text-muted">Contact our support team 24/7.</p>
        <div className="mt-3 flex gap-5 text-[13px]">
          <a href="mailto:support@nomad.example" className="flex items-center gap-1.5 hover:underline">
            <Mail size={15} /> Email Us
          </a>
          <Link href="/help#contact" className="flex items-center gap-1.5 hover:underline">
            <MessageCircle size={15} /> Live Chat
          </Link>
        </div>
      </div>
    </div>
  );
}
