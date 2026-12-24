import type { PostQuery } from "@/types/journal";
import {
  apiClient,
  params,
  unwrapItem,
  unwrapList,
  unwrapPage,
} from "@/services/axios";
import type {
  Author,
  JournalCategory,
  Post,
  PostSummary,
  Topic,
} from "@/types/journal";

export const journalApi = {
  listPosts: (q: PostQuery = {}, signal?: AbortSignal) =>
    unwrapPage<PostSummary>(
      apiClient.get("/journal/posts", { params: params({ ...q }), signal }),
    ),
  getPost: (slug: string, signal?: AbortSignal) =>
    unwrapItem<Post>(apiClient.get(`/journal/posts/${slug}`, { signal })),
  listCategories: (signal?: AbortSignal) =>
    unwrapList<JournalCategory>(
      apiClient.get("/journal/categories", { signal }),
    ),
  listAuthors: (signal?: AbortSignal) =>
    unwrapList<Author>(apiClient.get("/journal/authors", { signal })),
  listTopics: (signal?: AbortSignal) =>
    unwrapList<Topic>(apiClient.get("/journal/topics", { signal })),
  listTrending: (signal?: AbortSignal) =>
    unwrapList<PostSummary>(apiClient.get("/journal/trending", { signal })),
};
