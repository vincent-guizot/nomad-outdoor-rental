"use client";

import { useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import {
  CalendarDays,
  Droplet,
  Feather,
  Ruler,
  ShoppingCart,
  Sun,
  Tent,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, QtyStepper, Stars } from "@/components/ui/misc";
import { useRequireLogin } from "@/features/auth/hooks";
import { useAddToCart, useAddToRental } from "@/features/cart/hooks";
import { useHydrated } from "@/hooks/use-hydrated";
import { useAvailability } from "@/features/checkout/hooks";
import { formatMoney, toISODate } from "@/helpers/format";
import { cn } from "@/helpers/cn";
import { useRentalStore } from "@/store/rental-store";
import type { ProductDetail } from "@/types/catalog";
import { NomadIcon } from "@/components/ui/icon";
import { TRUST_ITEMS } from "@/components/layout/trust-bar";
import Link from "next/link";
import { WishlistButton } from "./product-actions";

/** Nama warna varian → kelas token swatch (warna asli ada di styles/tokens.css). */
const SWATCH: Record<string, string> = {
  Green: "bg-swatch-green",
  Grey: "bg-swatch-grey",
  Red: "bg-swatch-red",
  Black: "bg-swatch-black",
  Blue: "bg-swatch-blue",
  Brown: "bg-swatch-brown",
  Orange: "bg-swatch-orange",
  Navy: "bg-swatch-navy",
  Silver: "bg-swatch-silver",
  "Silver/Black": "bg-swatch-grey",
  Clear: "bg-swatch-clear",
};

const SPEC_ICONS = {
  weight: Feather,
  capacity: Users,
  season: Sun,
  waterproof: Droplet,
} as const;
const SPEC_LABELS = {
  weight: "Lightweight",
  capacity: "Capacity",
  season: "Use",
  waterproof: "Waterproof",
} as const;

type Mode = "buy" | "rent";

function usePurchaseState(product: ProductDetail) {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(
    params.get("mode") === "rent" && product.isRentable ? "rent" : "buy",
  );
  const [checkDates, setCheckDates] = useState(false);
  const { pickupDate, returnDate, setDates } = useRentalStore();
  const hydrated = useHydrated();
  const availability = useAvailability(
    product.id,
    pickupDate,
    returnDate,
    hydrated &&
      product.isRentable &&
      (mode === "rent" || checkDates) &&
      pickupDate < returnDate,
  );
  return {
    mode,
    setMode,
    checkDates,
    setCheckDates,
    pickupDate,
    returnDate,
    setDates,
    hydrated,
    availability,
  };
}

const PurchaseContext = createContext<ReturnType<
  typeof usePurchaseState
> | null>(null);
const usePurchase = () => {
  const ctx = useContext(PurchaseContext);
  if (!ctx)
    throw new Error("usePurchase must be used inside <PurchaseProvider>");
  return ctx;
};

/** Menyimpan pilihan Beli/Sewa + tanggal sewa, dibagi antara kolom info & kartu opsi. */
export function PurchaseProvider({
  product,
  children,
}: {
  product: ProductDetail;
  children: React.ReactNode;
}) {
  const state = usePurchaseState(product);
  return (
    <PurchaseContext.Provider value={state}>
      {children}
    </PurchaseContext.Provider>
  );
}

/** Kolom tengah: nama, harga, spesifikasi singkat, warna, ukuran, qty, tombol utama. */
export function ProductInfo({ product }: { product: ProductDetail }) {
  const { mode, availability } = usePurchase();
  const [color, setColor] = useState(product.colors[0] ?? null);
  const [size, setSize] = useState(product.sizes[0] ?? null);
  const [qty, setQty] = useState(1);
  const addToCart = useAddToCart();
  const addToRental = useAddToRental();
  const requireLogin = useRequireLogin();

  const specs = (Object.keys(SPEC_ICONS) as (keyof typeof SPEC_ICONS)[]).filter(
    (k) => product.specs[k],
  );

  const submit = () => {
    if (mode === "buy") {
      if (requireLogin("Log in to add items to your cart"))
        addToCart.mutate({
          productId: product.id,
          qty,
          color,
          size,
          name: product.name,
        });
    } else if (requireLogin("Log in to start a rental")) {
      addToRental.mutate({ productId: product.id, qty, name: product.name });
    }
  };

  return (
    <div>
      {product.badge && (
        <Badge tone="brand" className="mb-3">
          {product.badge}
        </Badge>
      )}
      <h1 className="text-[28px] font-bold leading-tight tracking-tight md:text-[32px]">
        {product.name}
      </h1>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        {product.subtitle}
        {product.fallbackIcon && (
          <Link
            href={`/shop?category=${product.category}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface py-0.5 pl-1 pr-2.5 text-xs text-ink hover:bg-brand-100 dark:hover:bg-brand-800"
          >
            <NomadIcon name={product.fallbackIcon} size={20} />{" "}
            {product.subcategory}
          </Link>
        )}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <Stars value={product.rating} />
        <a href="#reviews" className="text-muted hover:text-ink">
          {product.rating.toFixed(1)} ({product.reviewCount} reviews)
        </a>
        <span className="text-line">|</span>
        <a
          href="#questions"
          className="font-medium text-brand-600 hover:underline dark:text-brand-300"
        >
          Ask a question
        </a>
      </div>
      <p className="mt-4 text-[28px] font-bold tabular-nums">
        {mode === "rent" && product.rentPricePerDay ? (
          <>
            {formatMoney(product.rentPricePerDay)}
            <span className="text-base font-normal text-muted"> / night</span>
          </>
        ) : (
          formatMoney(product.price)
        )}
      </p>
      <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
        {product.description}
      </p>

      {specs.length > 0 && (
        <ul className="mt-5 grid max-w-lg grid-cols-2 gap-4 border-y border-line py-4 sm:grid-cols-4">
          {specs.map((k) => {
            const Icon = SPEC_ICONS[k];
            return (
              <li key={k} className="text-center">
                <Icon
                  size={24}
                  strokeWidth={1.4}
                  className="mx-auto text-ink/80"
                />
                <p className="mt-1.5 text-[13px] font-medium">
                  {k === "capacity" ? product.specs[k] : SPEC_LABELS[k]}
                </p>
                <p className="text-xs text-muted">
                  {k === "capacity" ? "Capacity" : product.specs[k]}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {product.colors.length > 0 && (
        <fieldset className="mt-5">
          <legend className="mb-2.5 text-sm">
            Color: <span className="font-medium">{color}</span>
          </legend>
          <div className="flex gap-3">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={c}
                aria-pressed={c === color}
                className={cn(
                  "h-10 w-10 rounded-full border-2 transition",
                  SWATCH[c] ?? "bg-swatch-default",
                  c === color
                    ? "border-brand-800 ring-2 ring-brand-800 ring-offset-2 ring-offset-bg"
                    : "border-line hover:scale-105",
                )}
              />
            ))}
          </div>
        </fieldset>
      )}

      {product.sizes.length > 0 && (
        <fieldset className="mt-5">
          <legend className="mb-2.5 flex items-center gap-1.5 text-sm">
            <Ruler size={14} /> Size:{" "}
            <span className="font-medium">{size}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={s === size}
                className={cn(
                  "h-9 min-w-11 rounded-lg border px-3 text-sm transition",
                  s === size
                    ? "border-brand-800 bg-brand-800 text-white"
                    : "border-line bg-card hover:border-brand-400",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-5 flex items-center gap-4 text-sm">
        <span>Qty</span>
        <QtyStepper
          value={qty}
          onChange={setQty}
          max={
            mode === "rent" ? product.rentalStock : Math.max(product.stock, 1)
          }
          size="sm"
        />
      </div>

      <div className="mt-5 flex max-w-lg gap-3">
        <Button
          size="lg"
          variant="dark"
          className="flex-1"
          onClick={submit}
          loading={addToCart.isPending || addToRental.isPending}
          disabled={
            mode === "buy"
              ? !product.inStock
              : availability.data?.available === false
          }
        >
          {mode === "buy" ? (
            <>
              <ShoppingCart size={18} />{" "}
              {product.inStock ? "Add to Cart" : "Out of Stock"}
            </>
          ) : (
            <>
              <Tent size={18} /> Add to Rental
            </>
          )}
        </Button>
        <WishlistButton
          product={product}
          size={20}
          className="h-12 w-12 rounded-lg border border-line bg-card shadow-none"
        />
      </div>

      <ul className="mt-5 flex max-w-lg flex-wrap gap-x-6 gap-y-3 text-xs">
        {TRUST_ITEMS.filter((x) => x.icon !== "support_24_7").map((x) => (
          <li key={x.label} className="flex items-center gap-2">
            <NomadIcon name={x.icon} size={26} />
            <span>
              <span className="block font-medium">{x.label}</span>
              <span className="text-muted">{x.desc}</span>
            </span>
          </li>
        ))}
      </ul>

      {product.featureInfo.length > 0 && (
        <section className="mt-6 max-w-lg" aria-labelledby="outdoor-features">
          <h2 id="outdoor-features" className="mb-2.5 text-sm font-semibold">
            Outdoor Features
          </h2>
          <ul className="flex flex-wrap gap-2">
            {product.featureInfo.map((f) => (
              <li key={f.slug}>
                <Link
                  href={`/shop?feature=${f.slug}`}
                  className="flex items-center gap-2 rounded-lg border border-line bg-card py-1.5 pl-2 pr-3 text-[13px] transition hover:border-brand-400"
                >
                  <NomadIcon name={f.icon} size={24} /> {f.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {product.activityInfo.length > 0 && (
        <section className="mt-5 max-w-lg" aria-labelledby="perfect-for">
          <h2 id="perfect-for" className="mb-2.5 text-sm font-semibold">
            Perfect For
          </h2>
          <ul className="flex flex-wrap gap-3">
            {product.activityInfo.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/shop?activity=${a.slug}`}
                  className="group flex w-[76px] flex-col items-center gap-1 text-center text-[11.5px] text-muted hover:text-ink"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-surface transition group-hover:bg-brand-100 dark:group-hover:bg-brand-800">
                    <NomadIcon name={a.icon} size={30} />
                  </span>
                  {a.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Kartu kanan: stok, pilihan Buy New / Rent This Gear, cek ketersediaan sewa. */
export function PurchaseOptions({ product }: { product: ProductDetail }) {
  const {
    mode,
    setMode,
    checkDates,
    setCheckDates,
    pickupDate,
    returnDate,
    setDates,
    hydrated,
    availability,
  } = usePurchase();
  const today = toISODate(new Date());

  // Link "#rent" (mis. dari kartu Rent) langsung memilih mode sewa.
  useEffect(() => {
    const onHash = () =>
      window.location.hash === "#rent" && product.isRentable && setMode("rent");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [product.isRentable, setMode]);

  return (
    <div className="card p-5">
      <p
        className={cn(
          "flex items-start gap-2 text-sm",
          product.inStock ? "text-ink" : "text-destructive",
        )}
      >
        {product.inStock ? (
          <NomadIcon name="verified" size={22} alt="Verified" />
        ) : (
          <XCircle size={18} className="mt-0.5" />
        )}
        <span>
          <span className="block font-medium">
            {product.inStock ? "In Stock" : "Out of Stock"}
          </span>
          <span className="text-xs text-muted">
            {product.inStock
              ? "Ships within 24 hours"
              : "Join the wishlist to get notified"}
          </span>
        </span>
      </p>

      <div className="mt-4 space-y-4 border-t border-line pt-4">
        <label className="block cursor-pointer">
          <span className="flex items-center justify-between text-sm font-semibold">
            Buy New{" "}
            <span className="tabular-nums">{formatMoney(product.price)}</span>
          </span>
          <span className="mt-2 flex items-start gap-2.5 text-xs text-muted">
            <input
              type="radio"
              name="mode"
              className="mt-0.5 h-4 w-4 accent-brand-700"
              checked={mode === "buy"}
              onChange={() => setMode("buy")}
            />
            <span className="flex-1">
              Brand new product with full manufacturer warranty.
            </span>
            <NomadIcon name="warranty" size={22} alt="Warranty" />
          </span>
        </label>
        {product.isRentable && (
          <label className="block cursor-pointer border-t border-line pt-4">
            <span className="flex items-center justify-between text-sm font-semibold">
              Rent This Gear
              <span className="text-xs font-medium tabular-nums">
                From {formatMoney(product.rentPricePerDay ?? 0)} / night
              </span>
            </span>
            <span className="mt-2 flex items-start gap-2.5 text-xs text-muted">
              <input
                type="radio"
                name="mode"
                className="mt-0.5 h-4 w-4 accent-brand-700"
                checked={mode === "rent"}
                onChange={() => setMode("rent")}
              />
              Flexible rental periods with delivery and returns.
            </span>
          </label>
        )}
      </div>

      {product.isRentable && (
        <div className="mt-4">
          {(mode === "rent" || checkDates) && hydrated && (
            <div className="mb-3 grid grid-cols-2 gap-2">
              <label className="text-xs text-muted">
                Pick-up
                <input
                  type="date"
                  min={today}
                  value={pickupDate}
                  onChange={(e) => setDates(e.target.value, returnDate)}
                  className="field mt-1 h-9 px-2 text-xs"
                />
              </label>
              <label className="text-xs text-muted">
                Return
                <input
                  type="date"
                  min={pickupDate}
                  value={returnDate}
                  onChange={(e) => setDates(pickupDate, e.target.value)}
                  className="field mt-1 h-9 px-2 text-xs"
                />
              </label>
            </div>
          )}
          {availability.data && (mode === "rent" || checkDates) && (
            <p
              className={cn(
                "mb-3 rounded-lg px-3 py-2 text-xs",
                availability.data.available
                  ? "bg-success-light text-success"
                  : "bg-destructive-light text-destructive",
              )}
            >
              {availability.data.available
                ? `Available · ${availability.data.remaining} left · ${availability.data.nights} ${availability.data.nights === 1 ? "night" : "nights"} ≈ ${formatMoney(availability.data.estimate.total)}`
                : "Not available for these dates — try different dates."}
            </p>
          )}
          {mode === "buy" && !checkDates && (
            <Button
              variant="outline"
              className="w-full bg-surface"
              onClick={() => setCheckDates(true)}
            >
              <CalendarDays size={16} /> Check Rental Availability
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
