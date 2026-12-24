import { create } from "zustand";
import { ADMIN_PREVIEW_STORAGE_KEY } from "@/constants/admin";

function readPreviewFlag(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(ADMIN_PREVIEW_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writePreviewFlag(enabled: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (enabled) window.sessionStorage.setItem(ADMIN_PREVIEW_STORAGE_KEY, "1");
    else window.sessionStorage.removeItem(ADMIN_PREVIEW_STORAGE_KEY);
  } catch {
    // Abaikan error akses storage di mode privat ketat.
  }
}

interface UiState {
  mobileNavOpen: boolean;
  setMobileNav: (open: boolean) => void;
  splashOpen: boolean;
  setSplashOpen: (open: boolean) => void;
  adminPreview: boolean;
  setAdminPreview: (enabled: boolean) => void;
  syncAdminPreview: () => boolean;
}

export const useUiStore = create<UiState>((set) => ({
  mobileNavOpen: false,
  setMobileNav: (mobileNavOpen) => set({ mobileNavOpen }),
  splashOpen: true,
  setSplashOpen: (splashOpen) => set({ splashOpen }),
  adminPreview: false,
  setAdminPreview: (adminPreview) => {
    writePreviewFlag(adminPreview);
    set({ adminPreview });
  },
  syncAdminPreview: () => {
    const enabled = readPreviewFlag();
    set((state) => (state.adminPreview === enabled ? state : { adminPreview: enabled }));
    return enabled;
  },
}));
