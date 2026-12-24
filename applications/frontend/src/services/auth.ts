import { apiClient, unwrapItem } from "@/services/axios";
import type { AuthResponse, User } from "@/types/auth";

export const authApi = {
  login: (body: { email: string; password: string }) =>
    unwrapItem<AuthResponse>(apiClient.post("/auth/login", body)),
  register: (body: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    acceptTerms: boolean;
  }) => unwrapItem<AuthResponse>(apiClient.post("/auth/register", body)),
  logout: (refreshToken?: string | null) =>
    unwrapItem<null>(
      apiClient.post("/auth/logout", refreshToken ? { refreshToken } : {}),
    ),
  me: (signal?: AbortSignal) =>
    unwrapItem<User>(apiClient.get("/auth/me", { signal })),
};
