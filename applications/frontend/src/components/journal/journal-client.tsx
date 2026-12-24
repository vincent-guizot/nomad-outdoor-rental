"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Badge, Pagination, SkeletonList } from "@/components/ui/misc";
import { Select } from "@/components/ui/form";
import { QueryState } from "@/components/QueryState";
import { usePosts } from "@/features/journal/hooks";
import { cn } from "@/helpers/cn";
import type { JournalCategory, PostSummary } from "@/types/journal";
import { AuthorLine, PostCard } from "./post-card";
import {
  BannerReveal,
  BannerContent,
  BannerMedia,
} from "@/components/ui/banner-reveal";
import { usePageVisible } from "@/hooks/use-page-visible";
import { useUiStore } from "@/store/ui-store";

/** Carousel cerita unggulan di atas halaman Journal (berganti otomatis tiap 6 detik). */
export function FeaturedCarousel({ posts }: { posts: PostSummary[] }) {
  const [i, setI] = useState(0);
  const pageVisible = usePageVisible();
  const splashOpen = useUiStore((state) => state.splashOpen);
  const reducedMotion = useReducedMotion();
  const advance = useCallback(
    () => setI((index) => (index + 1) % posts.length),
    [posts.length],
  );
  useEffect(() => {
    if (posts.length < 2 || !pageVisible || splashOpen || reducedMotion) return;
    const t = setInterval(advance, 6000);
    return () => clearInterval(t);
  }, [posts.length, pageVisible, splashOpen, reducedMotion, advance]);
  const activeIndex = posts.length ? i % posts.length : 0;
  const post = posts[activeIndex];
  if (!post) return null;

  return (
    <BannerReveal
      aria-roledescription="carousel"
      aria-label="Featured stories"
      className="relative isolate min-h-[300px] overflow-hidden rounded-2xl bg-brand-950 text-white md:min-h-[320px]"
    >
      <BannerMedia className="absolute inset-0 -z-10">
        {posts.map((p, idx) => (
          <Image
            key={p.id}
            src={p.cover}
            alt=""
            fill
            priority={idx === 0}
            sizes="70vw"
            className={cn(
              "object-cover transition-opacity duration-700",
              idx === activeIndex ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </BannerMedia>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
      <BannerContent
        key={post.id}
        className="flex h-full max-w-lg flex-col justify-center p-7 md:p-8"
      >
        <Badge tone="brand" className="w-fit bg-brand-700 text-white">
          {post.featured ? "Featured Story" : "Editor's Pick"}
        </Badge>
        <h2 className="hero-title mt-4 text-[34px] md:text-[42px]">
          <Link href={`/journal/${post.slug}`} className="hover:underline">
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/85">
          {post.excerpt}
        </p>
        <div className="mt-5">
          <AuthorLine post={post} light />
        </div>
      </BannerContent>
      <div className="absolute bottom-5 right-6 flex gap-2">
        {posts.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            aria-label={`Show story ${idx + 1}`}
            aria-current={idx === activeIndex}
            onClick={() => setI(idx)}
            className={cn(
              "h-2 rounded-full transition-all",
              idx === activeIndex
                ? "w-5 bg-white"
                : "w-2 bg-white/50 hover:bg-white/80",
            )}
          />
        ))}
      </div>
    </BannerReveal>
  );
}

const CHIPS = [{ slug: "all", label: "All" }];

/** "Latest Stories" dengan filter kategori + urutan, data dari /journal/posts. */
export function LatestStories({
  categories,
  initialCategory,
}: {
  categories: JournalCategory[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState(initialCategory ?? "all");
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const query = usePosts({
    category,
    sort: sort as "latest" | "oldest" | "popular",
    page,
    limit: 4,
  });
  const chips = useMemo(
    () =>
      [
        ...CHIPS,
        ...categories.map((c) => ({
          slug: c.slug,
          label: c.slug === "gear" ? "Gear" : c.name,
        })),
      ].filter((c) => c.slug !== "tips"),
    [categories],
  );

  return (
    <section
      id="latest"
      aria-labelledby="latest-title"
      className="scroll-mt-24"
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 id="latest-title" className="mr-auto text-[22px] font-semibold">
          Latest Stories
        </h2>
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={category === c.slug}
              onClick={() => {
                setCategory(c.slug);
                setPage(1);
              }}
              className={cn(
                "h-9 rounded-lg border px-3.5 text-sm transition",
                category === c.slug
                  ? "border-brand-800 bg-brand-800 text-white"
                  : "border-line bg-card hover:border-brand-400",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <Select
          aria-label="Sort stories"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-32"
        >
          <option value="latest">Latest</option>
          <option value="oldest">Oldest</option>
          <option value="popular">Longest reads</option>
        </Select>
      </div>
      <QueryState
        query={query}
        loading={
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <SkeletonList count={4} className="aspect-[3/4]" />
          </div>
        }
        isEmpty={(d) => !d.items.length}
        empty={{
          title: "No stories in this category yet",
          description: "Try another category or check back soon.",
        }}
      >
        {(d) => (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {d.items.map((p, index) => (
                <PostCard key={p.id} post={p} index={index} />
              ))}
            </div>
            <div className="mt-6">
              <Pagination
                page={d.pagination.page}
                totalPages={d.pagination.totalPages}
                onChange={setPage}
              />
            </div>
          </>
        )}
      </QueryState>
    </section>
  );
}
