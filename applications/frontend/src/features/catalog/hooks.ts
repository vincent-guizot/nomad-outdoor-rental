"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { catalogApi } from "@/services/catalog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ProductQuery } from "@/types/catalog";

const LONG = 5 * 60 * 1000;

/** Pertahankan halaman sebelumnya saat filter atau pagination berubah. */
export function useProducts(query: ProductQuery = {}) {
  return useQuery({
    queryKey: ["products", query],
    queryFn: ({ signal }) => catalogApi.listProducts(query, signal),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(idOrSlug: string | number) {
  return useQuery({
    queryKey: ["product", idOrSlug],
    queryFn: ({ signal }) => catalogApi.getProduct(idOrSlug, signal),
    enabled: String(idOrSlug).trim().length > 0,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => catalogApi.listCategories(signal),
    staleTime: LONG,
  });
}

export function useBrands(rentable?: boolean) {
  return useQuery({
    queryKey: ["brands", !!rentable],
    queryFn: ({ signal }) => catalogApi.listBrands(rentable, signal),
    staleTime: LONG,
  });
}

export function useOutdoorActivities(rentable?: boolean) {
  return useQuery({
    queryKey: ["outdoor-activities", !!rentable],
    queryFn: ({ signal }) => catalogApi.listOutdoorActivities(rentable, signal),
    staleTime: LONG,
  });
}

export function useOutdoorFeatures() {
  return useQuery({
    queryKey: ["outdoor-features"],
    queryFn: ({ signal }) => catalogApi.listOutdoorFeatures(signal),
    staleTime: LONG,
  });
}

export function useRelatedProducts(idOrSlug: number | string, limit = 4) {
  return useQuery({
    queryKey: ["related", idOrSlug, limit],
    queryFn: ({ signal }) =>
      catalogApi.relatedProducts(idOrSlug, limit, signal),
    enabled: String(idOrSlug).trim().length > 0,
  });
}

export function useProductReviews(idOrSlug: number | string, limit = 10) {
  return useQuery({
    queryKey: ["product-reviews", idOrSlug, limit],
    queryFn: ({ signal }) => catalogApi.listReviews(idOrSlug, limit, signal),
    enabled: String(idOrSlug).trim().length > 0,
  });
}

export function useProductQuestions(idOrSlug: number | string) {
  return useQuery({
    queryKey: ["product-questions", idOrSlug],
    queryFn: ({ signal }) => catalogApi.listQuestions(idOrSlug, signal),
    enabled: String(idOrSlug).trim().length > 0,
  });
}

export function useCollections() {
  return useQuery({
    queryKey: ["collections"],
    queryFn: ({ signal }) => catalogApi.listCollections(signal),
    staleTime: LONG,
  });
}

export function useCollection(slug: string) {
  return useQuery({
    queryKey: ["collection", slug],
    queryFn: ({ signal }) => catalogApi.getCollection(slug, signal),
    enabled: slug.trim().length > 0,
  });
}

/** Tunggu 300 ms tanpa ketikan baru sebelum melakukan pencarian. */
export function useQuickSearch(input: string) {
  const normalized = input.trim();
  const debounced = useDebouncedValue(normalized, 300);
  const query = useQuery({
    queryKey: ["search", debounced],
    queryFn: ({ signal }) => catalogApi.search(debounced, signal),
    enabled: debounced.length >= 2 && normalized === debounced,
  });

  // Jangan tampilkan hasil kata kunci lama selama menunggu debounce.
  return {
    ...query,
    data: normalized === debounced ? query.data : undefined,
    isDebouncing: normalized !== debounced,
  };
}
