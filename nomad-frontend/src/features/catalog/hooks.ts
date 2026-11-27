"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { catalogApi, type ProductQuery } from "./api";

const LONG = 5 * 60 * 1000;

export const useProducts = (query: ProductQuery) =>
  useQuery({ queryKey: ["products", query], queryFn: () => catalogApi.listProducts(query), placeholderData: keepPreviousData });

export const useCategories = () => useQuery({ queryKey: ["categories"], queryFn: catalogApi.listCategories, staleTime: LONG });

export const useBrands = (rentable?: boolean) =>
  useQuery({ queryKey: ["brands", !!rentable], queryFn: () => catalogApi.listBrands(rentable), staleTime: LONG });

export const useOutdoorActivities = (rentable?: boolean) =>
  useQuery({ queryKey: ["outdoor-activities", !!rentable], queryFn: () => catalogApi.listOutdoorActivities(rentable), staleTime: LONG });

export const useOutdoorFeatures = () => useQuery({ queryKey: ["outdoor-features"], queryFn: catalogApi.listOutdoorFeatures, staleTime: LONG });

export const useRelatedProducts = (idOrSlug: number | string, limit = 4) =>
  useQuery({ queryKey: ["related", idOrSlug, limit], queryFn: () => catalogApi.relatedProducts(idOrSlug, limit) });

export const useQuickSearch = (q: string) =>
  useQuery({ queryKey: ["search", q], queryFn: () => catalogApi.search(q), enabled: q.trim().length >= 2, placeholderData: keepPreviousData });
