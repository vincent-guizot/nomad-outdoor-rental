import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Address, PaymentMethodId, ShippingMethodId } from "@/types/checkout";

export const EMPTY_ADDRESS: Address = { name: "", phone: "", address: "", city: "", postalCode: "", country: "United States" };

export interface CardDraft {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
}

interface CheckoutState {
  address: Address;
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
  shippingMethod: "standard" as ShippingMethodId,
  deliveryMethod: "delivery" as const,
  paymentMethod: "card" as PaymentMethodId,
  billingSame: true,
  billingAddress: EMPTY_ADDRESS,
  notes: "",
  card: { number: "", name: "", expiry: "", cvv: "" },
};

/** Data checkout antar langkah (Shipping → Payment → Review), disimpan di sessionStorage. */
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
