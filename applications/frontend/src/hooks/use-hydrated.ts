import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * true setelah komponen berjalan di browser. Dipakai untuk UI yang bergantung
 * pada localStorage (sesi login, tanggal sewa) supaya tidak terjadi hydration mismatch.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
