import { BannerReveal, BannerContent, BannerMedia } from "@/components/ui/banner-reveal";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/misc";
import { catalogApi } from "@/services/catalog";
import { orNotFound } from "@/lib/server-data";
import { CardReveal } from "@/components/ui/card-reveal";

export const metadata: Metadata = {
  title: "Collections",
  description: "Curated gear collections for every kind of adventure.",
};

export default async function CollectionsPage() {
  const collections = await orNotFound(catalogApi.listCollections());

  return (
    <div>
      <h1 className="text-[34px] font-bold tracking-tight">Collections</h1>
      <p className="mt-1.5 text-[15px] text-muted">Curated gear collections for every kind of adventure.</p>

      <BannerReveal className="relative isolate mt-6 min-h-[300px] overflow-hidden rounded-2xl bg-scrim text-white">
        <BannerMedia className="absolute inset-y-0 right-0 -z-10 w-full md:w-[60%]">
          <Image src="/images/hero/collections.jpg" alt="Explorer sitting next to a tent at sunset" fill priority sizes="60vw" className="object-cover" />
        </BannerMedia>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-scrim from-35% via-scrim/60 to-transparent" />
        <BannerContent className="p-8 md:p-10">
          <h2 className="hero-title text-[42px] md:text-[52px]">
            Gear, stories,
            <br /> adventures.
          </h2>
          <p className="mt-3 max-w-xs text-[15px] text-white/85">Handpicked collections to inspire your next journey.</p>
          <ButtonLink href="#all" className="mt-6">
            Explore All Collections
          </ButtonLink>
        </BannerContent>
      </BannerReveal>

      <div id="all" className="mt-6 grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c, index) => (
          <CardReveal key={c.id} index={index}>
            <Link
              href={`/collections/${c.slug}`}
              className="group relative isolate flex aspect-[1/0.95] h-full flex-col justify-end overflow-hidden rounded-xl bg-brand-900 p-5 text-white shadow-card"
            >
              <Image src={c.image} alt="" fill sizes="(min-width:1024px) 30vw, 50vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              {c.badge && (
                <Badge tone="light" className="absolute left-4 top-4">
                  {c.badge}
                </Badge>
              )}
              <h3 className="font-display text-2xl font-semibold">{c.name}</h3>
              <p className="mt-1 max-w-[16rem] text-sm text-white/80">{c.description}</p>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-medium">
                {c.productCount} items <ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </p>
            </Link>
          </CardReveal>
        ))}
      </div>
    </div>
  );
}
