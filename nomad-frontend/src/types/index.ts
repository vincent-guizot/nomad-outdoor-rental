// Tipe data mengikuti response nomad-backend (lihat nomad-backend/README.md).

export type { Page, Pagination } from "@/lib/api-client";

export type UserRole = "ADMIN" | "STAFF" | "USER";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: UserRole;
  title: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  tagline: string;
  image: string;
  productCount: number;
}

export interface ProductSpecs {
  weight: string | null;
  capacity: string | null;
  season: string | null;
  waterproof: string | null;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  alt: string;
  order: number;
  isPrimary: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  subcategory: string;
  subtitle: string;
  price: number;
  rentPricePerDay: number | null;
  colors: string[];
  sizes: string[];
  rating: number;
  reviewCount: number;
  badge: string | null;
  featured: boolean;
  isRentable: boolean;
  inStock: boolean;
  stock: number;
  rentalStock: number;
  description: string;
  specs: ProductSpecs;
  features: string[];
  included: string[];
  /** Slug aktivitas, mis. "hiking", "kayaking" (lihat /activities). */
  activities: string[];
  /** Slug fitur outdoor, mis. "waterproof", "lightweight" (lihat /features). */
  featureTags: string[];
  image: string | null;
  fallbackIcon: string | null;
  overview?: string[];
  featureHighlights?: { title: string; text: string }[];
  createdAt: string;
}

export interface ProductDetail extends Product {
  images: ProductImage[];
  category: string;
  categoryInfo?: Category | null;
  ratingBreakdown: { stars: number; count: number }[];
  activityInfo: Activity[];
  featureInfo: OutdoorFeature[];
}

export interface Activity {
  id: string;
  slug: string;
  name: string;
  icon: string;
  description: string;
  productCount?: number;
}

export interface OutdoorFeature {
  id: string;
  slug: string;
  name: string;
  icon: string;
  productCount?: number;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
}

export interface Question {
  id: string;
  productId: string;
  userName: string;
  question: string;
  answer: string | null;
  createdAt: string;
}

export interface Availability {
  productId: string;
  available: boolean;
  remaining: number;
  /** Sama dengan `nights` (nama lama, dipertahankan untuk kompatibilitas). */
  days: number;
  nights: number;
  estimate: RentalSummary;
}

export interface Brand {
  name: string;
  productCount: number;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description: string;
  badge: string | null;
  image: string;
  productCount: number;
  products?: Product[];
}

// ---------------------------------------------------------------- journal
export interface Author {
  id: string;
  slug: string;
  name: string;
  avatar: string;
  bio: string;
  storyCount?: number;
}

export interface JournalCategory {
  id: string;
  slug: string;
  name: string;
  label: string;
  articleCount?: number;
}

export interface Topic {
  slug: string;
  name: string;
  icon: string;
  articleCount: number;
}

export type PostBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string }
  | { type: "image"; src: string; alt: string }
  | { type: "gallery"; images: string[] };

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  topic: string;
  authorId: string;
  publishedAt: string;
  readTime: number;
  cover: string;
  featured: boolean;
  editorsPick: boolean;
  trendingRank: number | null;
  location: string | null;
  productIds: string[];
  author: Author | null;
  categoryInfo: JournalCategory | null;
}

export interface Post extends PostSummary {
  content: PostBlock[];
  related: PostSummary[];
  gear: Product[];
}

// ---------------------------------------------------------------- cart & checkout
export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  qty: number;
  color: string | null;
  size: string | null;
  product: Product;
}

export interface OrderSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  discountCode: string | null;
  discountDescription: string | null;
  shippingMethod: ShippingMethodId;
  shipping: number;
  tax: number;
  taxRate: number;
  total: number;
  currency: string;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  eligibleForFreeShipping: boolean;
}

export interface Cart {
  items: CartItem[];
  summary: OrderSummary;
}

