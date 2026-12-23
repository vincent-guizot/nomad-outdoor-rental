const { fromCents } = require("../../helpers");

/**
 * Baris database (snake_case, uang dalam sen) → objek API (camelCase, uang dalam dolar).
 * Satu tempat untuk bentuk respons supaya semua endpoint konsisten.
 */
const iso = (v) => (v instanceof Date ? v.toISOString() : v ?? null);
const money = (cents) => (cents === null || cents === undefined ? null : fromCents(cents));

const toUser = (r) =>
  r && { id: r.id, name: r.name, email: r.email, avatar: r.avatar, role: r.role, title: r.title, createdAt: iso(r.created_at), updatedAt: iso(r.updated_at) };

const toProduct = (r) =>
  r && {
    id: r.id,
    name: r.name,
    slug: r.slug,
    brand: r.brand,
    category: r.category,
    subcategory: r.subcategory,
    subtitle: r.subtitle,
    description: r.description,
    price: money(r.price_cents),
    rentPricePerDay: money(r.rent_price_cents),
    isRentable: r.is_rentable,
    inStock: r.in_stock,
    stock: r.stock,
    rentalStock: r.rental_stock,
    colors: r.colors,
    sizes: r.sizes,
    rating: Number(r.rating),
    reviewCount: r.review_count,
    badge: r.badge,
    featured: r.featured,
    featuredRank: r.featured_rank,
    rentRank: r.rent_rank,
    image: r.image,
    fallbackIcon: r.fallback_icon,
    specs: r.specs,
    features: r.features,
    featureHighlights: r.feature_highlights,
    included: r.included,
    overview: r.overview,
    activities: r.activities ?? [],
    featureTags: r.feature_tags ?? [],
    createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
  };

const toOrderItem = (r) => ({
  productId: r.product_id,
  name: r.name,
  subtitle: r.subtitle,
  image: r.image,
  qty: r.qty,
  price: money(r.price_cents),
  color: r.color,
  size: r.size,
});

const toOrder = (r, items = []) =>
  r && {
    id: r.id,
    userId: r.user_id,
    type: r.type,
    number: r.number,
    status: r.status,
    paymentStatus: r.payment_status,
    items: items.map(toOrderItem),
    subtotal: money(r.subtotal_cents),
    discount: money(r.discount_cents),
    discountCode: r.discount_code,
    shipping: money(r.shipping_cents),
    shippingMethod: r.shipping_method,
    tax: money(r.tax_cents),
    total: money(r.total_cents),
    refundAmount: money(r.refund_cents),
    cancellationFee: money(r.fee_cents),
    paymentMethod: r.payment_method,
    payment: r.payment,
    rental:
      r.type === "rental"
        ? {
            pickupDate: r.pickup_date,
            returnDate: r.return_date,
            days: r.rental_days,
            deliveryMethod: r.delivery_method,
            pickupWindow: r.pickup_window,
            deposit: money(r.deposit_cents),
            depositWaived: r.deposit_waived,
          }
        : null,
    shippingAddress: r.shipping_address,
    billingAddress: r.billing_address,
    notes: r.notes,
    reason: r.reason,
    relatedOrderId: r.related_order_id,
    createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
    shippedAt: iso(r.shipped_at),
    deliveredAt: iso(r.delivered_at),
    completedAt: iso(r.completed_at),
    cancelledAt: iso(r.cancelled_at),
    refundedAt: iso(r.refunded_at),
    returnedAt: iso(r.returned_at),
  };

const toNotification = (r) => ({
  id: r.id,
  userId: r.user_id,
  type: r.type,
  title: r.title,
  body: r.body,
  link: r.link,
  read: r.read,
  createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
});

const toUserAddress = (r) =>
  r && {
    id: r.id,
    userId: r.user_id,
    label: r.label ?? null,
    name: r.name,
    phone: r.phone,
    address: r.address,
    city: r.city,
    postalCode: r.postal_code,
    country: r.country,
    isDefault: Boolean(r.is_default),
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  };

const toDiscountCode = (r) =>
  r && {
    code: r.code,
    type: r.type,
    value: Number(r.value),
    description: r.description ?? null,
  };

module.exports = { iso, money, toUser, toProduct, toOrder, toOrderItem, toNotification, toUserAddress, toDiscountCode };
