import type { User, UserRole } from "./auth";
import type { Category, Product } from "./catalog";
import type { Transaction, TransactionDetail } from "./transactions";

export interface AdminOverview {
  totalProducts: number;
  lowStockProducts: number;
  rentableProducts: number;
  totalCategories: number;
  totalUsers: number;
  totalOrders: number;
  totalRentals: number;
  pendingReturns: number;
  totalRevenue: number;
}

export interface AdminCustomerBrief {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AdminTransaction extends Transaction {
  customer: AdminCustomerBrief;
}

export interface AdminTransactionDetail extends TransactionDetail {
  customer: AdminCustomerBrief;
}

export interface AdminUserItem extends User {
  orderCount: number;
  updatedAt?: string;
}

export interface AdminUserCreateInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  title?: string;
  avatar?: string | null;
}

export interface AdminUserUpdateInput {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  title?: string;
  avatar?: string | null;
}

export interface ProductUpsertInput {
  name: string;
  slug?: string;
  brand: string;
  category: string;
  subcategory?: string | null;
  subtitle?: string | null;
  description?: string;
  price: number;
  isRentable?: boolean;
  rentPricePerDay?: number | null;
  stock: number;
  rentalStock?: number;
  colors?: string[];
  sizes?: string[];
  badge?: string | null;
  featured?: boolean;
  image?: string | null;
  fallbackIcon?: string | null;
}

export interface CategoryUpsertInput {
  name: string;
  slug?: string;
  icon?: string;
  tagline?: string | null;
  image?: string | null;
}

export interface CouponUpsertInput {
  code: string;
  type: "percent" | "fixed";
  value: number;
  description?: string | null;
}

export interface CouponUpdateInput {
  type?: "percent" | "fixed";
  value?: number;
  description?: string | null;
}

export interface AdminReview {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  userId: string | null;
  userName: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewCreateInput {
  productId: string;
  userName: string;
  rating: number;
  title?: string | null;
  body: string;
}

export interface ReviewUpdateInput {
  userName?: string;
  rating?: number;
  title?: string | null;
  body?: string;
}

export type AdminProductResult = Product;
export type AdminCategoryResult = Category;
