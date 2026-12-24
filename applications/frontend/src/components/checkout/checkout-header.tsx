"use client";

import { useSearchParams } from "next/navigation";
import {
  Check,
  ClipboardCheck,
  CreditCard,
  LockKeyhole,
  Menu,
  ShoppingCart,
  Tent,
  Truck,
} from "lucide-react";
import { cn } from "@/helpers/cn";
import { useUiStore } from "@/store/ui-store";

export const CHECKOUT_STEPS = [
  "cart",
  "shipping",
  "payment",
  "review",
] as const;
export type CheckoutStep = (typeof CHECKOUT_STEPS)[number] | "done";

/** Stepper Cart → Shipping → Payment → Review + label "Secure Checkout" (sesuai mockup Payment). */
export function CheckoutHeader() {
  const params = useSearchParams();
  const rental = params.get("mode") === "rental";
  const step = (params.get("step") as CheckoutStep) || "shipping";
  const current =
    step === "done"
      ? 4
      : CHECKOUT_STEPS.indexOf(step as (typeof CHECKOUT_STEPS)[number]);
  const setMobileNav = useUiStore((s) => s.setMobileNav);

  const items = [
    { label: rental ? "Rental" : "Cart", icon: rental ? Tent : ShoppingCart },
    { label: rental ? "Delivery" : "Shipping", icon: Truck },
    { label: "Payment", icon: CreditCard },
    { label: "Review", icon: ClipboardCheck },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-4 md:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMobileNav(true)}
          aria-label="Open menu"
          className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-card lg:hidden"
        >
          <Menu size={20} />
        </button>
        <ol
          className="scrollbar-none flex flex-1 items-center gap-2 overflow-x-auto sm:gap-3"
          aria-label="Checkout progress"
        >
          {items.map((it, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li
                key={it.label}
                className="flex shrink-0 items-center gap-2 sm:gap-3"
              >
                <span
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm",
                    active
                      ? "bg-accent-light/50 font-semibold text-ink dark:bg-accent/20"
                      : "text-muted",
                  )}
                >
                  <it.icon size={18} strokeWidth={1.6} />
                  {it.label}
                </span>
                {i < items.length - 1 && (
                  <span
                    className={cn(
                      "grid h-6 w-6 place-items-center rounded-full",
                      done
                        ? "bg-brand-100 text-brand-700 dark:bg-brand-800 dark:text-brand-200"
                        : "",
                    )}
                  >
                    {done ? (
                      <Check size={14} />
                    ) : (
                      <span className="h-px w-4 bg-line" />
                    )}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <div className="hidden items-center gap-2.5 md:flex">
          <LockKeyhole size={20} strokeWidth={1.6} />
          <span className="leading-tight">
            <span className="block text-sm font-semibold">Secure Checkout</span>
            <span className="block text-[11px] text-muted">
              256-bit SSL Encrypted
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
