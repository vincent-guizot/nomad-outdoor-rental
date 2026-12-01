import { apiClient, unwrapItem } from "@/services/axios";
import type { Availability, CheckoutOptions, CheckoutPayload, RentalCheckoutPayload } from "@/types/checkout";
import type { Transaction } from "@/types/transactions";

export const checkoutApi = {
  options: (signal?: AbortSignal) => unwrapItem<CheckoutOptions>(apiClient.get("/checkout/options", { signal })),
  availability: (productId: string, from: string, to: string, signal?: AbortSignal) =>
    unwrapItem<Availability>(apiClient.get(`/availability/${productId}`, { params: { from, to }, signal })),
  placeOrder: (body: CheckoutPayload) => unwrapItem<Transaction>(apiClient.post("/checkout", body)),
  placeRental: (body: RentalCheckoutPayload) => unwrapItem<Transaction>(apiClient.post("/rentals/checkout", body)),
};
