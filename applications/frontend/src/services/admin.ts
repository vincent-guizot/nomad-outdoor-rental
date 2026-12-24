import {
  apiClient,
  params,
  unwrapItem,
  unwrapList,
  unwrapPage,
} from "@/services/axios";
import type {
  AdminOverview,
  AdminTransaction,
  AdminTransactionDetail,
  AdminUserItem,
  CategoryUpsertInput,
  CouponUpdateInput,
  CouponUpsertInput,
  ProductUpsertInput,
} from "@/types/admin";
import type { Category, Product } from "@/types/catalog";
import type { DiscountCoupon } from "@/types/checkout";

export const adminApi = {
  overview: (signal?: AbortSignal) =>
    unwrapItem<AdminOverview>(apiClient.get("/admin/overview", { signal })),

  createProduct: (body: ProductUpsertInput) =>
    unwrapItem<Product>(apiClient.post("/admin/products", body)),

  updateProduct: (id: string, body: Partial<ProductUpsertInput>) =>
    unwrapItem<Product>(apiClient.patch(`/admin/products/${id}`, body)),

  deleteProduct: (id: string) =>
    unwrapItem<null>(apiClient.delete(`/admin/products/${id}`)),

  createCategory: (body: CategoryUpsertInput) =>
    unwrapItem<Category>(apiClient.post("/admin/categories", body)),

  updateCategory: (slug: string, body: Partial<CategoryUpsertInput>) =>
    unwrapItem<Category>(apiClient.patch(`/admin/categories/${slug}`, body)),

  deleteCategory: (slug: string) =>
    unwrapItem<null>(apiClient.delete(`/admin/categories/${slug}`)),

  listTransactions: (
    filters: {
      type?: string;
      status?: string;
      page?: number;
      limit?: number;
      q?: string;
      sort?: string;
    } = {},
    signal?: AbortSignal,
  ) =>
    unwrapPage<AdminTransaction>(
      apiClient.get("/admin/transactions", { params: params(filters), signal }),
    ),

  getTransaction: (id: string, signal?: AbortSignal) =>
    unwrapItem<AdminTransactionDetail>(
      apiClient.get(`/admin/transactions/${id}`, { signal }),
    ),

  updateTransaction: (
    id: string,
    body: { status?: string; paymentStatus?: string; notes?: string | null },
  ) =>
    unwrapItem<AdminTransaction>(
      apiClient.patch(`/admin/transactions/${id}`, body),
    ),

  listUsers: (
    filters: {
      page?: number;
      limit?: number;
      q?: string;
      role?: string;
      sort?: string;
    } = {},
    signal?: AbortSignal,
  ) =>
    unwrapPage<AdminUserItem>(
      apiClient.get("/admin/users", { params: params(filters), signal }),
    ),

  listCoupons: (signal?: AbortSignal) =>
    unwrapList<DiscountCoupon>(apiClient.get("/admin/coupons", { signal })),

  createCoupon: (body: CouponUpsertInput) =>
    unwrapItem<DiscountCoupon>(apiClient.post("/admin/coupons", body)),

  updateCoupon: (code: string, body: CouponUpdateInput) =>
    unwrapItem<DiscountCoupon>(
      apiClient.patch(`/admin/coupons/${encodeURIComponent(code)}`, body),
    ),

  deleteCoupon: (code: string) =>
    unwrapItem<null>(
      apiClient.delete(`/admin/coupons/${encodeURIComponent(code)}`),
    ),
};
