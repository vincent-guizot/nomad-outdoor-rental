import { apiClient, params, unwrapItem, unwrapList, unwrapPage } from "@/lib/api-client";
import type { Activity, Brand, Category, Collection, OutdoorFeature, Product, ProductDetail, Question, Review, SearchResults } from "@/types";

export interface ProductQuery {
  q?: string;
  category?: string[];
  brand?: string[];
  activity?: string[];
  feature?: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  rentable?: boolean;
  featured?: boolean;
  badge?: string;
  sort?: string;
  page?: number;
  limit?: number;
  ids?: string[];
}

/** Semua panggilan API katalog. Dipakai hooks (client) dan Server Component. */
export const catalogApi = {
  listProducts: (q: ProductQuery = {}) => unwrapPage<Product>(apiClient.get("/products", { params: params({ ...q }) })),
  getProduct: (idOrSlug: string | number) => unwrapItem<ProductDetail>(apiClient.get(`/products/${idOrSlug}`)),
  relatedProducts: (idOrSlug: string | number, limit = 4) => unwrapList<Product>(apiClient.get(`/products/${idOrSlug}/related`, { params: { limit } })),
  listReviews: (idOrSlug: string | number, limit = 10) => unwrapPage<Review>(apiClient.get(`/products/${idOrSlug}/reviews`, { params: { limit } })),
  listQuestions: (idOrSlug: string | number) => unwrapList<Question>(apiClient.get(`/products/${idOrSlug}/questions`)),
  listCategories: () => unwrapList<Category>(apiClient.get("/categories")),
  listBrands: (rentable?: boolean) => unwrapList<Brand>(apiClient.get("/brands", { params: params({ rentable }) })),
  listOutdoorActivities: (rentable?: boolean) => unwrapList<Activity>(apiClient.get("/outdoor-activities", { params: params({ rentable }) })),
  listOutdoorFeatures: () => unwrapList<OutdoorFeature>(apiClient.get("/outdoor-features")),
  listCollections: () => unwrapList<Collection>(apiClient.get("/collections")),
  getCollection: (slug: string) => unwrapItem<Collection>(apiClient.get(`/collections/${slug}`)),
  search: (q: string) => unwrapItem<SearchResults>(apiClient.get("/search", { params: { q } })),
};
