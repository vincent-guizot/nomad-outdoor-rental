import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NomadIcon } from "@/components/ui/icon";
import { CategoryQuizBanner } from "@/components/shop/category-quiz-banner";
import { ButtonLink } from "@/components/ui/button";
import { catalogApi } from "@/services/catalog";
import { orNotFound } from "@/lib/server-data";
import { cn } from "@/helpers/cn";
import { CardReveal } from "@/components/ui/card-reveal";

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore our gear categories and find what you need for your next adventure.",
};

const PROMISES = [
  { icon: "verified", title: "Expert Reviewed", text: "Gear tested by adventurers." },
  { icon: "warranty", title: "Quality Guaranteed", text: "Built to last, guaranteed." },
  { icon: "eco_friendly", title: "Sustainable Choice", text: "Better for you and the planet." },
  { icon: "delivery", title: "Fast Shipping", text: "Free on orders over $50." },
];

export default async function CategoriesPage() {
  const [categories, activities] = await orNotFound(Promise.all([catalogApi.listCategories(), catalogApi.listOutdoorActivities()]));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        <h1 className="text-[34px] font-bold tracking-tight">Categories</h1>
        <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-muted">
          Explore our gear categories and find what you need for your next adventure.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-6">
          {categories.map((c, i) => (
            <CardReveal key={c.id} index={i} className={i < 6 ? "md:col-span-2" : "md:col-span-3"}>
              <Link
                href={`/shop?category=${c.slug}`}
                className="group block h-full overflow-hidden rounded-xl border border-line bg-card shadow-card transition-shadow duration-200 hover:shadow-lift"
              >
                <div className={cn("relative bg-surface", i < 6 ? "aspect-[4/3.4]" : "aspect-[16/7]")}>
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 30vw, 50vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute -bottom-6 left-3 grid h-12 w-12 place-items-center rounded-full border-4 border-card bg-white shadow">
                    <Image src={`/icons/${c.icon}.png`} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                  </span>
                </div>
                <div className="px-3.5 pb-3.5 pt-8">
                  <h2 className="text-[17px] font-semibold">{c.name}</h2>
                  <p className="text-[13px] text-muted">{c.tagline}</p>
                  <div className="mt-3 flex items-center justify-between text-[13px]">
                    <span className="text-muted">{c.productCount} products</span>
                    <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </CardReveal>
          ))}
        </div>

        <section aria-labelledby="by-activity" className="mt-8">
          <h2 id="by-activity" className="text-xl font-semibold">Explore by Activity</h2>
          <p className="mt-1 text-sm text-muted">Find the right gear for the adventure you have in mind.</p>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {activities.map((a, index) => (
              <CardReveal key={a.slug} index={index}>
                <Link
                  href={`/shop?activity=${a.slug}`}
                  className="group flex h-full flex-col items-center gap-2 rounded-xl border border-line bg-card px-2 pb-3 pt-4 text-center shadow-card transition hover:border-brand-400 hover:shadow-lift"
                >
                  <NomadIcon name={a.icon} size={44} className="transition duration-300 group-hover:scale-110" />
                  <span className="text-[13px] font-medium leading-tight">{a.name}</span>
                  <span className="text-[11px] text-muted">{a.productCount} products</span>
                </Link>
              </CardReveal>
            ))}
          </div>
        </section>

        <CategoryQuizBanner />
      </div>

      <aside className="space-y-6">
        <div className="rounded-xl bg-surface p-5">
          <p className="font-heading text-lg font-semibold">Need help choosing?</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Our gear guides help you pick the perfect gear for your adventure.
          </p>
          <ButtonLink href="/journal?category=guides" size="sm" variant="primary" className="mt-4">
            Browse Guides <ArrowRight size={15} />
          </ButtonLink>
        </div>
        <ul className="space-y-5 px-1">
          {PROMISES.map((p) => (
            <li key={p.title} className="flex gap-3">
              <NomadIcon name={p.icon} size={30} />
              <span>
                <span className="block text-sm font-semibold">{p.title}</span>
                <span className="block text-[13px] text-muted">{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
