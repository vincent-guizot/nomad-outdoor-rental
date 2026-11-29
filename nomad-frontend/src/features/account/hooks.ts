"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messageFor } from "@/lib/error-messages";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { accountApi } from "./api";

// ---------------------------------------------------------------- wishlist
export function useWishlist() {
  const token = useAuthStore((s) => s.token);
  return useQuery({ queryKey: ["wishlist"], queryFn: accountApi.wishlist, enabled: !!token });
}

export function useWishlistIds() {
  return new Set((useWishlist().data ?? []).map((w) => w.productId));
}

export function useToggleWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { productId: string; name?: string }) => accountApi.toggleWishlist(v.productId),
    onSuccess: (res, v) => {
      qc.invalidateQueries({ queryKey: ["wishlist"] });
      if (res.saved) toast.success(`${v.name ?? "Item"} saved to wishlist`, { action: { label: "View", href: "/wishlist" } });
      else toast.info(`${v.name ?? "Item"} removed from wishlist`);
    },
    onError: (e) => toast.error(messageFor(e)),
  });
}

// ---------------------------------------------------------------- notifications
export function useNotifications() {
  const token = useAuthStore((s) => s.token);
  return useQuery({ queryKey: ["notifications"], queryFn: accountApi.notifications, enabled: !!token });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: accountApi.markAllRead, onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }) });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: accountApi.markRead, onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }) });
}

// ---------------------------------------------------------------- newsletter
export function useSubscribe() {
  return useMutation({
    mutationFn: (v: { email: string; source?: string }) => accountApi.subscribe(v.email, v.source),
    onSuccess: (res) => (res.alreadySubscribed ? toast.info("You're already subscribed") : toast.success("Thanks for subscribing!")),
    onError: (e) => toast.error(messageFor(e)),
  });
}
