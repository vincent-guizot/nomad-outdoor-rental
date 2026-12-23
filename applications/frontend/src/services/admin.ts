import { apiClient, params, unwrapItem, unwrapPage } from "@/services/axios";
import type {
  AdminOverview,
  AdminTransaction,
  AdminTransactionDetail,
  AdminUserItem,
  CategoryUpsertInput,
  ProductUpsertInput,
} from "@/types/admin";
import type { Category, Product } from "@/types/catalog";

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
    filters: { type?: string; status?: string; page?: number; limit?: number; q?: string; sort?: string } = {},
    signal?: AbortSignal,
  ) =>
    unwrapPage<AdminTransaction>(
      apiClient.get("/admin/transactions", { params: params(filters), signal }),
    ),

  getTransaction: (id: string, signal?: AbortSignal) =>
    unwrapItem<AdminTransactionDetail>(apiClient.get(`/admin/transactions/${id}`, { signal })),

  updateTransaction: (
    id: string,
    body: { status?: string; paymentStatus?: string; notes?: string | null },
  ) => unwrapItem<AdminTransaction>(apiClient.patch(`/admin/transactions/${id}`, body)),

  listUsers: (
    filters: { page?: number; limit?: number; q?: string; role?: string; sort?: string } = {},
    signal?: AbortSignal,
  ) =>
    unwrapPage<AdminUserItem>(
      apiClient.get("/admin/users", { params: params(filters), signal }),
    ),
};
