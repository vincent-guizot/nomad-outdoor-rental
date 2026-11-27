import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/require-auth";
import { CartView } from "@/components/cart/cart-view";
import { Breadcrumb } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Your Cart" };

export default function CartPage() {
  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Cart & Checkout" }]} />
      <h1 className="text-[34px] font-bold tracking-tight">Your Cart</h1>
      <p className="mb-6 mt-1 text-[15px] text-muted">Review your items and proceed to secure checkout.</p>
      <RequireAuth>
        <CartView />
      </RequireAuth>
    </div>
  );
}
