const {
  bool,
  csv,
  listQuery,
  optionalNumber,
  id,
  z,
} = require("../common/validation/validate");

const PRODUCT_SORTS = [
  "createdAt",
  "-createdAt",
  "featured",
  "popular",
  "rentPopular",
  "rating",
  "newest",
  "price-asc",
  "price-desc",
  "rent-asc",
  "rent-desc",
  "name",
];

const productListQuery = listQuery(PRODUCT_SORTS).extend({
  category: csv,
  brand: csv,
  activity: csv,
  feature: csv,
  ids: csv.pipe(z.array(id("products"))),
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
  rating: z.coerce.number().min(0).max(5).optional(),
  featured: bool,
  rentable: bool,
  inStock: bool,
  badge: z.string().max(40).optional(),
});

const slugParams = z.object({ slug: z.string().min(1).max(120) });
const productParams = z.object({ idOrSlug: z.string().min(1).max(120) });
const relatedQuery = z.object({
  limit: z.coerce.number().int().min(1).max(12).default(4),
});
const rentableQuery = z.object({ rentable: bool });
const reviewsQuery = listQuery(["createdAt", "-createdAt"]);
const searchQuery = z.object({ q: z.string().trim().max(100).default("") });

module.exports = {
  productListQuery,
  slugParams,
  productParams,
  relatedQuery,
  rentableQuery,
  reviewsQuery,
  searchQuery,
};
