import Image from "next/image";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Badge } from "@/components/ui/misc";
import { formatDate } from "@/helpers/format";
import type { PostSummary } from "@/types/journal";
import { CardReveal } from "@/components/ui/card-reveal";

export function AuthorLine({
  post,
  light,
}: {
  post: PostSummary;
  light?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      {post.author && (
        <Image
          src={post.author.avatar}
          alt=""
          width={32}
          height={32}
          className="h-8 w-8 rounded-full object-cover"
        />
      )}
      <div className="leading-tight">
        <p
          className={
            light ? "text-sm font-medium text-white" : "text-[13px] font-medium"
          }
        >
          {post.author?.name}
        </p>
        <p
          className={
            light ? "text-xs text-white/75" : "text-[11.5px] text-muted"
          }
        >
          {formatDate(post.publishedAt)} · {post.readTime} min read
        </p>
      </div>
    </div>
  );
}

export function PostCard({
  post,
  index = 0,
}: {
  post: PostSummary;
  index?: number;
}) {
  return (
    <CardReveal index={index} className="h-full">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card shadow-card transition-shadow duration-200 hover:shadow-lift">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface">
          <Image
            src={post.cover}
            alt=""
            fill
            sizes="(min-width:1280px) 20vw, 45vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          {post.categoryInfo && (
            <Badge tone="dark" className="absolute left-3 top-3">
              {post.categoryInfo.label}
            </Badge>
          )}
        </div>
        <div className="flex flex-1 flex-col p-3.5">
          <h3 className="text-[16px] font-semibold leading-snug">
            <Link
              href={`/journal/${post.slug}`}
              className="after:absolute after:inset-0"
            >
              {post.title}
            </Link>
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[13px] text-muted">
            {post.excerpt}
          </p>
          <div className="mt-auto flex items-end justify-between pt-4">
            <AuthorLine post={post} />
            <Bookmark size={18} className="text-muted" aria-hidden />
          </div>
        </div>
      </article>
    </CardReveal>
  );
}
