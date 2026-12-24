import type { RentalPolicy, RentalSummary } from "./cart";

export type Availability =
  | {
      productId: string;
      available: boolean;
      remaining: number;
      /** Sama dengan `nights` (nama lama, dipertahankan untuk kompatibilitas). */
      days: number;
      nights: number;
      estimate: RentalSummary;
    }
  | {
      productId: string;
      available: false;
      remaining: 0;
      reason: "NOT_RENTABLE";
    };

export type ShippingMethodId = "standard" | "express" | "pickup";

export type PaymentMethodId =
  | "card"
  | "paypal"
  | "ewallet"
  | "bank_transfer"
  | "paylater";

export interface Address {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface UserAddress extends Address {
  id: string;
  userId: string;
  label: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAddressInput extends Address {
  label?: string | null;
  isDefault?: boolean;
}

export interface DiscountCoupon {
  code: string;
  type: "percent" | "fixed";
  value: number;
  description: string | null;
}

export interface CheckoutOptions {
  paymentMethods: { id: PaymentMethodId; label: string }[];
  shippingMethods: {
    id: ShippingMethodId;
    label: string;
    eta: string;
    price: number;
  }[];
  freeShippingThreshold: number;
  rentalDurationDiscounts: { minDays: number; percent: number }[];
  rentalPolicy: RentalPolicy;
  discountCodes: DiscountCoupon[];
}

export interface CheckoutPayload {
  shippingAddress: Address;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  card?: { number: string; name: string; expiry: string; cvv: string };
  billingSameAsShipping: boolean;
  billingAddress?: Address;
  notes?: string;
}

export type RentalCheckoutPayload = Omit<
  CheckoutPayload,
  | "shippingMethod"
  | "shippingAddress"
  | "billingSameAsShipping"
  | "billingAddress"
  | "notes"
> & {
  shippingAddress: Address | null;
  pickupDate: string;
  returnDate: string;
  deliveryMethod: "delivery" | "pickup";
};
