"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { checkoutApi } from "@/services/checkout";
import { CART_KEY, RENTAL_CART_KEY } from "@/features/cart/hooks";

export function useCheckoutOptions() {
  return useQuery({
    queryKey: ["checkout-options"],
    queryFn: ({ signal }) => checkoutApi.options(signal),
    staleTime: 5 * 60 * 1000,
  });
}

/** Cek stok hanya setelah produk dan rentang tanggal lengkap serta valid. */
export function useAvailability(
  productId: string,
  from: string,
  to: string,
  enabled = true,
) {
  const validDates =
    Number.isFinite(Date.parse(from)) &&
    Number.isFinite(Date.parse(to)) &&
    Date.parse(to) > Date.parse(from);
  return useQuery({
    queryKey: ["availability", productId, from, to],
    queryFn: ({ signal }) =>
      checkoutApi.availability(productId, from, to, signal),
    enabled: enabled && !!productId.trim() && validDates,
    staleTime: 0,
  });
}

/** Checkout mengubah cart, stok, transaksi, dan notifikasi secara bersamaan. */
function useCheckoutInvalidation() {
  const qc = useQueryClient();
  return () =>
    Promise.all(
      [
        CART_KEY,
        RENTAL_CART_KEY,
        ["transactions"],
        ["notifications"],
        ["products"],
        ["product"],
        ["related"],
        ["availability"],
      ].map((queryKey) => qc.invalidateQueries({ queryKey })),
    );
}

export function usePlaceOrder() {
  const invalidate = useCheckoutInvalidation();
  return useMutation({
    mutationFn: checkoutApi.placeOrder,
    onSuccess: invalidate,
  });
}

export function usePlaceRental() {
  const invalidate = useCheckoutInvalidation();
  return useMutation({
    mutationFn: checkoutApi.placeRental,
    onSuccess: invalidate,
  });
}
