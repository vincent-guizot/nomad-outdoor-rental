import { apiClient, params, unwrapItem } from "@/lib/api-client";
import type { Cart, RentalCart, ShippingMethodId } from "@/types";

type Dates = { pickupDate?: string; returnDate?: string };

export const cartApi = {
  get: (shippingMethod?: ShippingMethodId) => unwrapItem<Cart>(apiClient.get("/cart", { params: params({ shippingMethod }) })),
  add: (item: { productId: string; qty: number; color?: string | null; size?: string | null }) => unwrapItem<Cart>(apiClient.post("/cart", item)),
  updateQty: (id: string, qty: number) => unwrapItem<Cart>(apiClient.patch(`/cart/${id}`, { qty })),
  remove: (id: string) => unwrapItem<Cart>(apiClient.delete(`/cart/${id}`)),
  applyDiscount: (code: string) => unwrapItem<Cart>(apiClient.post("/cart/discount", { code })),
  removeDiscount: () => unwrapItem<Cart>(apiClient.delete("/cart/discount")),
};

export const rentalCartApi = {
  get: (dates: Dates) => unwrapItem<RentalCart>(apiClient.get("/rental-cart", { params: params(dates) })),
  add: (productId: string, qty = 1) => unwrapItem<RentalCart>(apiClient.post("/rental-cart", { productId, qty })),
  updateQty: (id: string, qty: number) => unwrapItem<RentalCart>(apiClient.patch(`/rental-cart/${id}`, { qty })),
  remove: (id: string) => unwrapItem<RentalCart>(apiClient.delete(`/rental-cart/${id}`)),
};
