import type { ComponentProps } from "react";
import { cn } from "@/helpers/cn";
import type { Product } from "@/types/catalog";
import { ProductCard } from "./product-card";

type ProductGridProps = Pick<
  ComponentProps<typeof ProductCard>,
  "showCart" | "showWishlist" | "imageClass" | "priceClassName"
> & {
  products: Product[];
  className?: string;
};

export function ProductGrid({
  products,
  className = "lg:grid-cols-4",
  ...cardProps
}: ProductGridProps) {
  return (
    <div className={cn("grid grid-cols-2 gap-4", className)}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          {...cardProps}
          className="h-full"
        />
      ))}
    </div>
  );
}
