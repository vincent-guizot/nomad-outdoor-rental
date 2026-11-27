import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { MountainMark } from "@/components/brand/logo";
import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductInfo, PurchaseOptions, PurchaseProvider } from "@/components/product/product-purchase";
import { ProductTabs } from "@/components/product/product-tabs";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumb } from "@/components/ui/misc";
import { catalogApi } from "@/features/catalog/api";
import { orNotFound } from "@/lib/server-data";
import Image from "next/image";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await orNotFound(catalogApi.getProduct(slug));
  return {
    title: product.name,
    description: product.description,
    openGraph: { images: product.image ? [product.image] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await orNotFound(catalogApi.getProduct(slug));
  const [related, reviews, questions] = await orNotFound(
    Promise.all([catalogApi.relatedProducts(product.id, 4), catalogApi.listReviews(product.id, 6), catalogApi.listQuestions(product.id)]),
  );
  const category = product.categoryInfo;

  return (
    <PurchaseProvider product={product}>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: category?.name ?? "Shop", href: `/shop?category=${product.category}` },
          { label: product.subcategory, href: `/shop?category=${product.category}&q=${encodeURIComponent(product.subcategory)}` },
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_270px]">
        <div className="min-w-0">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <ProductGallery images={product.images} name={product.name} category={product.category} fallbackIcon={product.fallbackIcon} />
            <ProductInfo product={product} />
          </div>

          <ProductTabs product={product} reviews={reviews.items} questions={questions} />

          <section className="mt-10" aria-labelledby="also-like">
            <h2 id="also-like" className="mb-4 text-xl font-semibold">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} showCart={false} imageClass="aspect-[16/8]" />
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <PurchaseOptions product={product} />

          <div className="rounded-xl bg-surface p-5">
            <p className="flex items-center gap-2.5 font-semibold">
              <MountainMark className="h-6 w-9 text-brand-800 [--mark-inner:rgb(var(--surface))] dark:text-brand-200" />
              Nomad Club Benefits
            </p>
            <ul className="mt-3 space-y-2 text-[13px] text-muted">
              {["10% off on this product", "Early access to sales", "Free shipping always"].map((b) => (
                <li key={b} className="flex items-center gap-2">
                  <Check size={14} className="text-ink" /> {b}
                </li>
              ))}
            </ul>
            <Link href="/register" className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-700 hover:underline dark:text-brand-300">
              Learn more about Nomad Club <ArrowRight size={14} />
            </Link>
          </div>

          <div className="rounded-xl bg-surface p-5">
            <div className="flex gap-3">
              <ShieldCheck size={26} strokeWidth={1.4} className="shrink-0" />
              <div>
                <p className="font-semibold">Our Guarantee</p>
                <p className="mt-1 text-[13px] text-muted">We stand behind every product we sell. Love it or return it.</p>
                <Link href="/help#returns" className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-700 hover:underline dark:text-brand-300">
                  Learn More <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-surface p-5">
            <p className="font-heading text-xl font-semibold">Need Help Choosing?</p>
            <p className="mt-1.5 text-[13px] text-muted">Our gear experts are here to help you find the perfect gear for your adventure.</p>
            <ButtonLink href="/help#contact" variant="dark" size="sm" className="mt-4">
              Chat with an Expert
            </ButtonLink>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex -space-x-2">
                {["alex-morgan", "liam-anderson", "ethan-brooks"].map((a) => (
                  <Image key={a} src={`/images/avatars/${a}.jpg`} alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-full border-2 border-surface object-cover" />
                ))}
              </div>
              <span className="text-[11px] text-muted">99+ adventurers helped this week</span>
            </div>
          </div>
        </aside>
      </div>
    </PurchaseProvider>
  );
}
