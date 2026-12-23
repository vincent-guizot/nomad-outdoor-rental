import type { Product } from "./catalog";

export interface Author {
  id: string;
  slug: string;
  name: string;
  avatar: string;
  bio: string;
  storyCount?: number;
}

export interface JournalCategory {
  id: string;
  slug: string;
  name: string;
  label: string;
  articleCount?: number;
}

export interface Topic {
  slug: string;
  name: string;
  icon: string;
  articleCount: number;
}

export type PostBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string }
  | { type: "image"; src: string; alt: string }
  | { type: "gallery"; images: string[] };

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  topic: string;
  authorId: string;
  publishedAt: string;
  readTime: number;
  cover: string;
  featured: boolean;
  editorsPick: boolean;
  trendingRank: number | null;
  location: string | null;
  productIds: string[];
  author: Author | null;
  categoryInfo: JournalCategory | null;
}

export interface Post extends PostSummary {
  content: PostBlock[];
  related: PostSummary[];
  gear: Product[];
}

export interface PostQuery {
  category?: string;
  topic?: string;
  author?: string;
  q?: string;
  featured?: boolean;
  editorsPick?: boolean;
  sort?: "latest" | "oldest" | "popular";
  page?: number;
  limit?: number;
}
