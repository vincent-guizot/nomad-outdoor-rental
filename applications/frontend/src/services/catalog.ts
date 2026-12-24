import type { ProductQuery } from "@/types/catalog";
import {
  apiClient,
  params,
  unwrapItem,
  unwrapList,
  unwrapPage,
} from "@/services/axios";
import type {
  Activity,
  Brand,
  Category,
  Collection,
  OutdoorFeature,
  Product,
  ProductDetail,
  Question,
  Review,
} from "@/types/catalog";
import type { SearchResults } from "@/types/search";

/** Semua panggilan API katalog. Dipakai hooks (client) dan Server Component. */
export const catalogApi = {
  listProducts: (q: ProductQuery = {}, signal?: AbortSignal) =>
    unwrapPage<Product>(
      apiClient.get("/products", { params: params({ ...q }), signal }),
    ),
  getProduct: (idOrSlug: string | number, signal?: AbortSignal) =>
    unwrapItem<ProductDetail>(
      apiClient.get(`/products/${idOrSlug}`, { signal }),
    ),
  relatedProducts: (
    idOrSlug: string | number,
    limit = 4,
    signal?: AbortSignal,
  ) =>
    unwrapList<Product>(
      apiClient.get(`/products/${idOrSlug}/related`, {
        params: { limit },
        signal,
      }),
    ),
  listReviews: (idOrSlug: string | number, limit = 10, signal?: AbortSignal) =>
    unwrapPage<Review>(
      apiClient.get(`/products/${idOrSlug}/reviews`, {
        params: { limit },
        signal,
      }),
    ),
  listQuestions: (idOrSlug: string | number, signal?: AbortSignal) =>
    unwrapList<Question>(
      apiClient.get(`/products/${idOrSlug}/questions`, { signal }),
    ),
  listCategories: (signal?: AbortSignal) =>
    unwrapList<Category>(apiClient.get("/categories", { signal })),
  listBrands: (rentable?: boolean, signal?: AbortSignal) =>
    unwrapList<Brand>(
      apiClient.get("/brands", { params: params({ rentable }), signal }),
    ),
  listOutdoorActivities: (rentable?: boolean, signal?: AbortSignal) =>
    unwrapList<Activity>(
      apiClient.get("/outdoor-activities", {
        params: params({ rentable }),
        signal,
      }),
    ),
  listOutdoorFeatures: (signal?: AbortSignal) =>
    unwrapList<OutdoorFeature>(apiClient.get("/outdoor-features", { signal })),
  listCollections: (signal?: AbortSignal) =>
    unwrapList<Collection>(apiClient.get("/collections", { signal })),
  getCollection: (slug: string, signal?: AbortSignal) =>
    unwrapItem<Collection>(apiClient.get(`/collections/${slug}`, { signal })),
  search: (q: string, signal?: AbortSignal) =>
    unwrapItem<SearchResults>(
      apiClient.get("/search", { params: { q }, signal }),
    ),
};
