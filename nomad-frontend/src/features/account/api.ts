import { apiClient, unwrapItem, unwrapList } from "@/lib/api-client";
import type { Notification, NotificationList, WishlistItem } from "@/types";

export const accountApi = {
  wishlist: () => unwrapList<WishlistItem>(apiClient.get("/wishlist")),
  toggleWishlist: (productId: string) => unwrapItem<{ productId: string; saved: boolean }>(apiClient.post("/wishlist", { productId })),
  notifications: () => unwrapItem<NotificationList>(apiClient.get("/notifications")),
  markRead: (id: string) => unwrapItem<Notification>(apiClient.patch(`/notifications/${id}/read`)),
  markAllRead: () => unwrapItem<{ unread: number }>(apiClient.post("/notifications/read-all")),
  subscribe: (email: string, source?: string) =>
    unwrapItem<{ subscribed: boolean; alreadySubscribed: boolean }>(apiClient.post("/newsletter", { email, source })),
};
