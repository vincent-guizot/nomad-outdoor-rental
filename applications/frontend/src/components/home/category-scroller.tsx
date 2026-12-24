"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Category } from "@/types/catalog";

/** "Shop by Category" — baris ikon kategori yang bisa digeser. */
export function CategoryScroller({ categories }: { categories: Category[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const update = () => {
      const left = track.scrollLeft > 1;
      const right =
        track.scrollLeft < track.scrollWidth - track.clientWidth - 1;
      setCanScroll((previous) =>
        previous.left === left && previous.right === right
          ? previous
          : { left, right },
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    track.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", update);
    };
  }, [categories.length]);

  const scroll = (direction: number) => {
    const track = ref.current;
    if (!track) return;
    track.scrollBy({
      left: direction * track.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  return (
    <section aria-labelledby="shop-by-category">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="shop-by-category" className="section-title">
          Shop by Category
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scroll(-1)}
            disabled={!canScroll.left}
            aria-controls={trackId}
            aria-label="Scroll categories left"
            className="grid h-7 w-7 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            disabled={!canScroll.right}
            aria-controls={trackId}
            aria-label="Scroll categories right"
            className="grid h-7 w-7 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <div
        id={trackId}
        ref={ref}
        tabIndex={0}
        aria-label="Product categories"
        className="scrollbar-none -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1"
      >
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.slug}`}
            className="group flex w-[100px] shrink-0 snap-start flex-col items-center gap-2 rounded-xl border border-line bg-card px-2 pb-3 pt-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-lift 2xl:flex-1"
          >
            <span className="relative h-12 w-14">
              <Image
                src={`/icons/${c.icon}.png`}
                alt=""
                fill
                sizes="56px"
                className="object-contain transition duration-300 group-hover:scale-110"
              />
            </span>
            <span className="text-[13px] font-medium text-ink">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
