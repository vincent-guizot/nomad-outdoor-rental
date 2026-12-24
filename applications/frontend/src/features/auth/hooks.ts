"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useHydrated } from "@/hooks/use-hydrated";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "@/store/toast-store";
import { authApi } from "@/services/auth";

/** Sesi saat ini. `ready` false selama render server / sebelum localStorage terbaca. */
export function useSession() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return {
    ready: hydrated,
    user: hydrated ? user : null,
    isLoggedIn: hydrated && !!token,
  };
}

/** Profil terbaru dari server; sesi localStorage tetap tersedia lewat useSession. */
export function useCurrentUser() {
  const { ready, isLoggedIn, user } = useSession();
  return useQuery({
    queryKey: ["current-user", user?.id],
    queryFn: ({ signal }) => authApi.me(signal),
    enabled: ready && isLoggedIn,
  });
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ accessToken, refreshToken, user }) => {
      setSession(accessToken, refreshToken, user);
      queryClient.invalidateQueries();
    },
  });
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: ({ accessToken, refreshToken, user }) => {
      setSession(accessToken, refreshToken, user);
      queryClient.invalidateQueries();
    },
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();
  const router = useRouter();
  return () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (refreshToken) {
      authApi.logout(refreshToken).catch(() => {});
    }
    logout();
    queryClient.clear();
    toast.info("You've been logged out");
    router.push("/");
  };
}

/** Untuk aksi yang butuh login. Belum login → /login?next=<halaman sekarang>. */
export function useRequireLogin() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  return (message = "Please log in to continue") => {
    if (token) return true;
    toast.info(message);
    const next =
      typeof window !== "undefined"
        ? window.location.pathname + window.location.search
        : "/";
    router.push(`/login?next=${encodeURIComponent(next)}`);
    return false;
  };
}
