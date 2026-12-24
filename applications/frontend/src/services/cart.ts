import { apiClient, params, unwrapItem } from "@/services/axios";
import type { Cart, RentalCart, RentalDates } from "@/types/cart";
import type { ShippingMethodId } from "@/types/checkout";

export const cartApi = {
  get: (shippingMethod?: ShippingMethodId, signal?: AbortSignal) =>
    unwrapItem<Cart>(
      apiClient.get("/cart", { params: params({ shippingMethod }), signal }),
    ),
  add: (item: {
    productId: string;
    qty: number;
    color?: string | null;
    size?: string | null;
  }) => unwrapItem<Cart>(apiClient.post("/cart", item)),
  updateQty: (id: string, qty: number) =>
    unwrapItem<Cart>(apiClient.patch(`/cart/${id}`, { qty })),
  remove: (id: string) => unwrapItem<Cart>(apiClient.delete(`/cart/${id}`)),
  applyDiscount: (code: string) =>
    unwrapItem<Cart>(apiClient.post("/cart/discount", { code })),
  removeDiscount: () => unwrapItem<Cart>(apiClient.delete("/cart/discount")),
};

export const rentalCartApi = {
  get: (dates: RentalDates, signal?: AbortSignal) =>
    unwrapItem<RentalCart>(
      apiClient.get("/rental-cart", { params: params(dates), signal }),
    ),
  add: (productId: string, qty = 1) =>
    unwrapItem<RentalCart>(apiClient.post("/rental-cart", { productId, qty })),
  updateQty: (id: string, qty: number) =>
    unwrapItem<RentalCart>(apiClient.patch(`/rental-cart/${id}`, { qty })),
  remove: (id: string) =>
    unwrapItem<RentalCart>(apiClient.delete(`/rental-cart/${id}`)),
};
