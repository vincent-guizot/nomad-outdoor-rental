"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { journalApi, type PostQuery } from "./api";

export const usePosts = (query: PostQuery) =>
  useQuery({ queryKey: ["posts", query], queryFn: () => journalApi.listPosts(query), placeholderData: keepPreviousData });
