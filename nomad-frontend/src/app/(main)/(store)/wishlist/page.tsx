"use client";

import { Heart } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import { useWishlist } from "@/features/account/hooks";

function WishlistGrid() {
  const query = useWishlist();
  return (
    <QueryState
      query={query}
      loading={<Skeleton className="h-80" />}
      isEmpty={(items) => !items.length}
      empty={{
        icon: <Heart size={26} />,
        title: "Your wishlist is empty",
        description: "Tap the heart on any product to save it for later.",
        action: <ButtonLink href="/shop" variant="dark">Browse gear</ButtonLink>,
      }}
    >
      {(items) => (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map((w) => (
            <ProductCard key={w.id} product={w.product} />
          ))}
        </div>
      )}
    </QueryState>
  );
}

export default function WishlistPage() {
  return (
    <div>
      <PageHeader title="Wishlist" description="Gear you've saved for your next adventure." />
      <RequireAuth>
        <WishlistGrid />
      </RequireAuth>
    </div>
  );
}
