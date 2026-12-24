"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

export interface Filters {
  q: string;
  category: string[];
  brand: string[];
  activity: string[];
  feature: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sort: string;
  page: number;
}

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
const num = (v: string | null) =>
  v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v);

/**
 * Filter Shop/Rent disimpan di URL (?category=tents&brand=MSR&sort=price-asc&page=2)
 * supaya bisa di-bookmark, dibagikan, dan tombol Back browser tetap bekerja.
 */
export function useUrlFilters(defaultSort: string) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters: Filters = useMemo(
    () => ({
      q: params.get("q") ?? "",
      category: list(params.get("category")),
      brand: list(params.get("brand")),
      activity: list(params.get("activity")),
      feature: list(params.get("feature")),
      minPrice: num(params.get("minPrice")),
      maxPrice: num(params.get("maxPrice")),
      rating: num(params.get("rating")),
      sort: params.get("sort") ?? defaultSort,
      page: Math.max(num(params.get("page")) ?? 1, 1),
    }),
    [params, defaultSort],
  );

  const update = useCallback(
    (patch: Partial<Filters>, { resetPage = true } = {}) => {
      const next = {
        ...filters,
        ...patch,
        ...(resetPage && !("page" in patch) ? { page: 1 } : {}),
      };
      const sp = new URLSearchParams();
      if (next.q) sp.set("q", next.q);
      if (next.category.length) sp.set("category", next.category.join(","));
      if (next.brand.length) sp.set("brand", next.brand.join(","));
      if (next.activity.length) sp.set("activity", next.activity.join(","));
      if (next.feature.length) sp.set("feature", next.feature.join(","));
      if (next.minPrice !== undefined)
        sp.set("minPrice", String(next.minPrice));
      if (next.maxPrice !== undefined)
        sp.set("maxPrice", String(next.maxPrice));
      if (next.rating) sp.set("rating", String(next.rating));
      if (next.sort && next.sort !== defaultSort) sp.set("sort", next.sort);
      if (next.page > 1) sp.set("page", String(next.page));
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, router, pathname, defaultSort],
  );

  const reset = useCallback(
    () => router.replace(pathname, { scroll: false }),
    [router, pathname],
  );

  const activeCount =
    filters.category.length +
    filters.brand.length +
    filters.activity.length +
    filters.feature.length +
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0) +
    (filters.rating ? 1 : 0) +
    (filters.q ? 1 : 0);

  return { filters, update, reset, activeCount };
}
