const { z, listQuery, id } = require("../common/validation/validate");

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const createProductBody = z.object({
  name: z.string().trim().min(2, { error: "Enter a product name" }).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(slugPattern, { error: "Slug must be lowercase kebab-case" })
    .optional(),
  brand: z.string().trim().min(1, { error: "Enter a brand" }).max(80),
  category: z.string().trim().min(1, { error: "Select a category" }).max(80),
  subcategory: z.string().trim().max(80).nullable().optional(),
  subtitle: z.string().trim().max(160).nullable().optional(),
  description: z.string().trim().max(4000).default(""),
  price: z.coerce
    .number()
    .min(0, { error: "Price must be non-negative" })
    .max(100000),
  isRentable: z.boolean().default(false),
  rentPricePerDay: z.coerce
    .number()
    .positive({ error: "Rental price must be positive" })
    .max(10000)
    .nullable()
    .optional(),
  stock: z.coerce.number().int().min(0).max(100000).default(0),
  rentalStock: z.coerce.number().int().min(0).max(100000).default(0),
  colors: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  sizes: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  badge: z.string().trim().max(40).nullable().optional(),
  featured: z.boolean().default(false),
  image: z.string().trim().max(300).nullable().optional(),
  fallbackIcon: z.string().trim().max(80).nullable().optional(),
  specs: z.record(z.string(), z.string().max(200).nullable()).default({}),
  features: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  included: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  activities: z.array(z.string().trim().min(1).max(80)).max(15).default([]),
  featureTags: z.array(z.string().trim().min(1).max(80)).max(15).default([]),
});

const updateProductBody = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(slugPattern, { error: "Slug must be lowercase kebab-case" })
    .optional(),
  brand: z.string().trim().min(1).max(80).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  subcategory: z.string().trim().max(80).nullable().optional(),
  subtitle: z.string().trim().max(160).nullable().optional(),
  description: z.string().trim().max(4000).optional(),
  price: z.coerce.number().min(0).max(100000).optional(),
  isRentable: z.boolean().optional(),
  rentPricePerDay: z.coerce
    .number()
    .positive()
    .max(10000)
    .nullable()
    .optional(),
  stock: z.coerce.number().int().min(0).max(100000).optional(),
  rentalStock: z.coerce.number().int().min(0).max(100000).optional(),
  colors: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  sizes: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  badge: z.string().trim().max(40).nullable().optional(),
  featured: z.boolean().optional(),
  image: z.string().trim().max(300).nullable().optional(),
  fallbackIcon: z.string().trim().max(80).nullable().optional(),
  specs: z.record(z.string(), z.string().max(200).nullable()).optional(),
  features: z.array(z.string().trim().min(1).max(200)).max(30).optional(),
  included: z.array(z.string().trim().min(1).max(200)).max(30).optional(),
  activities: z.array(z.string().trim().min(1).max(80)).max(15).optional(),
  featureTags: z.array(z.string().trim().min(1).max(80)).max(15).optional(),
});

const createCategoryBody = z.object({
  name: z.string().trim().min(2, { error: "Enter a category name" }).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(slugPattern, { error: "Slug must be lowercase kebab-case" })
    .optional(),
  icon: z.string().trim().min(1).max(80).default("camping"),
  tagline: z.string().trim().max(160).nullable().optional(),
  image: z.string().trim().max(300).nullable().optional(),
});

const updateCategoryBody = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  icon: z.string().trim().min(1).max(80).optional(),
  tagline: z.string().trim().max(160).nullable().optional(),
  image: z.string().trim().max(300).nullable().optional(),
});

const slugParams = z.object({
  slug: z.string().trim().min(1).max(120),
});

const adminTransactionsQuery = listQuery(["-createdAt", "createdAt"]).extend({
  type: z
    .enum(["all", "order", "rental", "return", "cancelled"])
    .default("all"),
  status: z
    .enum([
      "processing",
      "shipped",
      "delivered",
      "returned",
      "upcoming",
      "active",
      "completed",
      "requested",
      "refunded",
      "cancelled",
    ])
    .optional(),
});

