import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, TrendingUp } from "lucide-react";
import { FeaturedCarousel, LatestStories } from "@/components/journal/journal-client";
import { NewsletterForm } from "@/components/shared/newsletter-form";
import { journalApi } from "@/services/journal";
import { orNotFound } from "@/lib/server-data";

export const metadata: Metadata = {
  title: "Journal",
  description: "Stories, guides, and inspiration for every adventure.",
};

const CATEGORY_ICONS: Record<string, string> = {
  guides: "backpacks_and_bags",
  stories: "navigation",
  gear: "tools_and_repair",
  destinations: "mountaineering",
  tips: "lighting",
};

type Props = { searchParams: Promise<{ category?: string }> };

export default async function JournalPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const [picks, categories, authors, trending, topics] = await orNotFound(
    Promise.all([
      journalApi.listPosts({ editorsPick: true, limit: 5 }),
      journalApi.listCategories(),
      journalApi.listAuthors(),
      journalApi.listTrending(),
      journalApi.listTopics(),
    ]),
  );
  const featured = [...picks.items].sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-8">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Journal</h1>
          <p className="mt-1.5 text-[15px] text-muted">Stories, guides, and inspiration for every adventure.</p>
          <div className="mt-5">
            <FeaturedCarousel posts={featured} />
          </div>
        </div>

        <LatestStories key={category ?? "all"} categories={categories} initialCategory={category} />

        <section aria-labelledby="topics">
          <h2 id="topics" className="mb-3 text-lg font-semibold">
            Popular Topics
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {topics.map((t) => (
              <span key={t.slug} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-card px-3.5 text-sm">
                <Image src={`/icons/${t.icon}.png`} alt="" width={20} height={20} className="h-5 w-5 object-contain" />
                {t.name}
                <span className="text-xs text-subtle">{t.articleCount}</span>
              </span>
            ))}
          </div>
        </section>

        <section aria-labelledby="picks">
          <h2 id="picks" className="mb-3 text-lg font-semibold">
            Editor&apos;s Picks
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {picks.items.slice(0, 4).map((p) => (
              <Link key={p.id} href={`/journal/${p.slug}`} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-xl p-4 text-white">
                <Image src={p.cover} alt="" fill sizes="25vw" className="-z-10 object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 to-transparent" />
                <span className="text-sm font-semibold leading-snug">{p.title}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
        <div className="rounded-xl bg-surface p-5">
          <p className="text-sm text-muted">Find inspiration for your next adventure.</p>
          <NewsletterForm source="journal" className="mt-3" note="No spam. Unsubscribe anytime." />
        </div>

        <div className="card p-5">
          <h2 className="text-lg font-semibold">Categories</h2>
          <ul className="mt-3 divide-y divide-line">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/journal?category=${c.slug}#latest`} className="group flex items-center gap-3 py-2.5">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-surface">
                    <Image src={`/icons/${CATEGORY_ICONS[c.slug]}.png`} alt="" width={22} height={22} className="h-[22px] w-[22px] object-contain" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{c.name}</span>
                    <span className="block text-xs text-muted">{c.articleCount} articles</span>
                  </span>
                  <ChevronRight size={16} className="text-muted transition group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <h2 className="text-lg font-semibold">Top Authors</h2>
          <ul className="mt-3 space-y-3">
            {authors.slice(0, 4).map((a) => (
              <li key={a.id} className="flex items-center gap-3 text-sm">
                <Image src={a.avatar} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                <span className="flex-1 font-medium">{a.name}</span>
                <span className="text-xs text-muted">{a.storyCount} stories</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <TrendingUp size={18} /> Trending Now
          </h2>
          <ol className="mt-3 space-y-3">
            {trending.map((p, i) => (
              <li key={p.id}>
                <Link href={`/journal/${p.slug}`} className="group flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface text-xs font-semibold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-300">{p.title}</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href="/journal#latest" className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            View All Stories <ArrowRight size={14} />
          </Link>
        </div>
      </aside>
    </div>
  );
}
