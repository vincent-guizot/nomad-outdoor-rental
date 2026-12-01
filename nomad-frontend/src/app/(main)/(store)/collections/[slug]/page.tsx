import { ProductGrid } from "@/components/product/product-grid";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/misc";
import { catalogApi } from "@/services/catalog";
import { orNotFound } from "@/lib/server-data";
import { BannerReveal, BannerContent, BannerMedia } from "@/components/ui/banner-reveal";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await orNotFound(catalogApi.getCollection(slug));
  return { title: c.name, description: c.description };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const [collection, all] = await orNotFound(Promise.all([catalogApi.getCollection(slug), catalogApi.listCollections()]));
  const others = all.filter((c) => c.slug !== slug).slice(0, 4);

  return (
    <div>
      <Breadcrumb items={[{ label: "Collections", href: "/collections" }, { label: collection.name }]} />
      <BannerReveal key={slug} className="relative isolate flex min-h-[220px] flex-col justify-end overflow-hidden rounded-2xl bg-brand-900 p-8 text-white">
        <BannerMedia className="absolute inset-0 -z-10">
          <Image src={collection.image} alt="" fill priority sizes="80vw" className="object-cover" />
        </BannerMedia>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 to-black/10" />
        <BannerContent>
          <h1 className="hero-title text-5xl">{collection.name}</h1>
          <p className="mt-2 text-white/85">{collection.description}</p>
          <p className="mt-1 text-sm text-white/70">{collection.productCount} items</p>
        </BannerContent>
      </BannerReveal>

      <ProductGrid products={collection.products ?? []} className="mt-6 md:grid-cols-3 xl:grid-cols-4" />

      <section className="mt-10">
        <h2 className="section-title mb-4">More collections</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {others.map((c) => (
            <Link key={c.id} href={`/collections/${c.slug}`} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-xl p-4 text-white">
              <Image src={c.image} alt="" fill sizes="25vw" className="-z-10 object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="font-display text-lg font-semibold">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
