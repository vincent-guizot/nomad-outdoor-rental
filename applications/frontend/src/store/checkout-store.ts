import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  Address,
  PaymentMethodId,
  ShippingMethodId,
} from "@/types/checkout";

export const EMPTY_ADDRESS: Address = {
  name: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  country: "Indonesia",
};

export interface CardDraft {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
}

interface CheckoutState {
  address: Address;
  saveAddress: boolean;
  shippingMethod: ShippingMethodId;
  deliveryMethod: "delivery" | "pickup";
  paymentMethod: PaymentMethodId;
  billingSame: boolean;
  billingAddress: Address;
  notes: string;
  /** Data kartu hanya di memori (TIDAK disimpan ke storage). */
  card: CardDraft;
  set: (patch: Partial<Omit<CheckoutState, "set" | "reset">>) => void;
  reset: () => void;
}

const initial = {
  address: EMPTY_ADDRESS,
  saveAddress: true,
  shippingMethod: "standard" as ShippingMethodId,
  deliveryMethod: "delivery" as const,
  paymentMethod: "card" as PaymentMethodId,
  billingSame: true,
  billingAddress: EMPTY_ADDRESS,
  notes: "",
  card: { number: "", name: "", expiry: "", cvv: "" },
};

/**
 * Draft form checkout antar langkah dalam satu tab (sessionStorage).
 * Alamat tersimpan disimpan dan diambil dari database via API `/addresses`.
 */
export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      ...initial,
      set: (patch) => set(patch),
      reset: () => set({ ...initial }),
    }),
    {
      name: "nomad-checkout",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({
        address: s.address,
        saveAddress: s.saveAddress,
        shippingMethod: s.shippingMethod,
        deliveryMethod: s.deliveryMethod,
        paymentMethod: s.paymentMethod,
        billingSame: s.billingSame,
        billingAddress: s.billingAddress,
        notes: s.notes,
      }),
    },
  ),
);
