import { BannerReveal, BannerContent, BannerMedia } from "@/components/ui/banner-reveal";
import { ProductGrid } from "@/components/product/product-grid";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Gift, Leaf, ShieldCheck, Sparkles, Tent } from "lucide-react";
import { MountainMark } from "@/components/brand/logo";
import { CategoryScroller } from "@/components/home/category-scroller";
import { ProductRow } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { catalogApi } from "@/services/catalog";
import { orNotFound } from "@/lib/server-data";

const QUICK_LINKS = [
  { title: "Rent Gear", text: "Travel light, adventure heavy.", href: "/rent", icon: Tent, mark: true },
  { title: "Gear Guides", text: "Expert tips for every adventure.", href: "/journal?category=guides", icon: ShieldCheck },
  { title: "Member Perks", text: "Exclusive deals for members.", href: "/register", icon: Gift },
];

const HERO_POINTS = [
  { icon: Award, title: "Premium Quality", text: "Built to last" },
  { icon: Sparkles, title: "Tested in the Wild", text: "Adventure proven" },
  { icon: Leaf, title: "Sustainable Choice", text: "For nature" },
];

export default async function HomePage() {
  const [categories, recommended, bestSellers] = await orNotFound(
    Promise.all([
      catalogApi.listCategories(),
      catalogApi.listProducts({ featured: true, sort: "featured", limit: 4 }),
      catalogApi.listProducts({ badge: "Best Seller", sort: "popular", limit: 4 }),
    ]),
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
      {/* ------------------------------------------------ Hero */}
      <BannerReveal className="relative isolate min-h-[400px] overflow-hidden rounded-2xl bg-scrim text-white">
        <BannerMedia className="absolute inset-y-0 right-0 -z-10 w-full md:w-[64%]">
          <Image
            src="/images/hero/home-tent.jpg"
            alt="Hiker standing beside an orange tent above a mountain valley at sunset"
            fill
            priority
            sizes="(min-width: 1280px) 45vw, 100vw"
            className="object-cover object-[70%_40%]"
          />
        </BannerMedia>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-scrim from-35% via-scrim/70 via-50% to-transparent to-75%" />
        <BannerContent className="flex h-full flex-col justify-center p-7 md:p-10">
          <h1 className="hero-title max-w-xl text-[44px] md:text-[58px]">
            Gear you can trust,
            <br /> adventures you&apos;ll love.
          </h1>
          <p className="mt-4 max-w-sm text-[17px] leading-relaxed text-white/90">
            Premium outdoor gear for every journey. Built for explorers, by explorers.
          </p>
          <ButtonLink href="/shop" size="lg" className="mt-6 w-fit bg-brand-500 hover:bg-brand-600">
            Shop Now <ArrowRight size={18} />
          </ButtonLink>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {HERO_POINTS.map((p) => (
              <li key={p.title} className="flex items-center gap-2.5">
                <p.icon size={22} strokeWidth={1.6} className="text-accent" />
                <span className="leading-tight">
                  <span className="block text-sm font-medium">{p.title}</span>
                  <span className="block text-xs text-white/70">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </BannerContent>
      </BannerReveal>

      {/* ------------------------------------------------ Quick links */}
      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
        {QUICK_LINKS.map((q) => (
          <Link
            key={q.title}
            href={q.href}
            className="group flex items-center gap-4 rounded-xl border border-line bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-800 text-white">
              {q.mark ? <MountainMark className="h-6 w-9" /> : <q.icon size={24} strokeWidth={1.6} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg font-semibold uppercase tracking-wide">{q.title}</span>
              <span className="block text-sm leading-snug text-muted">{q.text}</span>
            </span>
            <ArrowRight size={18} className="shrink-0 text-ink transition group-hover:translate-x-1" />
          </Link>
        ))}
      </div>

      {/* ------------------------------------------------ Categories + recommended */}
      <div className="min-w-0 space-y-7">
        <CategoryScroller categories={categories} />

        <section aria-labelledby="recommended">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="recommended" className="section-title">
              Recommended for You
            </h2>
            <Link href="/shop" className="text-sm text-muted hover:text-ink">
              View all
            </Link>
          </div>
          <ProductGrid products={recommended.items} showWishlist={false} priceClassName="text-xl font-bold" />
        </section>
      </div>

      {/* ------------------------------------------------ Best sellers */}
      <aside aria-labelledby="best-seller" className="card flex flex-col p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="best-seller" className="section-title">
            Best Seller
          </h2>
          <Link href="/collections/best-sellers" className="text-sm text-muted hover:text-ink">
            View All
          </Link>
        </div>
        <div className="grid flex-1 auto-rows-fr gap-4">
          {bestSellers.items.map((p) => (
            <ProductRow key={p.id} product={p} />
          ))}
        </div>
      </aside>
    </div>
  );
}
