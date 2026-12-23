"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Building2,
  CalendarDays,
  ChevronDown,
  CircleCheckBig,
  CreditCard,
  Info,
  LockKeyhole,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  RefreshCw,
  ShieldCheck,
  Star,
  StickyNote,
  Store,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";
import { SummaryLines } from "@/components/cart/order-summary";
import { ProductImage } from "@/components/product/product-image";
import { NomadIcon } from "@/components/ui/icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { Badge, Skeleton } from "@/components/ui/misc";
import { useCart, useRentalCart } from "@/features/cart/hooks";
import { useCheckoutOptions, usePlaceOrder, usePlaceRental } from "@/features/checkout/hooks";
import { useSession } from "@/features/auth/hooks";
import { useAddresses, useCreateAddress, useDeleteAddress, useUpdateAddress } from "@/features/account/hooks";
import { useTransactions } from "@/features/transactions/hooks";
import { fieldErrors, messageFor } from "@/lib/error-messages";
import { QueryState } from "@/components/QueryState";
import { formatDateWithDay, formatMoney, pluralize } from "@/helpers/format";
import { cn } from "@/helpers/cn";
import { EMPTY_ADDRESS, useCheckoutStore, type CardDraft } from "@/store/checkout-store";
import { useRentalStore } from "@/store/rental-store";
import { toast } from "@/store/toast-store";
import type { Address, PaymentMethodId } from "@/types/checkout";
import type { Order } from "@/types/transactions";
import type { CheckoutStep } from "./checkout-header";

type Errors = Record<string, string>;

const COUNTRIES = ["Indonesia", "United States", "Canada", "United Kingdom", "Germany", "Australia", "New Zealand", "Singapore", "Japan"];

function validateAddress(a: Address, prefix: string): Errors {
  const e: Errors = {};
  if (a.name.trim().length < 2) e[`${prefix}.name`] = "Enter the recipient's name";
  if (!/^[+\d][\d\s-]{6,}$/.test(a.phone.trim())) e[`${prefix}.phone`] = "Enter a valid phone number";
  if (a.address.trim().length < 5) e[`${prefix}.address`] = "Enter a street address";
  if (!a.city.trim()) e[`${prefix}.city`] = "Enter a city";
  if (!/^[A-Za-z0-9 -]{3,10}$/.test(a.postalCode.trim())) e[`${prefix}.postalCode`] = "Enter a valid postal code";
  return e;
}

function luhn(num: string) {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (dbl && (d *= 2) > 9) d -= 9;
    sum += d;
    dbl = !dbl;
  }
  return num.length >= 13 && sum % 10 === 0;
}

function validateCard(c: CardDraft): Errors {
  const e: Errors = {};
  const digits = c.number.replace(/\D/g, "");
  if (!luhn(digits)) e["card.number"] = "Enter a valid card number";
  if (c.name.trim().length < 2) e["card.name"] = "Enter the name on the card";
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(c.expiry);
  if (!m || +m[1] < 1 || +m[1] > 12) e["card.expiry"] = "Use MM / YY";
  else if (new Date(2000 + +m[2], +m[1], 1) <= new Date()) e["card.expiry"] = "This card has expired";
  if (!/^\d{3,4}$/.test(c.cvv)) e["card.cvv"] = "3 or 4 digits";
  return e;
}

const formatCardNumber = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim();
const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

