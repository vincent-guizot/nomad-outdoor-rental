import { apiClient, unwrapItem, unwrapList } from "@/services/axios";
import type {
  Notification,
  NotificationList,
  WishlistItem,
} from "@/types/account";
import type { UserAddress, UserAddressInput } from "@/types/checkout";

export const accountApi = {
  wishlist: (signal?: AbortSignal) =>
    unwrapList<WishlistItem>(apiClient.get("/wishlist", { signal })),
  toggleWishlist: (productId: string) =>
    unwrapItem<{ productId: string; saved: boolean }>(
      apiClient.post("/wishlist", { productId }),
    ),
  notifications: (signal?: AbortSignal) =>
    unwrapItem<NotificationList>(apiClient.get("/notifications", { signal })),
  markRead: (id: string) =>
    unwrapItem<Notification>(apiClient.patch(`/notifications/${id}/read`)),
  markAllRead: () =>
    unwrapItem<{ unread: number }>(apiClient.post("/notifications/read-all")),
  subscribe: (email: string, source?: string) =>
    unwrapItem<{ subscribed: boolean; alreadySubscribed: boolean }>(
      apiClient.post("/newsletter", { email, source }),
    ),
  addresses: (signal?: AbortSignal) =>
    unwrapList<UserAddress>(apiClient.get("/addresses", { signal })),
  createAddress: (body: UserAddressInput) =>
    unwrapItem<UserAddress>(apiClient.post("/addresses", body)),
  updateAddress: (id: string, body: Partial<UserAddressInput>) =>
    unwrapItem<UserAddress>(apiClient.patch(`/addresses/${id}`, body)),
  deleteAddress: (id: string) =>
    unwrapItem<null>(apiClient.delete(`/addresses/${id}`)),
};
