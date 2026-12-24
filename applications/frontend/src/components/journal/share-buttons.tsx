"use client";

import { Link2 } from "lucide-react";
import { toast } from "@/store/toast-store";

/** Tombol bagikan: salin link, X/Twitter, Facebook. */
export function ShareButtons({ title }: { title: string }) {
  const url = () => (typeof window !== "undefined" ? window.location.href : "");
  const open = (href: string) =>
    window.open(href, "_blank", "noopener,noreferrer,width=600,height=500");
  const btn =
    "grid h-9 w-9 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-brand-400";
  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      Share:
      <button
        type="button"
        aria-label="Copy link"
        className={btn}
        onClick={async () => {
          await navigator.clipboard?.writeText(url());
          toast.success("Link copied");
        }}
      >
        <Link2 size={16} />
      </button>
      <button
        type="button"
        aria-label="Share on X"
        className={btn}
        onClick={() =>
          open(
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url())}`,
          )
        }
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5"
          fill="currentColor"
          aria-hidden
        >
          <path d="M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9L1 2h7l4.8 6.4L18.2 2Zm-1.2 18h1.9L7.1 3.9H5.1L17 20Z" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Share on Facebook"
        className={btn}
        onClick={() =>
          open(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`,
          )
        }
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="currentColor"
          aria-hidden
        >
          <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.6V14h2.7v8h3.2Z" />
        </svg>
      </button>
    </div>
  );
}
