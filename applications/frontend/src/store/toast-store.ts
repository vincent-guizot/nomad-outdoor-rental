import { create } from "zustand";

export type ToastTone = "success" | "error" | "info";

export interface Toast {
  id: number;
  title: string;
  description?: string;
  tone: ToastTone;
  action?: { label: string; href: string };
}

interface ToastState {
  toasts: Toast[];
  push: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
}

let counter = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (t) => {
    const id = ++counter;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(
      () => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
      4000,
    );
  },
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

/** Helper singkat: toast.success("Added to cart") */
export const toast = {
  success: (
    title: string,
    extra?: Partial<Omit<Toast, "id" | "title" | "tone">>,
  ) => useToastStore.getState().push({ title, tone: "success", ...extra }),
  error: (
    title: string,
    extra?: Partial<Omit<Toast, "id" | "title" | "tone">>,
  ) => useToastStore.getState().push({ title, tone: "error", ...extra }),
  info: (
    title: string,
    extra?: Partial<Omit<Toast, "id" | "title" | "tone">>,
  ) => useToastStore.getState().push({ title, tone: "info", ...extra }),
};
