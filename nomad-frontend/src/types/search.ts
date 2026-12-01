import type { Category, Product } from "./catalog";
import type { PostSummary } from "./journal";

export interface SearchResults {
  query: string;
  products: Product[];
  posts: PostSummary[];
  categories: Category[];
}
