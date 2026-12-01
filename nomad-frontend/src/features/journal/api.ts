import { apiClient, params, unwrapItem, unwrapList, unwrapPage } from "@/services/axios";
import type { Author, JournalCategory, Post, PostSummary, Topic } from "@/types";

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

export const journalApi = {
  listPosts: (q: PostQuery = {}) => unwrapPage<PostSummary>(apiClient.get("/journal/posts", { params: params({ ...q }) })),
  getPost: (slug: string) => unwrapItem<Post>(apiClient.get(`/journal/posts/${slug}`)),
  listCategories: () => unwrapList<JournalCategory>(apiClient.get("/journal/categories")),
  listAuthors: () => unwrapList<Author>(apiClient.get("/journal/authors")),
  listTopics: () => unwrapList<Topic>(apiClient.get("/journal/topics")),
  listTrending: () => unwrapList<PostSummary>(apiClient.get("/journal/trending")),
};
