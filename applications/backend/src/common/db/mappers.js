const { fromCents } = require("../../helpers");

/**
 * Baris database (Sequelize model instance, camelCase, atau snake_case) → objek API.
 * Satu tempat untuk bentuk respons supaya semua endpoint konsisten.
 */
const plain = (r) =>
  r && typeof r.get === "function" ? r.get({ plain: true }) : r;
const iso = (v) => (v instanceof Date ? v.toISOString() : (v ?? null));
const money = (cents) =>
  cents === null || cents === undefined ? null : fromCents(Number(cents));
const pick = (r, camel, snake) =>
  r[camel] !== undefined ? r[camel] : r[snake];

const toUser = (row) => {
  const r = plain(row);
  if (!r) return r;
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    avatar: r.avatar ?? null,
    role: r.role,
    title: r.title,
    createdAt: iso(pick(r, "createdAt", "created_at")),
    updatedAt: iso(pick(r, "updatedAt", "updated_at")),
  };
};

const toProduct = (row) => {
  const r = plain(row);
  if (!r) return r;
  const stock = Number(r.stock ?? 0);
  const activities = Array.isArray(r.activities)
    ? r.activities
    : Array.isArray(r.activityModels)
      ? [...r.activityModels]
          .sort(
            (a, b) =>
              (a.ProductActivity?.position ?? 0) -
              (b.ProductActivity?.position ?? 0),
          )
          .map((a) => a.slug)
      : [];
  const featureTags = Array.isArray(r.featureTags)
    ? r.featureTags
    : Array.isArray(r.feature_tags)
      ? r.feature_tags
      : Array.isArray(r.featureModels)
        ? [...r.featureModels]
            .sort(
              (a, b) =>
                (a.ProductFeature?.position ?? 0) -
                (b.ProductFeature?.position ?? 0),
            )
            .map((f) => f.slug)
        : [];

  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    brand: r.brand,
    category: r.category,
    subcategory: r.subcategory ?? null,
    subtitle: r.subtitle ?? null,
    description: r.description ?? "",
    price: money(pick(r, "priceCents", "price_cents")),
    rentPricePerDay: money(pick(r, "rentPriceCents", "rent_price_cents")),
    isRentable: Boolean(pick(r, "isRentable", "is_rentable")),
    inStock: stock > 0,
    stock,
    rentalStock: Number(pick(r, "rentalStock", "rental_stock") ?? 0),
    colors: r.colors ?? [],
    sizes: r.sizes ?? [],
    rating: Number(r.rating ?? 0),
    reviewCount: Number(pick(r, "reviewCount", "review_count") ?? 0),
    badge: r.badge ?? null,
    featured: Boolean(r.featured),
    featuredRank: pick(r, "featuredRank", "featured_rank") ?? null,
    rentRank: pick(r, "rentRank", "rent_rank") ?? null,
    image: r.image ?? null,
    fallbackIcon: pick(r, "fallbackIcon", "fallback_icon") ?? null,
    specs: r.specs ?? {},
    features: r.features ?? [],
    featureHighlights: pick(r, "featureHighlights", "feature_highlights") ?? [],
    included: r.included ?? [],
    overview: r.overview ?? null,
    activities,
    featureTags,
    createdAt: iso(pick(r, "createdAt", "created_at")),
    updatedAt: iso(pick(r, "updatedAt", "updated_at")),
  };
};

const toOrderItem = (row) => {
  const r = plain(row);
  return {
    productId: pick(r, "productId", "product_id") ?? null,
    name: r.name,
    subtitle: r.subtitle ?? null,
    image: r.image ?? null,
    qty: Number(r.qty),
    price: money(pick(r, "priceCents", "price_cents")),
    color: r.color ?? null,
    size: r.size ?? null,
  };
};

