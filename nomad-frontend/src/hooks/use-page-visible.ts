"use client";

import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};
const getSnapshot = () => document.visibilityState !== "hidden";
const getServerSnapshot = () => true;

/** Hentikan pekerjaan berkala ketika tab tidak terlihat, tanpa polling. */
export function usePageVisible() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
