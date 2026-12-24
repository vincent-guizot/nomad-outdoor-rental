"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/helpers/cn";

const CATEGORY_ICON: Record<string, string> = {
  tents: "tents_and_shelters",
  backpacks: "backpacks_and_bags",
  sleeping: "sleeping_gear",
  cooking: "camp_kitchen",
  clothing: "outdoor_clothing",
  footwear: "footwear",
  accessories: "camp_accessories",
  tools: "tools_and_repair",
};

/**
 * Foto produk dengan fallback: kalau `src` kosong atau gagal dimuat,
 * tampilkan ilustrasi ikon kategori (public/icons) di atas latar krem.
 */
export function ProductImage({
  src,
  alt,
  category,
  fallbackIcon,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className,
  priority,
}: {
  src: string | null | undefined;
  alt: string;
  category?: string;
  fallbackIcon?: string | null;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const icon =
    fallbackIcon ||
    (category ? CATEGORY_ICON[category] : undefined) ||
    "camping";

  if (!src || failed) {
    return (
      <div
        className={cn(
          "relative grid h-full w-full place-items-center bg-gradient-to-br from-surface to-bg",
          className,
        )}
      >
        <Image
          src={`/icons/${icon}.png`}
          alt={alt}
          width={160}
          height={140}
          className="h-1/2 w-auto object-contain opacity-90"
        />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
      onError={() => setFailed(true)}
    />
  );
}
