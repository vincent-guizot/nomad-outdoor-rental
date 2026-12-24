"use client";

import { Heart, Plus, ShoppingCart } from "lucide-react";
import { useToggleWishlist, useWishlistIds } from "@/features/account/hooks";
import { useRequireLogin } from "@/features/auth/hooks";
import { useAddToCart, useAddToRental } from "@/features/cart/hooks";
import { cn } from "@/helpers/cn";
import type { Product } from "@/types/catalog";

export function WishlistButton({
  product,
  className,
  size = 16,
}: {
  product: Pick<Product, "id" | "name">;
  className?: string;
  size?: number;
}) {
  const ids = useWishlistIds();
  const toggle = useToggleWishlist();
  const requireLogin = useRequireLogin();
  const saved = ids.has(product.id);
  return (
    <button
      type="button"
      aria-label={
        saved
          ? `Remove ${product.name} from wishlist`
          : `Save ${product.name} to wishlist`
      }
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (requireLogin("Log in to save items to your wishlist"))
          toggle.mutate({ productId: product.id, name: product.name });
      }}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-full bg-white/90 text-brand-900 shadow-sm transition hover:scale-105 hover:bg-white",
        className,
      )}
    >
      <Heart
        size={size}
        className={cn(
          "transition",
          saved && "fill-destructive text-destructive",
        )}
      />
    </button>
  );
}

/** Tombol keranjang kecil di kartu produk. Varian & ukuran default = pilihan pertama. */
export function QuickAddButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const add = useAddToCart();
  const requireLogin = useRequireLogin();
  return (
    <button
      type="button"
      aria-label={`Add ${product.name} to cart`}
      disabled={!product.inStock || add.isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (requireLogin("Log in to add items to your cart"))
          add.mutate({ productId: product.id, qty: 1, name: product.name });
      }}
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-800 text-white transition hover:bg-brand-600 active:scale-95 disabled:opacity-50",
        add.isPending && "animate-pulse",
        className,
      )}
    >
      <ShoppingCart size={16} />
    </button>
  );
}

export function QuickRentButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const add = useAddToRental();
  const requireLogin = useRequireLogin();
  return (
    <button
      type="button"
      aria-label={`Add ${product.name} to your rental`}
      disabled={add.isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (requireLogin("Log in to start a rental"))
          add.mutate({ productId: product.id, name: product.name });
      }}
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-md bg-brand-600 text-white transition hover:bg-brand-800 active:scale-95 disabled:opacity-50",
        className,
      )}
    >
      <Plus size={16} />
    </button>
  );
}
