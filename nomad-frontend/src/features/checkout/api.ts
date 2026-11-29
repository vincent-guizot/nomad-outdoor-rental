import { apiClient, unwrapItem } from "@/lib/api-client";
import type { Address, Availability, CheckoutOptions, PaymentMethodId, ShippingMethodId, Transaction } from "@/types";

export interface CheckoutPayload {
  shippingAddress: Address | null;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  card?: { number: string; name: string; expiry: string; cvv: string };
  billingSameAsShipping: boolean;
  billingAddress?: Address;
  notes?: string;
}

export type RentalCheckoutPayload = Omit<CheckoutPayload, "shippingMethod" | "billingSameAsShipping" | "billingAddress" | "notes"> & {
  pickupDate: string;
  returnDate: string;
  deliveryMethod: "delivery" | "pickup";
};

export const checkoutApi = {
  options: () => unwrapItem<CheckoutOptions>(apiClient.get("/checkout/options")),
  availability: (productId: string, from: string, to: string) =>
    unwrapItem<Availability>(apiClient.get(`/availability/${productId}`, { params: { from, to } })),
  placeOrder: (body: CheckoutPayload) => unwrapItem<Transaction>(apiClient.post("/checkout", body)),
  placeRental: (body: RentalCheckoutPayload) => unwrapItem<Transaction>(apiClient.post("/rentals/checkout", body)),
};
