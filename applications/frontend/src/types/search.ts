import type { Category, Product } from "./catalog";
import type { PostSummary } from "./journal";

export interface SearchResults {
  query: string;
  products: Product[];
  posts: Pick<
    PostSummary,
    | "id"
    | "slug"
    | "title"
    | "excerpt"
    | "category"
    | "topic"
    | "authorId"
    | "publishedAt"
    | "readTime"
    | "cover"
    | "location"
  >[];
  categories: Omit<Category, "productCount">[];
}
