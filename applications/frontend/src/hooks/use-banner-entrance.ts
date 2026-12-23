"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { useUiStore } from "@/store/ui-store";

/** Observer berhenti setelah banner terlihat; intro menunggu splash selesai. */
export function useBannerEntrance() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const splashOpen = useUiStore((state) => state.splashOpen);
  return { ref, ready: inView && !splashOpen };
}
