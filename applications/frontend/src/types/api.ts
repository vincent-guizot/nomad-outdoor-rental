export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface ErrorDetail {
  path: string;
  message: string;
}

export interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta: ({ pagination?: Pagination } & Record<string, unknown>) | null;
  error: { code: string; details: ErrorDetail[] } | null;
  requestId: string;
}

export interface Page<T> {
  items: T[];
  pagination: Pagination;
}
