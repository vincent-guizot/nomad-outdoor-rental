"use client";

import { useEffect, useState } from "react";

/** Nilai baru diterbitkan setelah jeda; timer dibersihkan saat berubah atau unmount. */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
