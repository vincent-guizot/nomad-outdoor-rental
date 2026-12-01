import type { RentalPolicy, RentalSummary } from "./cart";

export interface Availability {
  productId: string;
  available: boolean;
  remaining: number;
  /** Sama dengan `nights` (nama lama, dipertahankan untuk kompatibilitas). */
  days: number;
  nights: number;
  estimate: RentalSummary;
}

export type ShippingMethodId = "standard" | "express" | "pickup";

export type PaymentMethodId = "card" | "paypal" | "ewallet" | "bank_transfer" | "paylater";

export interface Address {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface CheckoutOptions {
  paymentMethods: { id: PaymentMethodId; label: string }[];
  shippingMethods: { id: ShippingMethodId; label: string; eta: string; price: number }[];
  freeShippingThreshold: number;
  rentalDurationDiscounts: { minDays: number; percent: number }[];
  rentalPolicy: RentalPolicy;
}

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
