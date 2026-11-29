"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { checkoutApi } from "./api";

export const useCheckoutOptions = () => useQuery({ queryKey: ["checkout-options"], queryFn: checkoutApi.options, staleTime: Infinity });

export const useAvailability = (productId: string, from: string, to: string, enabled: boolean) =>
  useQuery({ queryKey: ["availability", productId, from, to], queryFn: () => checkoutApi.availability(productId, from, to), enabled });

export function usePlaceOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: checkoutApi.placeOrder, onSuccess: () => qc.invalidateQueries() });
}

export function usePlaceRental() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: checkoutApi.placeRental, onSuccess: () => qc.invalidateQueries() });
}
