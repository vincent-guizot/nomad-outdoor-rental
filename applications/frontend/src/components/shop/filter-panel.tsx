"use client";

import { useState } from "react";
import { Plus, Minus, Star } from "lucide-react";
import { NomadIcon } from "@/components/ui/icon";
import {
  useBrands,
  useCategories,
  useOutdoorActivities,
  useOutdoorFeatures,
} from "@/features/catalog/hooks";
import type { Filters } from "@/hooks/use-url-filters";
import { cn } from "@/helpers/cn";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-line py-5 first:pt-0 last:border-0">
      <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-ink">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Slider harga dua sisi (min & max) + input angka. */
function PriceRange({
  min,
  max,
  value,
  onCommit,
}: {
  min: number;
  max: number;
  value: [number, number];
  onCommit: (v: [number, number]) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);
  // Sinkronkan draft saat filter di URL berubah dari luar (mis. tombol reset).
  if (synced[0] !== value[0] || synced[1] !== value[1]) {
    setSynced(value);
    setDraft(value);
  }
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const commit = (v: [number, number]) =>
    onCommit([Math.min(v[0], v[1]), Math.max(v[0], v[1])]);
  const thumb =
    "pointer-events-none absolute inset-0 h-1.5 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand-800 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-800";

  return (
    <div>
      <div className="relative mx-1 mb-4 mt-2 h-1.5 rounded-full bg-line">
        <div
          className="absolute h-1.5 rounded-full bg-brand-700"
          style={{
            left: `${pct(Math.min(...draft))}%`,
            right: `${100 - pct(Math.max(...draft))}%`,
          }}
        />
        <input
          type="range"
          aria-label="Minimum price"
          min={min}
          max={max}
          value={draft[0]}
          onChange={(e) => setDraft([Number(e.target.value), draft[1]])}
          onPointerUp={() => commit(draft)}
          onKeyUp={() => commit(draft)}
          className={thumb}
        />
        <input
          type="range"
          aria-label="Maximum price"
          min={min}
          max={max}
          value={draft[1]}
          onChange={(e) => setDraft([draft[0], Number(e.target.value)])}
          onPointerUp={() => commit(draft)}
          onKeyUp={() => commit(draft)}
          className={thumb}
        />
      </div>
      <div className="flex items-center gap-2 text-xs text-muted">
        {[0, 1].map((i) => (
          <label
            key={i}
            className="flex h-9 flex-1 items-center gap-1 rounded-lg border border-line bg-card px-2.5"
          >
            <span>$</span>
            <input
              type="number"
              inputMode="numeric"
              aria-label={i === 0 ? "Minimum price" : "Maximum price"}
              min={min}
              max={max}
              value={draft[i]}
              onChange={(e) => {
                const v = [...draft] as [number, number];
                v[i] = Number(e.target.value);
                setDraft(v);
              }}
              onBlur={() => commit(draft)}
              onKeyDown={(e) => e.key === "Enter" && commit(draft)}
              className="w-full bg-transparent text-sm text-ink outline-none"
            />
          </label>
        ))}
      </div>
      {draft[0] === draft[1] && draft[0] === 0 ? null : (
        <p className="sr-only">
          Price from ${draft[0]} to ${draft[1]}
        </p>
      )}
    </div>
  );
}

