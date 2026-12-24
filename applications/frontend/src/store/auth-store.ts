import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types/auth";

interface AuthState {
  token: string | null;
  user: User | null;
  refreshToken: string | null;
  setSession: (token: string, refreshToken: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

/**
 * Sesi login disimpan di localStorage (key: "nomad-auth").
 * Token dikirim sebagai header `Authorization: Bearer <token>` oleh apiClient.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      refreshToken: null,
      setSession: (token, refreshToken, user) =>
        set({ token, refreshToken, user }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, refreshToken: null, user: null }),
    }),
    { name: "nomad-auth" },
  ),
);