// ---------------------------------------------------------------- address form
function AddressForm({ value, onChange, errors, prefix }: { value: Address; onChange: (a: Address) => void; errors: Errors; prefix: string }) {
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
        <Input type="tel" autoComplete="tel" placeholder="+1 303 555 0142" {...f("phone")} />
      </Field>
      <Field label="Street address" htmlFor={`${prefix}-address`} error={errors[`${prefix}.address`]} className="sm:col-span-2">
        <Input autoComplete="street-address" placeholder="Street, building, unit" {...f("address")} />
      </Field>
      <Field label="City" htmlFor={`${prefix}-city`} error={errors[`${prefix}.city`]}>
        <Input autoComplete="address-level2" placeholder="City" {...f("city")} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Postal code" htmlFor={`${prefix}-postalCode`} error={errors[`${prefix}.postalCode`]}>
          <Input autoComplete="postal-code" placeholder="40123" {...f("postalCode")} />
        </Field>
        <Field label="Country" htmlFor={`${prefix}-country`}>
          <Select id={`${prefix}-country`} value={value.country} onChange={(e) => onChange({ ...value, country: e.target.value })} className="h-11 w-full">
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- payment method accordion
const METHOD_META: Record<PaymentMethodId, { icon: React.ReactNode; badge: React.ReactNode; note: string }> = {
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
  paypal: { icon: <Wallet size={18} />, badge: <span className="text-sm font-bold italic text-partner-paypal">PayPal</span>, note: "You'll confirm the payment in a PayPal window after reviewing your order." },
  ewallet: {
    icon: <Wallet size={18} />,
    badge: <span className="text-xs font-bold"><span className="text-partner-gopay">gopay</span> · <span className="text-partner-ovo">OVO</span> · <span className="text-partner-dana">DANA</span></span>,
    note: "A QR code / deep link will be shown so you can pay from your e-wallet app.",
  },
  bank_transfer: { icon: <Building2 size={18} />, badge: <Building2 size={20} />, note: "We'll create a virtual account number. Your order is confirmed once the transfer arrives." },
  paylater: { icon: <CalendarDays size={18} />, badge: <span className="rounded bg-partner-atome px-2 py-0.5 text-xs font-bold text-black">atome</span>, note: "Split your payment into 3 interest-free installments." },
};

function PaymentMethods({ errors }: { errors: Errors }) {
  const { data: options } = useCheckoutOptions();
  const { paymentMethod, card, set } = useCheckoutStore();
  const [saveCard, setSaveCard] = useState(true);
  const c = (k: keyof CardDraft) => errors[`card.${k}`];

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      {(options?.paymentMethods ?? []).map((m) => {
        const active = paymentMethod === m.id;
        const meta = METHOD_META[m.id];
        return (
          <div key={m.id} className="border-b border-line last:border-0">
            <label className={cn("flex cursor-pointer items-center gap-4 px-5 py-4", active && "bg-surface/60")}>
              <input type="radio" name="payment" className="h-[18px] w-[18px] accent-brand-800" checked={active} onChange={() => set({ paymentMethod: m.id })} />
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
                  <Input id="card-name" autoComplete="cc-name" placeholder="Name on card" value={card.name} invalid={!!c("name")} onChange={(e) => set({ card: { ...card, name: e.target.value } })} />
                </Field>
                <Field label="Expiration Date" htmlFor="card-expiry" error={c("expiry")}>
                  <Input id="card-expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" value={card.expiry} invalid={!!c("expiry")} onChange={(e) => set({ card: { ...card, expiry: formatExpiry(e.target.value) } })} />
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
                <p className="text-xs text-muted sm:col-span-2">Test card: 4242 4242 4242 4242 · any future date · any 3 digits. We only store the last 4 digits.</p>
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

// ---------------------------------------------------------------- summary panel
function SummaryPanel({ rental }: { rental: boolean }) {
  const shippingMethod = useCheckoutStore((s) => s.shippingMethod);
  const deliveryMethod = useCheckoutStore((s) => s.deliveryMethod);
  const { pickupDate, returnDate } = useRentalStore();
  const cart = useCart(rental ? undefined : shippingMethod);
  const rentalCart = useRentalCart(rental ? pickupDate : undefined, rental ? returnDate : undefined);

  const lines = rental
    ? (rentalCart.data?.items ?? []).map((i) => ({ id: i.id, product: i.product, qty: i.qty, meta: `${formatMoney(i.product.rentPricePerDay ?? 0)} / night`, amount: (i.product.rentPricePerDay ?? 0) * i.qty * (rentalCart.data?.summary.nights ?? 1) }))
    : (cart.data?.items ?? []).map((i) => ({ id: i.id, product: i.product, qty: i.qty, meta: [i.size && `Size: ${i.size}`, i.color && `Color: ${i.color}`].filter(Boolean).join("  •  "), amount: i.product.price * i.qty }));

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
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-800 px-1 text-[10px] font-semibold text-white">{l.qty}</span>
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
              <div className="flex justify-between"><dt className="text-muted">Dates</dt><dd className="text-right">{formatDateWithDay(pickupDate)} → {formatDateWithDay(returnDate)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Subtotal ({pluralize(rs.nights, "night")})</dt><dd className="tabular-nums">{formatMoney(rs.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Duration Discount ({rs.discountPercent}%)</dt><dd className="tabular-nums">-{formatMoney(rs.discount)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{deliveryMethod === "pickup" || !rs.delivery ? "Free" : formatMoney(rs.delivery)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Taxes & Fees</dt><dd className="tabular-nums">{formatMoney(rs.tax)}</dd></div>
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
        {[
          { icon: LockKeyhole, t: "Secure Payment", d: "Your payment information is 100% secure." },
          { icon: RefreshCw, t: "Easy Returns", d: "30-day return policy on most items." },
          { icon: ShieldCheck, t: "Price Match Guarantee", d: "Found it cheaper? We'll match the price." },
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
      <div className="mt-6 border-t border-line pt-5 text-sm">
        <p className="font-semibold">Need help?</p>
        <p className="text-muted">Contact our support team 24/7.</p>
        <div className="mt-3 flex gap-5 text-[13px]">
          <a href="mailto:support@nomad.example" className="flex items-center gap-1.5 hover:underline"><Mail size={15} /> Email Us</a>
          <Link href="/help#contact" className="flex items-center gap-1.5 hover:underline"><MessageCircle size={15} /> Live Chat</Link>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- main view
export function CheckoutView() {
  const params = useSearchParams();
  const router = useRouter();
  const rental = params.get("mode") === "rental";
  const step = (params.get("step") as CheckoutStep) || "shipping";
  const orderId = params.get("order");
  const go = (s: CheckoutStep, extra = "") => router.push(`/checkout?${rental ? "mode=rental&" : ""}step=${s}${extra}`, { scroll: true });

  const store = useCheckoutStore();
  const { user } = useSession();
  const addressesQuery = useAddresses();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const savedAddresses = useMemo(() => addressesQuery.data ?? [], [addressesQuery.data]);
  const { data: recentTx } = useTransactions({ type: "all", period: "all", page: 1 });
  const { data: options } = useCheckoutOptions();
  const { pickupDate, returnDate } = useRentalStore();
  const cart = useCart(rental ? undefined : store.shippingMethod);
  const rentalCart = useRentalCart(rental ? pickupDate : undefined, rental ? returnDate : undefined);
  const placeOrder = usePlaceOrder();
  const placeRental = usePlaceRental();
  const [errors, setErrors] = useState<Errors>({});
  const [placed, setPlaced] = useState<Order | null>(null);
  const [addressLabel, setAddressLabel] = useState("");
  const prefilledRef = useRef(false);

  const needsAddress = !rental || store.deliveryMethod === "delivery";

  const sameAddress = (a: Address, b: Address) =>
    a.name.trim().toLowerCase() === b.name.trim().toLowerCase() &&
    a.address.trim().toLowerCase() === b.address.trim().toLowerCase() &&
    a.city.trim().toLowerCase() === b.city.trim().toLowerCase() &&
    a.postalCode.trim().toLowerCase() === b.postalCode.trim().toLowerCase();

  const toPlainAddress = (a: Address): Address => ({
    name: a.name,
    phone: a.phone,
    address: a.address,
    city: a.city,
    postalCode: a.postalCode,
    country: a.country,
  });

  // Auto-fill once from DB saved addresses or the most recent order if form is blank.
  useEffect(() => {
    if (prefilledRef.current) return;
    if (store.address.address.trim()) {
      prefilledRef.current = true;
      return;
    }
    const defaultDbAddress = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];
    const lastOrderAddress = recentTx?.items.find((item) => item.shippingAddress)?.shippingAddress;
    const candidate = defaultDbAddress ? toPlainAddress(defaultDbAddress) : lastOrderAddress;
    if (candidate) {
      store.set({ address: candidate });
      prefilledRef.current = true;
    } else if (user?.name && !store.address.name) {
      store.set({ address: { ...store.address, name: user.name } });
    }
  }, [recentTx, savedAddresses, store, user?.name]);

  // ------------------------------------------------ success screen
  if (step === "done")
    return (
      <div className="mx-auto max-w-xl py-6 text-center">
        <CircleCheckBig size={56} strokeWidth={1.3} className="mx-auto text-success" />
        <h1 className="mt-5 text-3xl font-bold">{rental ? "Your rental is booked!" : "Thank you for your order!"}</h1>
        <p className="mt-2 text-muted">
          {placed?.payment?.virtualAccount
            ? `Transfer ${formatMoney(placed.total)} to virtual account ${placed.payment.virtualAccount} to complete your order.`
            : "We've sent a confirmation to your notifications. You can track everything from Transactions."}
        </p>
        {placed && <p className="mt-4 rounded-lg bg-surface px-4 py-3 font-medium">Order number: {placed.number}</p>}
        <div className="mt-7 flex justify-center gap-3">
          <ButtonLink href={orderId ? `/transactions/${orderId}` : "/transactions"} variant="dark" size="lg">
            View {rental ? "Rental" : "Order"}
          </ButtonLink>
          <ButtonLink href="/shop" variant="outline" size="lg">
            Continue Shopping
          </ButtonLink>
        </div>
      </div>
    );

  const validateShipping = () => {
    const e = needsAddress ? validateAddress(store.address, "shippingAddress") : {};
    setErrors(e);
    return !Object.keys(e).length;
  };
  const validatePayment = () => {
    let e: Errors = {};
    if (store.paymentMethod === "card") e = { ...e, ...validateCard(store.card) };
    if (!store.billingSame) e = { ...e, ...validateAddress(store.billingAddress, "billingAddress") };
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = () => {
    if (!validateShipping()) return go("shipping");
    if (!validatePayment()) return go("payment");
    const card = store.paymentMethod === "card" ? store.card : undefined;
    const onError = (e: unknown) => {
      const fields = fieldErrors(e);
      if (Object.keys(fields).length) setErrors(fields);
      toast.error(messageFor(e));
    };
    const onSuccess = (t: Order) => {
      if (needsAddress && store.saveAddress && !savedAddresses.some((a) => sameAddress(a, store.address))) {
        createAddress.mutate({
          ...toPlainAddress(store.address),
          label: addressLabel.trim() || null,
          isDefault: savedAddresses.length === 0,
        });
      }
      setPlaced(t);
      setAddressLabel("");
      store.set({ card: { number: "", name: "", expiry: "", cvv: "" }, notes: "" });
      go("done", `&order=${t.id}`);
    };
    if (rental)
      placeRental.mutate(
        { pickupDate, returnDate, deliveryMethod: store.deliveryMethod, shippingAddress: needsAddress ? store.address : null, paymentMethod: store.paymentMethod, card },
        { onSuccess, onError },
      );
    else
      placeOrder.mutate(
        {
          shippingAddress: store.address,
          shippingMethod: store.shippingMethod,
          paymentMethod: store.paymentMethod,
          card,
          billingSameAsShipping: store.billingSame,
          billingAddress: store.billingSame ? undefined : store.billingAddress,
          notes: store.notes,
        },
        { onSuccess, onError },
      );
  };

  const methodLabel = options?.paymentMethods.find((m) => m.id === store.paymentMethod)?.label;

  const main = (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0">
        {/* ------------------------------------------------ SHIPPING */}
        {(step === "shipping" || step === "cart") && (
          <>
            <h1 className="text-[34px] font-bold tracking-tight">{rental ? "Delivery" : "Shipping"}</h1>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-muted">
              <ShieldCheck size={16} /> Your details are only used to deliver your gear.
            </p>
            {rental && (
              <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl bg-surface p-4 text-sm">
                <CalendarDays size={20} />
                <span>
                  <span className="font-semibold">{formatDateWithDay(pickupDate)}</span> → <span className="font-semibold">{formatDateWithDay(returnDate)}</span>
                </span>
                <Link href="/rent" className="ml-auto text-brand-700 underline dark:text-brand-300">Change dates</Link>
              </div>
            )}

            <h2 className="mb-3 mt-7 text-lg font-semibold">1. {rental ? "How do you want to get your gear?" : "Delivery method"}</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {rental
                ? [
                    { id: "delivery" as const, label: "Home Delivery", eta: "Delivered the day before pick-up", price: (rentalCart.data?.summary.delivery ?? 0) || 0, icon: "delivery" },
                    { id: "pickup" as const, label: "Store Pickup", eta: "Pick up at Nomad Denver", price: 0, icon: "pickup" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => store.set({ deliveryMethod: m.id })}
                      aria-pressed={store.deliveryMethod === m.id}
                      className={cn("rounded-xl border bg-card p-4 text-left transition", store.deliveryMethod === m.id ? "border-brand-800 ring-1 ring-brand-800" : "border-line hover:border-brand-400")}
                    >
                      <NomadIcon name={m.icon} size={36} />
                      <p className="mt-2 text-sm font-semibold">{m.label}</p>
                      <p className="text-xs text-muted">{m.eta}</p>
                      <p className="mt-1.5 text-sm font-medium">{m.price ? formatMoney(m.price) : "Free"}</p>
                    </button>
                  ))
                : options?.shippingMethods.map((m) => {
                    const free = m.id === "standard" && cart.data?.summary.eligibleForFreeShipping;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => store.set({ shippingMethod: m.id })}
                        aria-pressed={store.shippingMethod === m.id}
                        className={cn("rounded-xl border bg-card p-4 text-left transition", store.shippingMethod === m.id ? "border-brand-800 ring-1 ring-brand-800" : "border-line hover:border-brand-400")}
                      >
                        <NomadIcon name={m.id === "pickup" ? "pickup" : "delivery"} size={36} />
                        <p className="mt-2 text-sm font-semibold">{m.label}</p>
                        <p className="text-xs text-muted">{m.eta}</p>
                        <p className="mt-1.5 text-sm font-medium">{free || !m.price ? "Free" : formatMoney(m.price)}</p>
                      </button>
                    );
                  })}
            </div>

            {needsAddress && (
              <>
                <div className="mb-3 mt-8 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">2. {rental ? "Delivery address" : "Shipping address"}</h2>
                  <button
                    type="button"
                    onClick={() => store.set({ address: EMPTY_ADDRESS })}
                    className="text-xs font-medium text-muted underline hover:text-ink"
                  >
                    Clear fields
                  </button>
                </div>

                {savedAddresses.length > 0 && (
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                      <BookmarkCheck size={14} className="text-brand-600" /> Saved addresses:
                    </span>
                    {savedAddresses.map((saved) => {
                      const active = sameAddress(saved, store.address);
                      return (
                        <span key={saved.id} className="inline-flex items-center overflow-hidden rounded-lg border border-line bg-card text-xs">
                          <button
                            type="button"
                            onClick={() => store.set({ address: toPlainAddress(saved) })}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-1.5 font-medium transition hover:bg-surface",
                              active && "bg-brand-800 text-white hover:bg-brand-900",
                            )}
                          >
                            {saved.isDefault && <Star size={11} className="fill-current" />}
                            <span>{saved.label ? `${saved.label} · ` : ""}{saved.name} · {saved.city}</span>
                          </button>
                          {!saved.isDefault && (
                            <button
                              type="button"
                              aria-label={`Set ${saved.name} address as default`}
                              title="Set as default"
                              disabled={updateAddress.isPending}
                              onClick={() =>
                                updateAddress.mutate(
                                  { id: saved.id, body: { isDefault: true } },
                                  { onSuccess: () => toast.success("Default address updated") },
                                )
                              }
                              className="border-l border-line px-2 py-1.5 text-muted hover:bg-surface hover:text-brand-700"
                            >
                              <Star size={12} />
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={`Remove saved address for ${saved.name}`}
                            disabled={deleteAddress.isPending}
                            onClick={() =>
                              deleteAddress.mutate(saved.id, {
                                onSuccess: () => toast.success("Saved address removed"),
                              })
                            }
                            className="border-l border-line px-2 py-1.5 text-muted hover:bg-destructive-light hover:text-destructive"
                          >
                            <Trash2 size={12} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="card p-5">
                  <AddressForm value={store.address} onChange={(address) => store.set({ address })} errors={errors} prefix="shippingAddress" />
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
                      <input
                        type="checkbox"
                        checked={store.saveAddress}
                        onChange={(e) => store.set({ saveAddress: e.target.checked })}
                        className="h-4 w-4 accent-brand-800"
                      />
                      Save this address to my account for future checkouts
                    </label>
                    <div className="flex items-center gap-2">
                      {store.saveAddress && (
                        <Input
                          aria-label="Address label"
                          placeholder="Label (e.g. Home)"
                          value={addressLabel}
                          onChange={(e) => setAddressLabel(e.target.value)}
                          className="h-9 w-40 text-xs"
                        />
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        loading={createAddress.isPending}
                        onClick={() => {
                          if (!validateShipping()) return;
                          createAddress.mutate(
                            {
                              ...toPlainAddress(store.address),
                              label: addressLabel.trim() || null,
                              isDefault: savedAddresses.length === 0,
                            },
                            {
                              onSuccess: () => {
                                setAddressLabel("");
                                toast.success("Address saved to your account");
                              },
                            },
                          );
                        }}
                      >
                        <BookmarkCheck size={14} /> Save Now
                      </Button>
                    </div>
                  </div>
                  {!rental && (
                    <Field label="Order notes (optional)" htmlFor="notes" className="mt-4">
                      <textarea id="notes" rows={2} value={store.notes} onChange={(e) => store.set({ notes: e.target.value })} placeholder="E.g. leave at the front desk" className="field h-auto py-2.5" />
                    </Field>
                  )}
                </div>
              </>
            )}

            <div className="mt-7 flex items-center justify-between">
              <Link href={rental ? "/rent" : "/cart"} className="flex items-center gap-2 text-sm font-medium hover:underline">
                <ArrowLeft size={16} /> Back to {rental ? "Rental" : "Cart"}
              </Link>
              <Button size="lg" variant="dark" onClick={() => validateShipping() && go("payment")}>
                Continue to Payment <ArrowRight size={16} />
              </Button>
            </div>
          </>
        )}

        {/* ------------------------------------------------ PAYMENT */}
        {step === "payment" && (
          <>
            <h1 className="text-[34px] font-bold tracking-tight">Payment</h1>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-muted">
              <ShieldCheck size={16} /> All transactions are secure and encrypted.
            </p>
            <h2 className="mb-3 mt-7 text-lg font-semibold">1. Choose a payment method</h2>
            <PaymentMethods errors={errors} />

            {!rental && (
              <>
                <h2 className="mb-3 mt-7 text-lg font-semibold">2. Billing Address</h2>
                <div className="rounded-xl border border-line bg-card">
                  <div className="flex flex-wrap gap-x-16 gap-y-3 px-5 py-4 text-sm">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input type="radio" name="billing" className="h-4 w-4 accent-brand-800" checked={store.billingSame} onChange={() => store.set({ billingSame: true })} />
                      Same as shipping address
                    </label>
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input type="radio" name="billing" className="h-4 w-4 accent-brand-800" checked={!store.billingSame} onChange={() => store.set({ billingSame: false })} />
                      Use a different billing address
                    </label>
                  </div>
                  {!store.billingSame && (
                    <div className="border-t border-line p-5">
                      <AddressForm value={store.billingAddress} onChange={(billingAddress) => store.set({ billingAddress })} errors={errors} prefix="billingAddress" />
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="mt-5 flex gap-3.5 rounded-xl bg-surface p-5">
              <ShieldCheck size={26} strokeWidth={1.4} className="shrink-0" />
              <p className="text-sm">
                <span className="font-semibold">Your payment is secure</span>
                <br />
                <span className="text-muted">We use industry-standard encryption to keep your information safe.</span>
              </p>
            </div>

            <div className="mt-7 flex items-start justify-between gap-4">
              <button type="button" onClick={() => go("shipping")} className="mt-3 flex items-center gap-2 text-sm font-medium hover:underline">
                <ArrowLeft size={16} /> Back to {rental ? "Delivery" : "Shipping"}
              </button>
              <div className="text-center">
                <Button size="lg" variant="dark" className="min-w-[220px]" onClick={() => validatePayment() && go("review")}>
                  <LockKeyhole size={16} /> Review Order
                </Button>
                <p className="mt-2 text-xs text-muted">You won&apos;t be charged yet</p>
              </div>
            </div>
          </>
        )}

        {/* ------------------------------------------------ REVIEW */}
        {step === "review" && (() => {
          const shippingMeta = options?.shippingMethods.find((m) => m.id === store.shippingMethod);
          const reviewItems = rental
            ? (rentalCart.data?.items ?? []).map((it) => ({
                id: it.id,
                product: it.product,
                qty: it.qty,
                meta: `${formatMoney(it.product.rentPricePerDay ?? 0)} / night × ${rentalCart.data?.summary.nights ?? 1} nights`,
                amount: (it.product.rentPricePerDay ?? 0) * it.qty * (rentalCart.data?.summary.nights ?? 1),
              }))
            : (cart.data?.items ?? []).map((it) => ({
                id: it.id,
                product: it.product,
                qty: it.qty,
                meta: [it.size && `Size: ${it.size}`, it.color && `Color: ${it.color}`].filter(Boolean).join(" · "),
                amount: it.product.price * it.qty,
              }));
          const finalTotal = rental
            ? rentalCart.data?.summary
              ? store.deliveryMethod === "pickup"
                ? rentalCart.data.summary.total - rentalCart.data.summary.delivery
                : rentalCart.data.summary.total
              : 0
            : cart.data?.summary.total ?? 0;

          return (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <Badge tone="brand" className="mb-2">Final Step · Ready to Confirm</Badge>
                  <h1 className="text-[34px] font-bold tracking-tight">Review Your {rental ? "Rental" : "Order"}</h1>
                  <p className="mt-1 text-sm text-muted">Double-check your items, delivery details, and payment method before confirming.</p>
                </div>
                <div className="rounded-xl border border-line bg-surface px-4 py-2.5 text-right">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Total Payable</p>
                  <p className="text-xl font-bold tabular-nums text-brand-800 dark:text-brand-200">{formatMoney(finalTotal)}</p>
                </div>
              </div>

              {/* Rental schedule banner */}
              {rental && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-800 dark:bg-brand-950/50">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-800 text-white">
                      <CalendarDays size={18} />
                    </span>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted">Rental Window</p>
                      <p className="text-sm font-semibold text-ink">
                        {formatDateWithDay(pickupDate)} → {formatDateWithDay(returnDate)}{" "}
                        <span className="font-normal text-muted">({pluralize(rentalCart.data?.summary.nights ?? 1, "night")})</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="success">Deposit Waived</Badge>
                    <Link href="/rent" className="text-xs font-medium text-brand-700 underline dark:text-brand-300">
                      Change dates
                    </Link>
                  </div>
                </div>
              )}

              {/* Items review list */}
              <div className="card mt-6 overflow-hidden">
                <div className="flex items-center justify-between border-b border-line bg-surface/60 px-5 py-3.5">
                  <p className="inline-flex items-center gap-2 text-sm font-semibold">
                    <Package size={16} className="text-brand-700 dark:text-brand-300" />
                    Items in Your {rental ? "Rental" : "Order"} ({reviewItems.reduce((sum, item) => sum + item.qty, 0)})
                  </p>
                  <Link href={rental ? "/rent" : "/cart"} className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300">
                    Edit {rental ? "rental" : "cart"}
                  </Link>
                </div>
                <ul className="divide-y divide-line">
                  {reviewItems.map((item) => (
                    <li key={item.id} className="flex items-center gap-4 px-5 py-3.5">
                      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface ring-1 ring-line">
                        <ProductImage src={item.product.image} alt={item.product.name} category={item.product.category} fallbackIcon={item.product.fallbackIcon} sizes="64px" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{item.product.name}</p>
                        <p className="truncate text-xs text-muted">{item.product.subtitle}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                          <span className="rounded bg-surface px-2 py-0.5 font-medium text-ink">Qty {item.qty}</span>
                          {item.meta && <span>{item.meta}</span>}
                        </div>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-ink">{formatMoney(item.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Delivery & Payment details */}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-line bg-surface/60 px-5 py-3">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      {needsAddress ? <Truck size={16} className="text-brand-700 dark:text-brand-300" /> : <Store size={16} className="text-brand-700 dark:text-brand-300" />}
                      {needsAddress ? (rental ? "Delivery Address" : "Shipping & Delivery") : "Store Pick-up"}
                    </span>
                    <button type="button" onClick={() => go("shipping")} className="rounded-md border border-line bg-card px-2.5 py-1 text-xs font-medium text-ink transition hover:border-brand-400">
                      Edit
                    </button>
                  </div>
                  <div className="space-y-2 p-5 text-sm">
                    {needsAddress ? (
                      <>
                        <p className="font-semibold text-ink">{store.address.name}</p>
                        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
                          <MapPin size={14} className="mt-0.5 shrink-0 text-subtle" />
                          <span>
                            {store.address.address}
                            <br />
                            {store.address.city} {store.address.postalCode}, {store.address.country}
                            <br />
                            {store.address.phone}
                          </span>
                        </p>
                      </>
                    ) : (
                      <p className="text-xs leading-relaxed text-muted">
                        <span className="block font-semibold text-ink">Nomad Denver Flagship Store</span>
                        Ready for pickup 10:00 AM – 6:00 PM
                      </p>
                    )}
                    {!rental && shippingMeta && (
                      <div className="pt-1">
                        <Badge tone="neutral">{shippingMeta.label} · {shippingMeta.eta}</Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-line bg-surface/60 px-5 py-3">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      <CreditCard size={16} className="text-brand-700 dark:text-brand-300" />
                      Payment Method
                    </span>
                    <button type="button" onClick={() => go("payment")} className="rounded-md border border-line bg-card px-2.5 py-1 text-xs font-medium text-ink transition hover:border-brand-400">
                      Edit
                    </button>
                  </div>
                  <div className="space-y-2.5 p-5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-ink">{methodLabel}</p>
                      <Badge tone={store.paymentMethod === "bank_transfer" ? "warning" : "success"}>
                        {store.paymentMethod === "bank_transfer" ? "Awaiting transfer" : "Ready"}
                      </Badge>
                    </div>
                    {store.paymentMethod === "card" && store.card.number && (
                      <p className="font-mono text-xs text-muted">
                        •••• •••• •••• {store.card.number.replace(/\D/g, "").slice(-4)} · Exp {store.card.expiry}
                      </p>
                    )}
                    {!rental && (
                      <p className="text-xs text-muted">
                        Billing: <span className="font-medium text-ink">{store.billingSame ? "Same as shipping address" : `${store.billingAddress.address}, ${store.billingAddress.city}`}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {store.notes.trim() && !rental && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-line bg-surface/70 px-5 py-3.5 text-sm">
                  <StickyNote size={16} className="mt-0.5 shrink-0 text-muted" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">Order Notes</p>
                    <p className="mt-0.5 text-ink">{store.notes}</p>
                  </div>
                </div>
              )}

              {/* Trust & policy banner */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-xs text-muted">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={18} className="shrink-0 text-success" />
                  <span>
                    <strong className="text-ink">Protected checkout.</strong> Free 30-day returns on delivered purchases & instant order tracking in Transactions.
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md bg-card px-2 py-1 font-medium text-ink ring-1 ring-line">
                  <Info size={13} className="text-muted" /> Demo payment — no real charge
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <button type="button" onClick={() => go("payment")} className="flex items-center gap-2 text-sm font-medium hover:underline">
                  <ArrowLeft size={16} /> Back to Payment
                </button>
                <Button size="lg" variant="dark" className="min-w-[240px]" onClick={submit} loading={placeOrder.isPending || placeRental.isPending}>
                  <LockKeyhole size={16} /> {rental ? `Confirm Rental · ${formatMoney(finalTotal)}` : `Place Order · ${formatMoney(finalTotal)}`}
                </Button>
              </div>
            </>
          );
        })()}
      </div>

      <aside>
        <SummaryPanel rental={rental} />
      </aside>
    </div>
  );

  const itemsQuery = (rental ? rentalCart : cart) as unknown as {
    data: { items: unknown[] } | undefined;
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  return (
    <QueryState
      query={itemsQuery}
      loading={<Skeleton className="h-[520px]" />}
      isEmpty={(d) => !d.items.length}
      empty={{
        title: rental ? "Your rental list is empty" : "Your cart is empty",
        description: "Add some gear before checking out.",
        action: (
          <ButtonLink href={rental ? "/rent" : "/shop"} variant="dark">
            {rental ? "Browse Rentals" : "Browse Gear"}
          </ButtonLink>
        ),
      }}
    >
      {() => main}
    </QueryState>
  );
}
