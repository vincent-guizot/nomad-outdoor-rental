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
  overview?: string[] | null;
  featureHighlights?: { title: string; text: string }[];
  createdAt: string;
  updatedAt?: string;
}

export interface ProductDetail extends Product {
  images: ProductImage[];
  category: string;
  categoryInfo?: Omit<Category, "productCount"> | null;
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

export interface ProductQuery {
  q?: string;
  category?: string[];
  brand?: string[];
  activity?: string[];
  feature?: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  rentable?: boolean;
  featured?: boolean;
  badge?: string;
  sort?: string;
  page?: number;
  limit?: number;
  ids?: string[];
}
