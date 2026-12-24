import { apiClient, unwrapItem } from "@/services/axios";
import type {
  Availability,
  CheckoutOptions,
  CheckoutPayload,
  RentalCheckoutPayload,
} from "@/types/checkout";
import type { Order } from "@/types/transactions";

export const checkoutApi = {
  options: (signal?: AbortSignal) =>
    unwrapItem<CheckoutOptions>(apiClient.get("/checkout/options", { signal })),
  availability: (
    productId: string,
    from: string,
    to: string,
    signal?: AbortSignal,
  ) =>
    unwrapItem<Availability>(
      apiClient.get(`/availability/${productId}`, {
        params: { from, to },
        signal,
      }),
    ),
  placeOrder: (body: CheckoutPayload) =>
    unwrapItem<Order>(apiClient.post("/checkout", body)),
  placeRental: (body: RentalCheckoutPayload) =>
    unwrapItem<Order>(apiClient.post("/rentals/checkout", body)),
};
