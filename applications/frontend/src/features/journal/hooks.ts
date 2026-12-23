"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { journalApi } from "@/services/journal";
import type { PostQuery } from "@/types/journal";

const LONG = 5 * 60 * 1000;

export function usePosts(query: PostQuery = {}) {
  return useQuery({
    queryKey: ["posts", query],
    queryFn: ({ signal }) => journalApi.listPosts(query, signal),
    placeholderData: keepPreviousData,
  });
}

export function usePost(slug: string) {
  return useQuery({
    queryKey: ["post", slug],
    queryFn: ({ signal }) => journalApi.getPost(slug, signal),
    enabled: slug.trim().length > 0,
  });
}

export function useJournalCategories() {
  return useQuery({
    queryKey: ["journal-categories"],
    queryFn: ({ signal }) => journalApi.listCategories(signal),
    staleTime: LONG,
  });
}

export function useJournalAuthors() {
  return useQuery({
    queryKey: ["journal-authors"],
    queryFn: ({ signal }) => journalApi.listAuthors(signal),
    staleTime: LONG,
  });
}

export function useJournalTopics() {
  return useQuery({
    queryKey: ["journal-topics"],
    queryFn: ({ signal }) => journalApi.listTopics(signal),
    staleTime: LONG,
  });
}

export function useTrendingPosts() {
  return useQuery({
    queryKey: ["journal-trending"],
    queryFn: ({ signal }) => journalApi.listTrending(signal),
  });
}