export function FilterPanel({
  filters,
  update,
  mode,
  className,
  children,
}: {
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  mode: "shop" | "rent";
  className?: string;
  children?: React.ReactNode;
}) {
  const { data: categories } = useCategories();
  const { data: brands } = useBrands(mode === "rent");
  const { data: activities } = useOutdoorActivities(mode === "rent");
  const { data: features } = useOutdoorFeatures();
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const visibleActivities = (activities ?? [])
    .filter((a) => a.productCount || filters.activity.includes(a.slug))
    .slice(0, showAllActivities ? undefined : 6);
  const priceMax = mode === "rent" ? 50 : 600;
  const visibleBrands = showAllBrands ? brands : brands?.slice(0, 6);

  const toggle = (
    key: "category" | "brand" | "activity" | "feature",
    value: string,
  ) => {
    const current = filters[key];
    update({
      [key]: current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value],
    });
  };

  return (
    <div className={cn("text-sm", className)}>
      {children}

      <Section title="Category">
        <ul className="space-y-0.5">
          <li>
            <button
              type="button"
              onClick={() => update({ category: [] })}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition hover:bg-surface",
                !filters.category.length && "bg-surface font-medium",
              )}
            >
              <span
                className={cn(
                  "h-3.5 w-3.5 rounded-sm border",
                  !filters.category.length
                    ? "border-brand-700 bg-brand-700"
                    : "border-subtle",
                )}
              />
              All Categories
            </button>
          </li>
          {categories?.map((c) => {
            const on = filters.category.includes(c.slug);
            return (
              <li key={c.slug}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle("category", c.slug)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-muted transition hover:bg-surface hover:text-ink",
                    on && "font-medium text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "h-3.5 w-3.5 rounded-sm border transition",
                      on ? "border-brand-700 bg-brand-700" : "border-subtle",
                    )}
                  />
                  <span className="flex-1">{c.name}</span>
                  {mode === "shop" && (
                    <span className="text-xs text-subtle">
                      {c.productCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Activity">
        <ul className="space-y-0.5">
          {visibleActivities.map((a) => {
            const on = filters.activity.includes(a.slug);
            return (
              <li key={a.slug}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle("activity", a.slug)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2 py-1 text-left text-muted transition hover:bg-surface hover:text-ink",
                    on && "bg-brand-100 font-medium text-ink dark:bg-brand-800",
                  )}
                >
                  <NomadIcon name={a.icon} size={22} />
                  <span className="flex-1">{a.name}</span>
                  <span className="text-xs text-subtle">{a.productCount}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {(activities?.filter((a) => a.productCount).length ?? 0) > 6 && (
          <button
            type="button"
            onClick={() => setShowAllActivities((s) => !s)}
            className="mt-2.5 flex items-center gap-1.5 text-xs text-muted hover:text-ink"
          >
            {showAllActivities ? <Minus size={13} /> : <Plus size={13} />}{" "}
            {showAllActivities ? "Show less" : "Show all activities"}
          </button>
        )}
      </Section>

      <Section title={mode === "rent" ? "Price per night" : "Price range"}>
        <PriceRange
          min={0}
          max={priceMax}
          value={[filters.minPrice ?? 0, filters.maxPrice ?? priceMax]}
          onCommit={([lo, hi]) =>
            update({
              minPrice: lo > 0 ? lo : undefined,
              maxPrice: hi < priceMax ? hi : undefined,
            })
          }
        />
      </Section>

      <Section title="Brand">
        <ul className="space-y-1.5">
          <li>
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                className="h-4 w-4 accent-brand-700"
                checked={!filters.brand.length}
                onChange={() => update({ brand: [] })}
              />
              All Brands
            </label>
          </li>
          {visibleBrands?.map((b) => (
            <li key={b.name}>
              <label className="flex cursor-pointer items-center gap-2.5 text-muted hover:text-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-brand-700"
                  checked={filters.brand.includes(b.name)}
                  onChange={() => toggle("brand", b.name)}
                />
                <span className="flex-1">{b.name}</span>
                <span className="text-xs text-subtle">{b.productCount}</span>
              </label>
            </li>
          ))}
        </ul>
        {brands && brands.length > 6 && (
          <button
            type="button"
            onClick={() => setShowAllBrands((s) => !s)}
            className="mt-2.5 flex items-center gap-1.5 text-xs text-muted hover:text-ink"
          >
            {showAllBrands ? <Minus size={13} /> : <Plus size={13} />}{" "}
            {showAllBrands ? "Show less" : "Show more"}
          </button>
        )}
      </Section>

      <Section title="Outdoor Features">
        <div className="flex flex-wrap gap-1.5">
          {features?.map((f) => {
            const on = filters.feature.includes(f.slug);
            return (
              <button
                key={f.slug}
                type="button"
                aria-pressed={on}
                title={f.name}
                onClick={() => toggle("feature", f.slug)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs transition",
                  on
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-line bg-card text-muted hover:border-brand-400 hover:text-ink",
                )}
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white">
                  <NomadIcon name={f.icon} size={18} />
                </span>
                {f.name}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Rating">
        <ul className="space-y-1.5">
          {[4.5, 4, 3, 2].map((r) => (
            <li key={r}>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="radio"
                  name={`rating-${mode}`}
                  className="h-4 w-4 accent-brand-700"
                  checked={filters.rating === r}
                  onChange={() => update({ rating: r })}
                />
                <span className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={13}
                      className={
                        i <= Math.floor(r)
                          ? "fill-warning text-warning"
                          : "fill-line text-line"
                      }
                    />
                  ))}
                </span>
                <span className="text-xs text-muted">{r} & up</span>
              </label>
            </li>
          ))}
          {filters.rating !== undefined && (
            <li>
              <button
                type="button"
                className="text-xs text-muted underline hover:text-ink"
                onClick={() => update({ rating: undefined })}
              >
                Any rating
              </button>
            </li>
          )}
        </ul>
      </Section>
    </div>
  );
}
