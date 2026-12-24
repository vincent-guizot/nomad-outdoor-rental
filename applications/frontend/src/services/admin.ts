import {
  apiClient,
  params,
  unwrapItem,
  unwrapList,
  unwrapPage,
} from "@/services/axios";
import type {
  AdminOverview,
  AdminReview,
  AdminTransaction,
  AdminTransactionDetail,
  AdminUserCreateInput,
  AdminUserItem,
  AdminUserUpdateInput,
  CategoryUpsertInput,
  CouponUpdateInput,
  CouponUpsertInput,
  ProductUpsertInput,
  ReviewCreateInput,
  ReviewUpdateInput,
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

  getUser: (id: string, signal?: AbortSignal) =>
    unwrapItem<AdminUserItem>(apiClient.get(`/admin/users/${id}`, { signal })),

  createUser: (body: AdminUserCreateInput) =>
    unwrapItem<AdminUserItem>(apiClient.post("/admin/users", body)),

  updateUser: (id: string, body: AdminUserUpdateInput) =>
    unwrapItem<AdminUserItem>(apiClient.patch(`/admin/users/${id}`, body)),

  deleteUser: (id: string) =>
    unwrapItem<null>(apiClient.delete(`/admin/users/${id}`)),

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

  listReviews: (
    filters: {
      page?: number;
      limit?: number;
      q?: string;
      productId?: string;
      rating?: number;
      sort?: string;
    } = {},
    signal?: AbortSignal,
  ) =>
    unwrapPage<AdminReview>(
      apiClient.get("/admin/reviews", { params: params(filters), signal }),
    ),

  createReview: (body: ReviewCreateInput) =>
    unwrapItem<AdminReview>(apiClient.post("/admin/reviews", body)),

  updateReview: (id: string, body: ReviewUpdateInput) =>
    unwrapItem<AdminReview>(apiClient.patch(`/admin/reviews/${id}`, body)),

  deleteReview: (id: string) =>
    unwrapItem<null>(apiClient.delete(`/admin/reviews/${id}`)),
};
