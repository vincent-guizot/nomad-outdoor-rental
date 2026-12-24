import type { Product } from "./catalog";
import type { ShippingMethodId } from "./checkout";

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  qty: number;
  color: string | null;
  size: string | null;
  product: Product;
}

export interface OrderSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  discountCode: string | null;
  discountDescription: string | null;
  shippingMethod: ShippingMethodId;
  shipping: number;
  tax: number;
  taxRate: number;
  total: number;
  currency: string;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  eligibleForFreeShipping: boolean;
}

export interface Cart {
  items: CartItem[];
  summary: OrderSummary;
}

export interface RentalCartItem {
  id: string;
  userId: string;
  productId: string;
  qty: number;
  product: Product;
}

export interface RentalSummary {
  itemCount: number;
  /** Sama dengan `nights` (nama lama). Sewa dihitung per malam. */
  days: number;
  nights: number;
  /** Total tarif per malam semua item. */
  pricePerDay: number;
  subtotal: number;
  discountPercent: number;
  discount: number;
  delivery: number;
  tax: number;
  taxRate: number;
  total: number;
  currency: string;
  deposit: number;
  depositWaived: boolean;
  discountTiers: { minDays: number; percent: number }[];
}

export interface RentalPolicy {
  unit: "night";
  minNights: number;
  maxNights: number;
  durationDiscounts: { minDays: number; percent: number }[];
  deposit: {
    standard: number;
    premium: number;
    premiumFromRetail: number;
    waivedForMembers: boolean;
  };
  lateFee: { flat: number; plusNightlyRate: boolean };
  cleaningFeeMax: number;
  cancellation: {
    freeUntilHour: number;
    daysBefore: number;
    feeNights: number;
  };
  pickupWindow: string;
  earlyReturnRefund: boolean;
}

export interface RentalCart {
  items: RentalCartItem[];
  pickupDate: string | null;
  returnDate: string | null;
  summary: RentalSummary;
}

export type RentalDates = { pickupDate?: string; returnDate?: string };
