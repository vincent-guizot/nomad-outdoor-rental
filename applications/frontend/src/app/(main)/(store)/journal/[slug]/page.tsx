import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { MountainMark } from "@/components/brand/logo";
import { ShareButtons } from "@/components/journal/share-buttons";
import { ProductRow } from "@/components/product/product-card";
import { NewsletterForm } from "@/components/shared/newsletter-form";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Breadcrumb } from "@/components/ui/misc";
import { formatDate, formatMoney } from "@/helpers/format";
import { journalApi } from "@/services/journal";
import { orNotFound } from "@/lib/server-data";
import { BannerReveal, BannerMedia } from "@/components/ui/banner-reveal";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await orNotFound(journalApi.getPost(slug));
  return { title: post.title, description: post.excerpt, openGraph: { images: [post.cover] } };
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const post = await orNotFound(journalApi.getPost(slug));
  const topic = post.topic.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Journal", href: "/journal" },
          { label: post.categoryInfo?.name ?? "Stories", href: `/journal?category=${post.category}#latest` },
          { label: topic },
          { label: post.title },
        ]}
      />
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0">
          <BannerReveal key={slug} aria-label={post.title} className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-surface shadow-card">
            <BannerMedia className="absolute inset-0">
              <Image src={post.cover} alt="" fill priority sizes="(min-width:1280px) 820px, 100vw" className="object-cover" />
            </BannerMedia>
            {post.categoryInfo && (
              <Badge tone="dark" className="absolute left-4 top-4">
                {post.categoryInfo.label}
              </Badge>
            )}
            <span className="absolute bottom-4 left-4 rounded-md bg-black/50 px-2.5 py-1 text-xs text-white backdrop-blur">{post.readTime} min read</span>
          </BannerReveal>

          <h1 className="mt-6 text-[32px] font-bold leading-tight tracking-tight md:text-[38px]">{post.title}</h1>
          <p className="mt-3 text-[16.5px] leading-relaxed text-muted">{post.excerpt}</p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
            <div className="flex items-center gap-3">
              {post.author && <Image src={post.author.avatar} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover ring-1 ring-line" />}
              <div className="leading-tight">
                <p className="text-sm font-semibold">{post.author?.name}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {formatDate(post.publishedAt)} · {topic}
                  {post.location && ` · ${post.location}`}
                </p>
              </div>
            </div>
            <ShareButtons title={post.title} />
          </div>

        <div className="mt-6 space-y-4 text-[15.5px] leading-[1.75] text-ink/85">
          {post.content.map((b, i) => {
            switch (b.type) {
              case "heading":
                return (
                  <h2 key={i} className="pt-3 text-xl font-semibold text-ink">
                    {b.text}
                  </h2>
                );
              case "paragraph":
                return <p key={i}>{b.text}</p>;
              case "quote":
                return (
                  <blockquote key={i} className="flex gap-3 rounded-xl bg-surface px-5 py-4 text-ink">
                    <Quote size={22} className="shrink-0 text-brand-400" />
                    <p>{b.text}</p>
                  </blockquote>
                );
              case "image":
                return (
                  <div key={i} className="relative aspect-[16/6.5] overflow-hidden rounded-xl">
                    <Image src={b.src} alt={b.alt} fill sizes="720px" className="object-cover" />
                  </div>
                );
              case "gallery":
                return (
                  <div key={i} className="grid grid-cols-5 gap-2">
                    {b.images.map((src) => (
                      <div key={src} className="relative aspect-[2/1] overflow-hidden rounded-md">
                        <Image src={src} alt="" fill sizes="150px" className="object-cover" />
                      </div>
                    ))}
                  </div>
                );
            }
          })}
        </div>

        <div className="relative isolate mt-8 overflow-hidden rounded-2xl bg-surface p-6">
          <div className="absolute inset-y-0 right-0 -z-10 hidden w-[40%] sm:block">
            <Image src="/images/hero/cta-hikers.jpg" alt="" fill sizes="300px" className="object-cover" />
          </div>
          <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-surface from-55% to-transparent sm:block" />
          <div className="flex gap-4">
            <MountainMark className="h-7 w-10 shrink-0 text-brand-800 [--mark-inner:rgb(var(--surface))] dark:text-brand-200" />
            <div className="max-w-sm">
              <p className="text-lg font-semibold">Planning Your Own Adventure?</p>
              <p className="mt-1 text-sm text-muted">Check out our guides and gear recommendations for your next trip.</p>
              <ButtonLink href="/journal?category=guides#latest" size="sm" className="mt-4">
                Explore Guides <ArrowRight size={15} />
              </ButtonLink>
            </div>
          </div>
        </div>
      </article>

      <aside className="space-y-5 xl:sticky xl:top-24">
        {post.author && (
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">About the Author</p>
            <div className="mt-3.5 flex items-center gap-3.5">
              <Image src={post.author.avatar} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-line" />
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-ink">{post.author.name}</p>
                <p className="text-xs text-muted">Nomad Editorial</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{post.author.bio}</p>
          </div>
        )}

        <div className="card p-5">
          <p className="font-semibold">Related Stories</p>
          <ul className="mt-4 space-y-4">
            {post.related.map((r) => (
              <li key={r.id}>
                <Link href={`/journal/${r.slug}`} className="group flex gap-3">
                  <span className="relative h-[76px] w-[68px] shrink-0 overflow-hidden rounded-lg">
                    <Image src={r.cover} alt="" fill sizes="70px" className="object-cover" />
                  </span>
                  <span>
                    <Badge tone="neutral" className="text-[10px]">{r.categoryInfo?.label}</Badge>
                    <span className="mt-1 block text-sm font-medium leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-300">{r.title}</span>
                    <span className="mt-1 block text-xs text-muted">{r.readTime} min read</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/journal#latest" className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            View all stories <ArrowRight size={14} />
          </Link>
        </div>

        {post.gear.length > 0 && (
          <div className="card p-5">
            <p className="font-semibold">Gear Featured in This Story</p>
            <div className="mt-4 space-y-4">
              {post.gear.map((g) => (
                <ProductRow
                  key={g.id}
                  product={g}
                  meta={
                    <>
                      <p className="text-xs text-muted">{g.subcategory}</p>
                      <p className="text-sm font-semibold tabular-nums text-brand-600 dark:text-brand-300">{formatMoney(g.price)}</p>
                    </>
                  }
                />
              ))}
            </div>
            <Link href="/shop" className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
              View all gear <ArrowRight size={14} />
            </Link>
          </div>
        )}

        <div className="rounded-xl bg-surface p-5">
          <p className="text-xl font-semibold leading-snug">Get More Adventure Inspiration</p>
          <p className="mt-2 text-sm text-muted">Stories, guides, and gear tips delivered to your inbox.</p>
          <NewsletterForm source="story" className="mt-4" note="No spam. Unsubscribe anytime." />
        </div>
      </aside>
      </div>
    </div>
  );
}
