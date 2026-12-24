"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messageFor } from "@/lib/error-messages";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import type { Cart, RentalCart } from "@/types/cart";
import type { ShippingMethodId } from "@/types/checkout";
import { cartApi, rentalCartApi } from "@/services/cart";

export const CART_KEY = ["cart"] as const;
export const RENTAL_CART_KEY = ["rental-cart"] as const;

const onError = (e: unknown) => toast.error(messageFor(e));

// ---------------------------------------------------------------- purchase cart
export function useCart(shippingMethod?: ShippingMethodId) {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: [...CART_KEY, shippingMethod ?? "standard"],
    queryFn: ({ signal }) => cartApi.get(shippingMethod, signal),
    enabled: !!token,
  });
}

/** Jumlah unit di cart — untuk badge di header & sidebar. */
export function useCartCount() {
  return useCart().data?.summary.itemCount ?? 0;
}

function useCartMutation<V>(
  fn: (v: V) => Promise<Cart>,
  success?: (v: V) => void,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (cart, v) => {
      await qc.cancelQueries({ queryKey: CART_KEY });
      qc.setQueryData([...CART_KEY, "standard"], cart);
      await qc.invalidateQueries({ queryKey: CART_KEY });
      success?.(v);
    },
    onError,
  });
}

export const useAddToCart = () =>
  useCartMutation(
    (item: {
      productId: string;
      qty: number;
      color?: string | null;
      size?: string | null;
      name?: string;
    }) =>
      cartApi.add({
        productId: item.productId,
        qty: item.qty,
        color: item.color,
        size: item.size,
      }),
    (v) =>
      toast.success(`${v.name ?? "Item"} added to cart`, {
        action: { label: "View cart", href: "/cart" },
      }),
  );

export const useUpdateCartQty = () =>
  useCartMutation(({ id, qty }: { id: string; qty: number }) =>
    cartApi.updateQty(id, qty),
  );

export const useRemoveFromCart = () =>
  useCartMutation(
    (id: string) => cartApi.remove(id),
    () => toast.info("Item removed from cart"),
  );

/** Error kode diskon ditampilkan di bawah input, bukan toast. */
export function useApplyDiscount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cartApi.applyDiscount,
    onSuccess: async (cart) => {
      await qc.invalidateQueries({ queryKey: CART_KEY });
      toast.success(`Code ${cart.summary.discountCode} applied`);
    },
  });
}

export const useRemoveDiscount = () =>
  useCartMutation(() => cartApi.removeDiscount());

// ---------------------------------------------------------------- rental cart
export function useRentalCart(pickupDate?: string, returnDate?: string) {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: [...RENTAL_CART_KEY, pickupDate, returnDate],
    queryFn: ({ signal }) =>
      rentalCartApi.get({ pickupDate, returnDate }, signal),
    enabled: !!token,
    placeholderData: (prev) => prev,
  });
}

function useRentalMutation<V>(
  fn: (v: V) => Promise<RentalCart>,
  success?: (v: V) => void,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (_d, v) => {
      await qc.invalidateQueries({ queryKey: RENTAL_CART_KEY });
      success?.(v);
    },
    onError,
  });
}

export const useAddToRental = () =>
  useRentalMutation(
    (v: { productId: string; qty?: number; name?: string }) =>
      rentalCartApi.add(v.productId, v.qty ?? 1),
    (v) =>
      toast.success(`${v.name ?? "Item"} added to your rental`, {
        action: { label: "View rental", href: "/rent" },
      }),
  );

export const useUpdateRentalQty = () =>
  useRentalMutation(({ id, qty }: { id: string; qty: number }) =>
    rentalCartApi.updateQty(id, qty),
  );

export const useRemoveFromRental = () =>
  useRentalMutation((id: string) => rentalCartApi.remove(id));