const updateTransactionBody = z.object({
  status: z
    .enum([
      "processing",
      "shipped",
      "delivered",
      "returned",
      "upcoming",
      "active",
      "completed",
      "requested",
      "refunded",
      "cancelled",
    ])
    .optional(),
  paymentStatus: z.enum(["paid", "pending", "refunded", "void"]).optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

const adminUsersQuery = listQuery([
  "-createdAt",
  "createdAt",
  "name",
  "-name",
]).extend({
  role: z.enum(["ADMIN", "MEMBER"]).optional(),
});

const createUserBody = z.object({
  name: z.string().trim().min(2, { error: "Enter full name" }).max(80),
  email: z
    .email({ error: "Enter a valid email address" })
    .trim()
    .toLowerCase(),
  password: z
    .string()
    .min(3, { error: "Use at least 3 characters" })
    .max(128),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
  title: z.string().trim().min(1).max(80).default("Explorer"),
  avatar: z.string().trim().max(300).nullable().optional(),
});

const updateUserBody = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    email: z
      .email({ error: "Enter a valid email address" })
      .trim()
      .toLowerCase()
      .optional(),
    password: z
      .string()
      .min(3, { error: "Use at least 3 characters" })
      .max(128)
      .optional(),
    role: z.enum(["ADMIN", "MEMBER"]).optional(),
    title: z.string().trim().min(1).max(80).optional(),
    avatar: z.string().trim().max(300).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

const couponCodePattern = /^[A-Z0-9_-]{3,32}$/;

const couponParams = z.object({
  code: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(
      z.string().regex(couponCodePattern, {
        error: "Coupon code must be 3-32 uppercase letters, numbers, - or _",
      }),
    ),
});

const createCouponBody = z
  .object({
    code: z
      .string()
      .trim()
      .transform((v) => v.toUpperCase())
      .pipe(
        z.string().regex(couponCodePattern, {
          error: "Coupon code must be 3-32 uppercase letters, numbers, - or _",
        }),
      ),
    type: z.enum(["percent", "fixed"]),
    value: z.coerce
      .number()
      .positive({ error: "Value must be greater than 0" })
      .max(10000),
    description: z.string().trim().max(200).nullable().optional(),
  })
  .refine((data) => data.type !== "percent" || data.value <= 100, {
    path: ["value"],
    message: "Percentage discount cannot exceed 100%",
  });

const updateCouponBody = z
  .object({
    type: z.enum(["percent", "fixed"]).optional(),
    value: z.coerce
      .number()
      .positive({ error: "Value must be greater than 0" })
      .max(10000)
      .optional(),
    description: z.string().trim().max(200).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

const adminReviewsQuery = listQuery([
  "-createdAt",
  "createdAt",
  "-rating",
  "rating",
]).extend({
  productId: id("products").optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

const createReviewBody = z.object({
  productId: id("products"),
  userName: z.string().trim().min(2, { error: "Enter reviewer name" }).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).nullable().optional(),
  body: z.string().trim().min(5, { error: "Review body must be at least 5 characters" }).max(2000),
});

const updateReviewBody = z
  .object({
    userName: z.string().trim().min(2).max(80).optional(),
    rating: z.coerce.number().int().min(1).max(5).optional(),
    title: z.string().trim().max(120).nullable().optional(),
    body: z.string().trim().min(5).max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

module.exports = {
  createProductBody,
  updateProductBody,
  createCategoryBody,
  updateCategoryBody,
  slugParams,
  adminTransactionsQuery,
  updateTransactionBody,
  adminUsersQuery,
  createUserBody,
  updateUserBody,
  couponParams,
  createCouponBody,
  updateCouponBody,
  adminReviewsQuery,
  createReviewBody,
  updateReviewBody,
};
