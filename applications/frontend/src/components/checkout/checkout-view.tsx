"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CalendarDays,
  CircleCheckBig,
  CreditCard,
  Info,
  LockKeyhole,
  MapPin,
  Package,
  ShieldCheck,
  Star,
  StickyNote,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import { NomadIcon } from "@/components/ui/icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Badge, Skeleton } from "@/components/ui/misc";
import { validateAddress, validateCard, type FormErrors } from "@/constants/checkout";
import { useCart, useRentalCart } from "@/features/cart/hooks";
import { useCheckoutOptions, usePlaceOrder, usePlaceRental } from "@/features/checkout/hooks";
import { useSession } from "@/features/auth/hooks";
import { useAddresses, useCreateAddress, useDeleteAddress, useUpdateAddress } from "@/features/account/hooks";
import { useTransactions } from "@/features/transactions/hooks";
import { fieldErrors, messageFor } from "@/lib/error-messages";
import { QueryState } from "@/components/QueryState";
import { formatDateWithDay, formatMoney, pluralize } from "@/helpers/format";
import { cn } from "@/helpers/cn";
import { EMPTY_ADDRESS, useCheckoutStore } from "@/store/checkout-store";
import { useRentalStore } from "@/store/rental-store";
import { toast } from "@/store/toast-store";
import type { Address } from "@/types/checkout";
import type { Order } from "@/types/transactions";
import type { CheckoutStep } from "./checkout-header";
import { AddressForm, PaymentMethods, SummaryPanel } from "./checkout-sections";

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
  const needsFallbackTx = !addressesQuery.isLoading && savedAddresses.length === 0 && !store.address.address.trim();
  const { data: recentTx } = useTransactions({ type: "all", period: "all", page: 1 }, needsFallbackTx);
  const { data: options } = useCheckoutOptions();
  const { pickupDate, returnDate } = useRentalStore();
  const cart = useCart(rental ? undefined : store.shippingMethod);
  const rentalCart = useRentalCart(rental ? pickupDate : undefined, rental ? returnDate : undefined);
  const placeOrder = usePlaceOrder();
  const placeRental = usePlaceRental();
  const [errors, setErrors] = useState<FormErrors>({});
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
    let e: FormErrors = {};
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
