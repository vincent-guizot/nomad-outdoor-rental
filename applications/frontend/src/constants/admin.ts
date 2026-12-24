import {
  Ban,
  Box,
  CheckCircle2,
  Layers,
  LayoutDashboard,
  MessageSquareQuote,
  ReceiptText,
  RotateCcw,
  Ticket,
  Truck,
  Users,
} from "lucide-react";
import type { AdminTransaction } from "@/types/admin";
import type { Product } from "@/types/catalog";

// ------------------------------------------------------------------ navigation & preview
export interface AdminNavItem {
  label: string;
  desc: string;
  href: string;
  icon: typeof Box;
  exact?: boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Overview", desc: "KPIs & alerts", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Gear & Inventory", desc: "Products & stock", href: "/admin/gear", icon: Box },
  { label: "Transactions", desc: "Orders, rentals & returns", href: "/admin/transactions", icon: ReceiptText },
  { label: "Categories", desc: "Catalog groups", href: "/admin/categories", icon: Layers },
  { label: "Coupons", desc: "Discount vouchers", href: "/admin/coupons", icon: Ticket },
  { label: "Reviews", desc: "Customer feedback", href: "/admin/reviews", icon: MessageSquareQuote },
  { label: "Accounts", desc: "Admins & members", href: "/admin/accounts", icon: Users },
];

export const ADMIN_PREVIEW_STORAGE_KEY = "nomad_admin_preview";

/** Rute katalog yang boleh dibuka Admin saat mode Preview Storefront (read-only). */
const PREVIEW_EXACT_PATHS = new Set(["/"]);
const PREVIEW_PREFIX_PATHS = [
  "/shop",
  "/categories",
  "/collections",
  "/products",
  "/rent",
  "/journal",
  "/about",
  "/help",
];

export function isPreviewAllowedPath(pathname: string): boolean {
  if (PREVIEW_EXACT_PATHS.has(pathname)) return true;
  return PREVIEW_PREFIX_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

// ------------------------------------------------------------------ status & quick actions
export const ADMIN_STATUS_OPTIONS: Record<AdminTransaction["type"], string[]> = {
  order: ["processing", "shipped", "delivered", "returned", "cancelled"],
  rental: ["upcoming", "active", "completed", "cancelled"],
  return: ["requested", "refunded", "cancelled"],
};

export const ADMIN_PAYMENT_STATUS_OPTIONS = ["paid", "pending", "refunded", "void"] as const;

export interface AdminQuickAction {
  status: string;
  label: string;
  variant: "dark" | "outline";
  icon: typeof Truck;
}

export const ADMIN_NEXT_STATUS_ACTIONS: Record<AdminTransaction["type"], Record<string, AdminQuickAction[]>> = {
  order: {
    processing: [
      { status: "shipped", label: "Ship Order", variant: "dark", icon: Truck },
      { status: "cancelled", label: "Cancel", variant: "outline", icon: Ban },
    ],
    shipped: [{ status: "delivered", label: "Mark Delivered", variant: "dark", icon: CheckCircle2 }],
    delivered: [{ status: "returned", label: "Mark Returned", variant: "outline", icon: RotateCcw }],
  },
  rental: {
    upcoming: [
      { status: "active", label: "Start Rental", variant: "dark", icon: CheckCircle2 },
      { status: "cancelled", label: "Cancel", variant: "outline", icon: Ban },
    ],
    active: [{ status: "completed", label: "Complete Rental", variant: "dark", icon: CheckCircle2 }],
  },
  return: {
    requested: [
      { status: "refunded", label: "Issue Refund", variant: "dark", icon: RotateCcw },
      { status: "cancelled", label: "Cancel", variant: "outline", icon: Ban },
    ],
  },
};

// ------------------------------------------------------------------ form state & helpers
export interface ProductFormState {
  name: string;
  brand: string;
  category: string;
  subtitle: string;
  price: string;
  stock: string;
  isRentable: boolean;
  rentPricePerDay: string;
  rentalStock: string;
  badge: string;
  featured: boolean;
  image: string;
  colors: string;
  sizes: string;
  description: string;
}

export interface CategoryFormState {
  name: string;
  slug: string;
  icon: string;
  tagline: string;
  image: string;
}

export interface CouponFormState {
  code: string;
  type: "percent" | "fixed";
  value: string;
  description: string;
}

export interface ReviewFormState {
  productId: string;
  userName: string;
  rating: string;
  title: string;
  body: string;
}

export const EMPTY_REVIEW_FORM: ReviewFormState = {
  productId: "",
  userName: "",
  rating: "5",
  title: "",
  body: "",
};

export interface AccountFormState {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "MEMBER";
  title: string;
  avatar: string;
}

export const EMPTY_ACCOUNT_FORM: AccountFormState = {
  name: "",
  email: "",
  password: "",
  role: "MEMBER",
  title: "Explorer",
  avatar: "",
};

export const EMPTY_CATEGORY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  icon: "camping",
  tagline: "",
  image: "",
};

export const EMPTY_COUPON_FORM: CouponFormState = {
  code: "",
  type: "percent",
  value: "10",
  description: "",
};

export function toProductForm(product: Product | null, defaultCategory: string): ProductFormState {
  if (!product) {
    return {
      name: "",
      brand: "",
      category: defaultCategory,
      subtitle: "",
      price: "",
      stock: "15",
      isRentable: false,
      rentPricePerDay: "",
      rentalStock: "0",
      badge: "",
      featured: false,
      image: "",
      colors: "",
      sizes: "",
      description: "",
    };
  }
  return {
    name: product.name,
    brand: product.brand,
    category: product.category,
    subtitle: product.subtitle ?? "",
    price: String(product.price),
    stock: String(product.stock),
    isRentable: product.isRentable,
    rentPricePerDay: product.rentPricePerDay !== null ? String(product.rentPricePerDay) : "",
    rentalStock: String(product.rentalStock),
    badge: product.badge ?? "",
    featured: product.featured,
    image: product.image ?? "",
    colors: (product.colors ?? []).join(", "),
    sizes: (product.sizes ?? []).join(", "),
    description: product.description ?? "",
  };
}
