import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Minus, Plus, Star } from "lucide-react";
import { cn } from "@/helpers/cn";

// ---------------------------------------------------------------- Badge
const BADGE_TONES = {
  neutral: "bg-surface text-muted",
  brand: "bg-brand-100 text-brand-700 dark:bg-brand-800 dark:text-brand-200",
  sand: "bg-accent-light/70 text-accent-foreground dark:bg-accent/20",
  info: "bg-info-light text-info",
  success: "bg-success-light text-success",
  warning: "bg-warning-light text-warning-foreground",
  dark: "bg-brand-800/90 text-white",
  light: "bg-white text-brand-900",
};

export function Badge({
  tone = "brand",
  className,
  children,
}: {
  tone?: keyof typeof BADGE_TONES;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        BADGE_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

// ---------------------------------------------------------------- Rating
export function Rating({
  value,
  count,
  size = 13,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs text-muted",
        className,
      )}
    >
      <Star size={size} className="fill-warning text-warning" aria-hidden />
      <span className="text-ink/80">{value.toFixed(1)}</span>
      {count !== undefined && <span>({count})</span>}
      <span className="sr-only">out of 5 stars</span>
    </span>
  );
}

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="relative"
          style={{ width: size, height: size }}
        >
          <Star
            size={size}
            className="absolute inset-0 text-line"
            fill="currentColor"
          />
          <span
            className="absolute inset-0 overflow-hidden"
            style={{
              width: `${Math.min(Math.max(value - i + 1, 0), 1) * 100}%`,
            }}
          >
            <Star size={size} className="text-warning" fill="currentColor" />
          </span>
        </span>
      ))}
    </span>
  );
}

// ---------------------------------------------------------------- Qty stepper
export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const h = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-card">
      <button
        type="button"
        aria-label="Decrease quantity"
        className={cn(
          h,
          "grid place-items-center text-muted transition hover:text-ink disabled:opacity-40",
        )}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
      >
        <Minus size={14} />
      </button>
      <span
        className={cn(
          h,
          "grid place-items-center border-x border-line text-sm font-medium tabular-nums",
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={cn(
          h,
          "grid place-items-center text-muted transition hover:text-ink disabled:opacity-40",
        )}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- Pagination
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages: (number | "…")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (
      p === 1 ||
      p === totalPages ||
      Math.abs(p - page) <= 1 ||
      (page <= 2 && p <= 3)
    )
      pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  const btn =
    "grid h-9 min-w-9 place-items-center rounded-lg border px-2 text-sm transition";
  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-2"
    >
      <button
        className={cn(
          btn,
          "border-line bg-card text-muted hover:text-ink disabled:opacity-40",
        )}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              btn,
              p === page
                ? "border-brand-800 bg-brand-800 text-white"
                : "border-line bg-card text-ink hover:border-brand-400",
            )}
          >
            {p}
          </button>
        ),
      )}
      <button
        className={cn(
          btn,
          "border-line bg-card text-muted hover:text-ink disabled:opacity-40",
        )}
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}

// ---------------------------------------------------------------- Skeleton / Empty state
export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse rounded-lg bg-surface", className)} />
  );
}

export function SkeletonList({
  count,
  className,
}: {
  count: number;
  className: string;
}) {
  return Array.from({ length: count }, (_, index) => (
    <Skeleton key={index} className={className} />
  ));
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "card flex flex-col items-center px-6 py-14 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-surface text-brand-600">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// ---------------------------------------------------------------- Breadcrumb
export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-5 flex flex-wrap items-center gap-2 text-[13px] text-muted"
    >
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          {i > 0 && <ChevronRight size={14} className="text-subtle" />}
          {item.href ? (
            <Link href={item.href} className="transition hover:text-ink">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink" aria-current="page">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

// ---------------------------------------------------------------- Page header
export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight md:text-[34px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-xl text-[15px] text-muted">
            {description}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}
