import Link from "next/link";
import { Badge, Rating } from "@/components/ui/misc";
import { formatMoney } from "@/helpers/format";
import { cn } from "@/helpers/cn";
import type { Product } from "@/types/catalog";
import { ProductImage } from "./product-image";
import {
  QuickAddButton,
  QuickRentButton,
  WishlistButton,
} from "./product-actions";
import { CardReveal } from "@/components/ui/card-reveal";

/** Kartu produk untuk Home / Shop / Collections / "You may also like". */
export function ProductCard({
  product,
  showWishlist = true,
  showCart = true,
  imageClass = "aspect-[4/3]",
  priceClassName,
  className,
  index = 0,
}: {
  product: Product;
  showWishlist?: boolean;
  showCart?: boolean;
  imageClass?: string;
  priceClassName?: string;
  className?: string;
  index?: number;
}) {
  return (
    <CardReveal index={index} className="h-full">
      <div
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card shadow-card transition-shadow duration-200 hover:shadow-lift",
          className,
        )}
      >
        <div className={cn("relative overflow-hidden bg-surface", imageClass)}>
          <ProductImage
            src={product.image}
            alt={product.name}
            category={product.category}
            fallbackIcon={product.fallbackIcon}
            className="object-contain transition duration-500 group-hover:scale-[1.04]"
          />
          {showWishlist && (
            <WishlistButton
              product={product}
              className="absolute right-2.5 top-2.5 z-10"
            />
          )}
          {!product.inStock && (
            <Badge tone="dark" className="absolute left-2.5 top-2.5">
              Sold out
            </Badge>
          )}
          {product.inStock && product.badge && (
            <Badge
              tone="sand"
              className="absolute left-2.5 top-2.5 normal-case tracking-normal"
            >
              {product.badge}
            </Badge>
          )}
        </div>
        <div className="flex flex-1 flex-col p-3">
          {product.brand && (
            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted">
              {product.brand}
            </p>
          )}
          <h3 className="mt-1 line-clamp-2 text-[14.5px] font-medium leading-snug text-ink">
            <Link
              href={`/products/${product.slug}`}
              className="after:absolute after:inset-0"
            >
              {product.name}
            </Link>
          </h3>
          {product.subtitle && (
            <p className="mt-1 line-clamp-1 text-xs text-muted">
              {product.subtitle}
            </p>
          )}
          <div className="mt-auto pt-3">
            <p
              className={cn(
                "text-[15px] font-semibold tabular-nums text-brand-600 dark:text-brand-300",
                priceClassName,
              )}
            >
              {formatMoney(product.price)}
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <Rating
                value={product.rating}
                count={product.reviewCount}
                className="whitespace-nowrap"
              />
              {showCart && (
                <QuickAddButton
                  product={product}
                  className="relative z-10 shrink-0"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </CardReveal>
  );
}

/** Kartu sewa untuk halaman Rent: harga per hari + tombol "+". */
export function RentalCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  return (
    <CardReveal index={index} className="h-full">
      <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card shadow-card transition-shadow duration-200 hover:shadow-lift">
        <div className="relative aspect-[1/0.9] overflow-hidden bg-surface">
          <ProductImage
            src={product.image}
            alt={product.name}
            category={product.category}
            fallbackIcon={product.fallbackIcon}
            className="transition duration-500 group-hover:scale-[1.04]"
          />
          <WishlistButton
            product={product}
            className="absolute right-2.5 top-2.5 z-10"
          />
        </div>
        <div className="flex flex-1 items-end justify-between gap-2 p-3">
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-medium text-ink">
              <Link
                href={`/products/${product.slug}?mode=rent`}
                className="after:absolute after:inset-0"
              >
                {product.name}
              </Link>
            </h3>
            <p className="truncate text-xs text-muted">{product.subtitle}</p>
            <p className="mt-1.5 text-[15px] font-semibold tabular-nums text-brand-600 dark:text-brand-300">
              {formatMoney(product.rentPricePerDay ?? 0)}
              <span className="text-xs font-normal text-muted"> / night</span>
            </p>
            <Rating value={product.rating} count={product.reviewCount} />
            {product.badge && (
              <div>
                <Badge tone="sand" className="mt-1 normal-case tracking-normal">
                  {product.badge}
                </Badge>
              </div>
            )}
          </div>
          <QuickRentButton product={product} className="relative z-10" />
        </div>
      </div>
    </CardReveal>
  );
}

/** Baris ringkas (Best Seller, Gear Featured, dsb). */
export function ProductRow({
  product,
  meta,
}: {
  product: Product;
  meta?: React.ReactNode;
}) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex items-center gap-3.5"
    >
      <div className="relative h-[68px] w-[78px] shrink-0 overflow-hidden rounded-lg bg-surface">
        <ProductImage
          src={product.image}
          alt={product.name}
          category={product.category}
          fallbackIcon={product.fallbackIcon}
          sizes="80px"
        />
      </div>
      <div className="min-w-0">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-ink group-hover:text-brand-600 dark:group-hover:text-brand-300">
          {product.name}
        </p>
        {meta ?? (
          <>
            <p className="text-sm font-semibold tabular-nums text-brand-600 dark:text-brand-300">
              {formatMoney(product.price)}
            </p>
            <Rating value={product.rating} count={product.reviewCount} />
          </>
        )}
      </div>
    </Link>
  );
}