export interface RentalCartItem {
  id: string;
  userId: string;
  productId: string;
  qty: number;
  product: Product;
}

export interface RentalSummary {
  itemCount: number;
  /** Sama dengan `nights` (nama lama). Sewa dihitung per malam. */
  days: number;
  nights: number;
  /** Total tarif per malam semua item. */
  pricePerDay: number;
  subtotal: number;
  discountPercent: number;
  discount: number;
  delivery: number;
  tax: number;
  taxRate: number;
  total: number;
  currency: string;
  deposit: number;
  depositWaived: boolean;
  discountTiers: { minDays: number; percent: number }[];
}

export interface RentalPolicy {
  unit: "night";
  minNights: number;
  maxNights: number;
  durationDiscounts: { minDays: number; percent: number }[];
  deposit: { standard: number; premium: number; premiumFromRetail: number; waivedForMembers: boolean };
  lateFee: { flat: number; plusNightlyRate: boolean };
  cleaningFeeMax: number;
  cancellation: { freeUntilHour: number; daysBefore: number; feeNights: number };
  pickupWindow: string;
  earlyReturnRefund: boolean;
}

export interface RentalCart {
  items: RentalCartItem[];
  pickupDate: string | null;
  returnDate: string | null;
  summary: RentalSummary;
}

export type ShippingMethodId = "standard" | "express" | "pickup";
export type PaymentMethodId = "card" | "paypal" | "ewallet" | "bank_transfer" | "paylater";

export interface Address {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface CheckoutOptions {
  paymentMethods: { id: PaymentMethodId; label: string }[];
  shippingMethods: { id: ShippingMethodId; label: string; eta: string; price: number }[];
  freeShippingThreshold: number;
  rentalDurationDiscounts: { minDays: number; percent: number }[];
  rentalPolicy: RentalPolicy;
}

// ---------------------------------------------------------------- orders / transactions
export type TransactionType = "order" | "rental" | "return";

export interface OrderLine {
  productId: string;
  name: string;
  subtitle: string;
  image: string | null;
  qty: number;
  price: number;
  color?: string | null;
  size?: string | null;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  number: string;
  status: string;
  paymentStatus: string;
  items: OrderLine[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  paymentMethod: string;
  payment?: { method: string; brand?: string; last4?: string; virtualAccount?: string; status: string };
  shippingAddress: Address | null;
  rental?: {
    pickupDate: string;
    returnDate: string;
    /** Jumlah malam. */
    days: number;
    deliveryMethod?: string | null;
    pickupWindow?: string | null;
    deposit?: number | null;
    depositWaived?: boolean | null;
  } | null;
  refundAmount?: number | null;
  cancellationFee?: number | null;
  createdAt: string;
  deliveredAt?: string | null;
  completedAt?: string | null;
  refundedAt?: string | null;
  cancelledAt?: string | null;
  reason?: string | null;
  display: { label: string; tone: "success" | "warning" | "info" | "neutral"; note: string; noteDate: string | null };
}

export interface TransactionDetail extends Transaction {
  timeline: { label: string; date: string | null; done: boolean }[];
  related: Transaction | null;
  /** Hanya untuk sewa yang masih upcoming: gratis sebelum batas waktu, setelahnya malam pertama tidak dikembalikan. */
  cancellation: { free: boolean; deadline: string; fee: number; refund: number } | null;
  actions: { cancel: boolean; return: boolean };
}

export interface TransactionSummary {
  period: string;
  totalOrders: number;
  totalSpent: number;
  activeRentals: number;
  totalRentals: number;
  returns: number;
  cancelled: number;
}

export interface ActivityEvent {
  orderId: string;
  title: string;
  date: string;
  item: string;
  image: string | null;
}

// ---------------------------------------------------------------- account
export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
  product: Product;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationList {
  items: Notification[];
  unread: number;
}

export interface SearchResults {
  query: string;
  products: Product[];
  posts: PostSummary[];
  categories: Category[];
}
