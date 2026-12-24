"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messageFor } from "@/lib/error-messages";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { accountApi } from "@/services/account";
import type { UserAddressInput } from "@/types/checkout";

// ---------------------------------------------------------------- wishlist
export function useWishlist() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: ({ signal }) => accountApi.wishlist(signal),
    enabled: !!token,
  });
}

export function useWishlistIds() {
  const { data } = useWishlist();
  return useMemo(
    () => new Set((data ?? []).map((item) => item.productId)),
    [data],
  );
}

export function useToggleWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { productId: string; name?: string }) =>
      accountApi.toggleWishlist(v.productId),
    onSuccess: async (res, v) => {
      await qc.invalidateQueries({ queryKey: ["wishlist"] });
      if (res.saved)
        toast.success(`${v.name ?? "Item"} saved to wishlist`, {
          action: { label: "View", href: "/wishlist" },
        });
      else toast.info(`${v.name ?? "Item"} removed from wishlist`);
    },
    onError: (e) => toast.error(messageFor(e)),
  });
}

// ---------------------------------------------------------------- notifications
export function useNotifications() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => accountApi.notifications(signal),
    enabled: !!token,
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: accountApi.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
    onError: (e) => toast.error(messageFor(e)),
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: accountApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

// ---------------------------------------------------------------- newsletter
export function useSubscribe() {
  return useMutation({
    mutationFn: (v: { email: string; source?: string }) =>
      accountApi.subscribe(v.email, v.source),
    onSuccess: (res) =>
      res.alreadySubscribed
        ? toast.info("You're already subscribed")
        : toast.success("Thanks for subscribing!"),
    onError: (e) => toast.error(messageFor(e)),
  });
}

// ---------------------------------------------------------------- saved addresses
export function useAddresses() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["addresses"],
    queryFn: ({ signal }) => accountApi.addresses(signal),
    enabled: !!token,
  });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UserAddressInput) => accountApi.createAddress(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
    onError: (e) => toast.error(messageFor(e)),
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: Partial<UserAddressInput>;
    }) => accountApi.updateAddress(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
    onError: (e) => toast.error(messageFor(e)),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => accountApi.deleteAddress(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
    onError: (e) => toast.error(messageFor(e)),
  });
}
