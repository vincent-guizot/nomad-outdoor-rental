import { BannerReveal, BannerContent, BannerMedia } from "@/components/ui/banner-reveal";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/shop-view";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Shop",
  description: "Discover premium outdoor gear built for every adventure.",
};

export default function ShopPage() {
  return (
    <div>
      <div className="mb-7 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Shop</h1>
          <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-muted">
            Discover premium outdoor gear built for every adventure.
          </p>
        </div>
        <BannerReveal className="relative isolate overflow-hidden rounded-xl bg-scrim p-6 text-white">
          <BannerMedia className="absolute inset-y-0 right-0 -z-10 w-2/3">
            <Image src="/images/hero/shop-hiker.jpg" alt="" fill sizes="40vw" className="object-cover" />
          </BannerMedia>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-scrim from-30% via-scrim/70 to-transparent" />
          <BannerContent>
            <p className="font-heading text-2xl font-semibold">Built for the Wild.</p>
            <p className="mt-1 text-sm text-white/80">Durable gear. Trusted by explorers.</p>
            <ButtonLink href="/collections" size="sm" className="mt-4">
              Explore Collection
            </ButtonLink>
          </BannerContent>
        </BannerReveal>
      </div>

      <Suspense fallback={<Skeleton className="h-[600px]" />}>
        <ShopView />
      </Suspense>
    </div>
  );
}