const toOrder = (row, items) => {
  const r = plain(row);
  if (!r) return r;
  const rawItems = items ?? r.items ?? [];
  return {
    id: r.id,
    userId: pick(r, "userId", "user_id"),
    type: r.type,
    number: r.number,
    status: r.status,
    paymentStatus: pick(r, "paymentStatus", "payment_status"),
    items: rawItems.map(toOrderItem),
    subtotal: money(pick(r, "subtotalCents", "subtotal_cents")),
    discount: money(pick(r, "discountCents", "discount_cents") ?? 0),
    discountCode: pick(r, "discountCode", "discount_code") ?? null,
    shipping: money(pick(r, "shippingCents", "shipping_cents") ?? 0),
    shippingMethod: pick(r, "shippingMethod", "shipping_method") ?? null,
    tax: money(pick(r, "taxCents", "tax_cents") ?? 0),
    total: money(pick(r, "totalCents", "total_cents")),
    refundAmount: money(pick(r, "refundCents", "refund_cents")),
    cancellationFee: money(pick(r, "feeCents", "fee_cents") ?? 0),
    paymentMethod: pick(r, "paymentMethod", "payment_method") ?? null,
    payment: r.payment ?? null,
    rental:
      r.type === "rental"
        ? {
            pickupDate: pick(r, "pickupDate", "pickup_date"),
            returnDate: pick(r, "returnDate", "return_date"),
            days: Number(pick(r, "rentalDays", "rental_days")),
            deliveryMethod:
              pick(r, "deliveryMethod", "delivery_method") ?? null,
            pickupWindow: pick(r, "pickupWindow", "pickup_window") ?? null,
            deposit: money(pick(r, "depositCents", "deposit_cents")),
            depositWaived: pick(r, "depositWaived", "deposit_waived") ?? null,
          }
        : null,
    shippingAddress: pick(r, "shippingAddress", "shipping_address") ?? null,
    billingAddress: pick(r, "billingAddress", "billing_address") ?? null,
    notes: r.notes ?? null,
    reason: r.reason ?? null,
    relatedOrderId: pick(r, "relatedOrderId", "related_order_id") ?? null,
    createdAt: iso(pick(r, "createdAt", "created_at")),
    updatedAt: iso(pick(r, "updatedAt", "updated_at")),
    shippedAt: iso(pick(r, "shippedAt", "shipped_at")),
    deliveredAt: iso(pick(r, "deliveredAt", "delivered_at")),
    completedAt: iso(pick(r, "completedAt", "completed_at")),
    cancelledAt: iso(pick(r, "cancelledAt", "cancelled_at")),
    refundedAt: iso(pick(r, "refundedAt", "refunded_at")),
    returnedAt: iso(pick(r, "returnedAt", "returned_at")),
  };
};

const toNotification = (row) => {
  const r = plain(row);
  return {
    id: r.id,
    userId: pick(r, "userId", "user_id"),
    type: r.type,
    title: r.title,
    body: r.body,
    link: r.link ?? null,
    read: Boolean(r.read),
    createdAt: iso(pick(r, "createdAt", "created_at")),
    updatedAt: iso(pick(r, "updatedAt", "updated_at")),
  };
};

const toUserAddress = (row) => {
  const r = plain(row);
  if (!r) return r;
  return {
    id: r.id,
    userId: pick(r, "userId", "user_id"),
    label: r.label ?? null,
    name: r.name,
    phone: r.phone,
    address: r.address,
    city: r.city,
    postalCode: pick(r, "postalCode", "postal_code"),
    country: r.country,
    isDefault: Boolean(pick(r, "isDefault", "is_default")),
    createdAt: iso(pick(r, "createdAt", "created_at")),
    updatedAt: iso(pick(r, "updatedAt", "updated_at")),
  };
};

const toDiscountCode = (row) => {
  const r = plain(row);
  if (!r) return r;
  return {
    code: r.code,
    type: r.type,
    value: Number(r.value),
    description: r.description ?? null,
  };
};

module.exports = {
  plain,
  iso,
  money,
  toUser,
  toProduct,
  toOrder,
  toOrderItem,
  toNotification,
  toUserAddress,
  toDiscountCode,
};
