"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { Select } from "@/components/ui/form";
import { cn } from "@/helpers/cn";

/** Baris jumlah hasil, pengurutan, dan filter di sisi kanan. */
export function CatalogToolbar({
  from,
  to,
  total,
  noun,
  sort,
  sortOptions,
  onSort,
  onOpenFilters,
  activeCount,
  onReset,
  query,
  onClearQuery,
}: {
  from: number;
  to: number;
  total: number;
  noun: string;
  sort: string;
  sortOptions: { value: string; label: string }[];
  onSort: (v: string) => void;
  onOpenFilters: () => void;
  activeCount: number;
  onReset: () => void;
  query?: string;
  onClearQuery?: () => void;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 sm:gap-4">
      <p className="text-sm text-muted" aria-live="polite">
        {total
          ? `Showing ${from}–${to} of ${total} ${noun}`
          : `No ${noun} found`}
      </p>
      {query && (
        <span className="flex items-center gap-1.5 rounded-full bg-surface py-1 pl-3 pr-1.5 text-xs">
          “{query}”
          <button
            type="button"
            aria-label="Clear search"
            onClick={onClearQuery}
            className="grid h-5 w-5 place-items-center rounded-full hover:bg-line"
          >
            <X size={12} />
          </button>
        </span>
      )}
      {activeCount > 0 && (
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-muted underline hover:text-ink"
        >
          Clear all
        </button>
      )}
      <label
        className={cn("ml-auto flex items-center gap-2 text-sm text-muted")}
      >
        <span className="hidden sm:inline">Sort by:</span>
        <Select
          value={sort}
          onChange={(e) => onSort(e.target.value)}
          aria-label="Sort by"
          className="font-medium"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </label>
      <button
        type="button"
        onClick={onOpenFilters}
        className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-line bg-card px-4 text-sm font-medium shadow-card transition hover:border-brand-400 lg:w-[200px] lg:cursor-default lg:hover:border-line"
      >
        <SlidersHorizontal size={16} /> Filters
        {activeCount > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-700 px-1.5 text-[11px] text-white">
            {activeCount}
          </span>
        )}
      </button>
    </div>
  );
}

/** Panel filter jadi bottom-sheet/drawer di layar kecil. */
export function FilterDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Filters"
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[300px] max-w-[85vw] animate-fade-up flex-col bg-bg">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <p className="font-heading text-lg font-semibold">Filters</p>
          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-lg hover:bg-surface"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        <div className="border-t border-line p-4">
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full rounded-lg bg-brand-800 text-sm font-medium text-white"
          >
            Show results
          </button>
        </div>
      </div>
    </div>
  );
}
