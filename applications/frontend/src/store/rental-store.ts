import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addDays, toISODate } from "@/helpers/format";

interface RentalState {
  pickupDate: string;
  returnDate: string;
  /** Kembali minimal 1 malam setelah ambil — kalau tidak, otomatis digeser ke pickup + 1 hari. */
  setDates: (pickupDate: string, returnDate: string) => void;
}

/** Tanggal kembali paling awal untuk tanggal ambil tertentu (sewa dihitung per malam, minimum 1). */
export const minReturnDate = (pickupDate: string) =>
  toISODate(addDays(new Date(`${pickupDate}T00:00:00`), 1));

const defaults = () => {
  const start = addDays(new Date(), 2);
  return {
    pickupDate: toISODate(start),
    returnDate: toISODate(addDays(start, 4)),
  };
};

/** Tanggal ambil & kembali sewa — dipakai halaman Rent, Product Detail, dan Checkout sewa. */
export const useRentalStore = create<RentalState>()(
  persist(
    (set) => ({
      ...defaults(),
      setDates: (pickupDate, returnDate) =>
        set({
          pickupDate,
          returnDate:
            returnDate > pickupDate ? returnDate : minReturnDate(pickupDate),
        }),
    }),
    {
      name: "nomad-rental-dates",
      // Tanggal yang sudah lewat direset ke default saat dibaca ulang.
      merge: (persisted, current) => {
        const p = persisted as Partial<RentalState> | undefined;
        if (
          !p?.pickupDate ||
          !p.returnDate ||
          p.pickupDate < toISODate(new Date()) ||
          p.returnDate <= p.pickupDate
        )
          return current;
        return { ...current, ...p };
      },
    },
  ),
);
