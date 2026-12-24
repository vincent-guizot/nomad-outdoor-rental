import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/store/auth-store";
import type { Envelope, ErrorDetail, Page } from "@/types/api";

export class ApiError extends Error {
  status: number;
  code: string;
  requestId?: string;
  details: ErrorDetail[];

  constructor({
    status,
    code,
    message,
    requestId,
    details = [],
  }: {
    status: number;
    code: string;
    message: string;
    requestId?: string;
    details?: ErrorDetail[];
  }) {
    super(message);
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
  }

  /** details → { "email": "Enter a valid email address", "card.number": "..." } */
  get fields(): Record<string, string> {
    return Object.fromEntries(this.details.map((d) => [d.path, d.message]));
  }
}

const isServer = typeof window === "undefined";

/** Base URL termasuk prefix /api, mis. http://localhost:3210/api */
export const API_URL =
  (isServer
    ? process.env.API_URL || process.env.NEXT_PUBLIC_API_URL
    : process.env.NEXT_PUBLIC_API_URL) || "http://localhost:3210/api";

/** HTTP client bersama: bearer token, refresh sesi, dan pembuka envelope API. */
export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

type SessionRequest = InternalAxiosRequestConfig & {
  sessionRetried?: boolean;
  refreshCredential?: string | null;
};

apiClient.interceptors.request.use((config: SessionRequest) => {
  config.refreshCredential = isServer
    ? null
    : useAuthStore.getState().refreshToken;
  const token = isServer ? null : useAuthStore.getState().token;
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

// Isolated transport keeps a failed refresh from entering the retry interceptor.
const sessionClient = axios.create({ baseURL: API_URL, timeout: 15000 });
let pendingRefresh:
  | { credential: string; request: Promise<string> }
  | undefined;

function renewAccess(credential: string) {
  if (pendingRefresh?.credential === credential) return pendingRefresh.request;
  const request = sessionClient
    .post<Envelope<{ accessToken: string }>>("/auth/refresh", {
      refreshToken: credential,
    })
    .then(({ data }) => {
      if (useAuthStore.getState().refreshToken === credential)
        useAuthStore.setState({ token: data.data.accessToken });
      return data.data.accessToken;
    })
    .finally(() => {
      if (pendingRefresh?.credential === credential) pendingRefresh = undefined;
    });
  pendingRefresh = { credential, request };
  return request;
}

apiClient.interceptors.response.use(
  (res) => res,
  async (err: AxiosError<Envelope<unknown>>) => {
    // Pembatalan oleh TanStack Query bukan kegagalan jaringan.
    if (axios.isCancel(err)) return Promise.reject(err);
    const body = err.response?.data;
    if (!err.response) {
      return Promise.reject(
        new ApiError({
          status: 0,
          code: "NETWORK_ERROR",
          message: "Can't reach the Nomad server. Is the backend running?",
        }),
      );
    }
    const apiError = new ApiError({
      status: err.response.status,
      code: body?.error?.code ?? "INTERNAL_ERROR",
      message: body?.message ?? `Request failed (${err.response.status})`,
      requestId: body?.requestId ?? err.response.headers["x-request-id"],
      details: body?.error?.details ?? [],
    });
    const config = err.config as SessionRequest | undefined;
    if (
      !isServer &&
      apiError.status === 401 &&
      config &&
      !config.sessionRetried &&
      !config.url?.startsWith("/auth/login") &&
      !config.url?.startsWith("/auth/register")
    ) {
      const { token, refreshToken } = useAuthStore.getState();
      if (token && config.refreshCredential === refreshToken) {
        if (config.headers.Authorization !== `Bearer ${token}`) {
          config.sessionRetried = true;
          return apiClient.request(config);
        }
        if (!refreshToken) useAuthStore.getState().logout();
        else {
          try {
            await renewAccess(refreshToken);
          } catch (refreshError) {
            if (
              axios.isAxiosError(refreshError) &&
              refreshError.response?.status === 401 &&
              useAuthStore.getState().refreshToken === refreshToken
            )
              useAuthStore.getState().logout();
            throw apiError;
          }
          if (useAuthStore.getState().refreshToken === refreshToken) {
            config.sessionRetried = true;
            return apiClient.request(config);
          }
        }
      }
    }
    return Promise.reject(apiError);
  },
);

type Req<T> = Promise<AxiosResponse<Envelope<T>>>;

export const unwrapItem = async <T>(req: Req<T>): Promise<T> =>
  (await req).data.data;
export const unwrapList = async <T>(req: Req<T[]>): Promise<T[]> => {
  const response = await req;
  const items = [...response.data.data];
  const pagination = response.data.meta?.pagination;
  if (pagination && pagination.totalPages > pagination.page) {
    for (
      let page = pagination.page + 1;
      page <= pagination.totalPages;
      page++
    ) {
      const next = await apiClient.request<Envelope<T[]>>({
        ...response.config,
        params: { ...response.config.params, page, limit: pagination.limit },
      });
      items.push(...next.data.data);
    }
  }
  return items;
};
export const unwrapPage = async <T>(req: Req<T[]>): Promise<Page<T>> => {
  const { data, meta } = (await req).data;
  return {
    items: data,
    pagination: meta?.pagination ?? {
      page: 1,
      limit: data.length,
      total: data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
};

/** Bangun query params; nilai kosong dibuang, array digabung koma. */
export function params(
  input: Record<
    string,
    string | number | boolean | undefined | null | (string | number)[]
  >,
) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    if (Array.isArray(v)) {
      if (v.length) out[k] = v.join(",");
    } else out[k] = String(v);
  }
  return out;
}
