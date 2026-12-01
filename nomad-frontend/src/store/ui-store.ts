import { create } from "zustand";

interface UiState {
  mobileNavOpen: boolean;
  setMobileNav: (open: boolean) => void;
  splashOpen: boolean;
  setSplashOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  mobileNavOpen: false,
  setMobileNav: (mobileNavOpen) => set({ mobileNavOpen }),
  splashOpen: true,
  setSplashOpen: (splashOpen) => set({ splashOpen }),
}));
