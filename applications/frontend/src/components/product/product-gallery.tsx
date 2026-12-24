"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/helpers/cn";
import type { ProductImage as Img } from "@/types/catalog";
import { ProductImage } from "./product-image";

export function ProductGallery({
  images,
  name,
  category,
  fallbackIcon,
}: {
  images: Img[];
  name: string;
  category: string;
  fallbackIcon: string | null;
}) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const current = images[index];
  const go = (d: number) =>
    setIndex((i) => (i + d + images.length) % images.length);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {images.length > 1 && (
        <div className="scrollbar-none flex gap-3 overflow-x-auto sm:w-[104px] sm:shrink-0 sm:flex-col">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative aspect-[1/0.85] w-20 shrink-0 overflow-hidden rounded-lg border-2 transition sm:w-full",
                i === index
                  ? "border-brand-700"
                  : "border-transparent opacity-80 hover:opacity-100",
              )}
            >
              <Image
                src={img.url}
                alt=""
                fill
                sizes="104px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-square flex-1 overflow-hidden rounded-xl bg-surface sm:aspect-[1/1.1] lg:self-start">
        <ProductImage
          src={current?.url}
          alt={current?.alt ?? name}
          category={category}
          fallbackIcon={fallbackIcon}
          priority
          sizes="(min-width: 1280px) 34vw, 90vw"
        />
        {current && (
          <button
            type="button"
            onClick={() => setZoom(true)}
            aria-label="View full screen"
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brand-900 shadow transition hover:bg-white"
          >
            <Expand size={16} />
          </button>
        )}
        {images.length > 1 && (
          <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between sm:hidden">
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => go(-1)}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brand-900"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => go(1)}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brand-900"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {zoom && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6"
          role="dialog"
          aria-modal="true"
          aria-label={name}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setZoom(false)}
            className="absolute right-5 top-5 text-white/80 hover:text-white"
          >
            <X size={26} />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => go(-1)}
                className="absolute left-5 text-white/80 hover:text-white"
              >
                <ChevronLeft size={34} />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => go(1)}
                className="absolute right-5 text-white/80 hover:text-white"
              >
                <ChevronRight size={34} />
              </button>
            </>
          )}
          <div className="relative h-full max-h-[80vh] w-full max-w-4xl">
            <Image
              src={current.url}
              alt={current.alt}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
