const { z } = require("zod");

const s = z.string();
const n = z.number();
const i = z.number().int().nonnegative();
const b = z.boolean();
const id = z.uuid();
const date = z.iso.date();
const timestamp = z.iso
  .datetime({ offset: true })
  .meta({ example: "2026-12-02T00:00:00Z" });
const text = s.nullable();
const object = z.object;
const strings = z.array(s);
const timestamps = { createdAt: timestamp, updatedAt: timestamp };
const roleEnum = z.enum(["ADMIN", "MEMBER"]);
const orderStatusEnum = z.enum([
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
]);
const paymentStatusEnum = z.enum(["paid", "pending", "refunded", "void"]);
const dbStatusEnum = z.enum(["CONNECTED", "DISCONNECTED"]);
const activityTypeEnum = z.enum([
  "ORDER_CREATED",
  "RENTAL_CREATED",
  "RETURN_REQUESTED",
  "USER_REGISTERED",
  "REVIEW_CREATED",
  "NEWSLETTER_SUBSCRIBED",
]);

const User = object({
  id,
  name: s,
  email: z.email(),
  avatar: text,
  role: roleEnum,
  title: text,
  ...timestamps,
});
const Category = object({
  id,
  name: s,
  slug: s,
  icon: text,
  tagline: text,
  image: text,
  productCount: i.optional(),
});
const Activity = object({
  id,
  slug: s,
  name: s,
  icon: text,
  description: text,
  productCount: i.optional(),
});
const Feature = object({
  id,
  slug: s,
  name: s,
  icon: text,
  productCount: i.optional(),
});
const Product = object({
  id,
  name: s,
  slug: s,
  brand: s,
  category: s,
  subcategory: text,
  subtitle: text,
  description: s,
  price: n,
  rentPricePerDay: n.nullable(),
  isRentable: b,
  inStock: b,
  stock: i,
  rentalStock: i,
  colors: strings,
  sizes: strings,
  rating: n,
  reviewCount: i,
  badge: text,
  featured: b,
  featuredRank: i.nullable(),
  rentRank: i.nullable(),
  image: text,
  fallbackIcon: text,
  specs: z.record(s, text),
  features: strings,
  featureHighlights: z.array(object({ title: s, text: s })),
  included: strings,
  overview: strings.nullable(),
  activities: strings,
  featureTags: strings,
  ...timestamps,
});
const ProductDetail = Product.extend({
  images: z.array(
    object({ id, productId: id, url: s, alt: text, order: i, isPrimary: b }),
  ),
  categoryInfo: Category.nullable(),
  ratingBreakdown: z.array(object({ stars: i, count: i })),
  activityInfo: z.array(Activity),
  featureInfo: z.array(Feature),
});
const Collection = object({
  id,
  slug: s,
  name: s,
  description: text,
  badge: text,
  image: text,
  productCount: i,
});
const Author = object({
  id,
  slug: s,
  name: s,
  avatar: text,
  bio: text,
  storyCount: i.optional(),
});
const JournalCategory = object({
  id,
  slug: s,
  name: s,
  label: text,
  articleCount: i.optional(),
});
const PostSummary = object({
  id,
  slug: s,
  title: s,
  excerpt: s,
  category: s,
  topic: text,
  authorId: id.nullable(),
  publishedAt: timestamp,
  readTime: i,
  cover: text,
  featured: b,
  editorsPick: b,
  trendingRank: i.nullable(),
  location: text,
  productIds: z.array(id),
  author: Author.nullable(),
  categoryInfo: JournalCategory,
});
const PostBlock = z.discriminatedUnion("type", [
  object({ type: z.enum(["heading", "paragraph", "quote"]), text: s }),
  object({ type: z.literal("image"), src: s, alt: s }),
  object({ type: z.literal("gallery"), images: strings }),
]);
const Post = PostSummary.extend({
  content: z.array(PostBlock),
  related: z.array(PostSummary),
  gear: z.array(Product),
});
const DiscountTier = object({ minDays: i, percent: n });
const RentalPolicy = object({
  unit: z.literal("night"),
  minNights: i,
  maxNights: i,
  durationDiscounts: z.array(DiscountTier),
  deposit: object({
    standard: n,
    premium: n,
    premiumFromRetail: n,
    waivedForMembers: b,
  }),
  lateFee: object({ flat: n, plusNightlyRate: b }),
  cleaningFeeMax: n,
  cancellation: object({ freeUntilHour: i, daysBefore: i, feeNights: i }),
  pickupWindow: s,
  earlyReturnRefund: b,
});
const OrderSummary = object({
  itemCount: i,
  subtotal: n,
  discount: n,
  discountCode: text,
  discountDescription: text,
  shippingMethod: s,
  shipping: n,
  tax: n,
  taxRate: n,
  total: n,
  currency: s,
  freeShippingThreshold: n,
  amountToFreeShipping: n,
  eligibleForFreeShipping: b,
});
const RentalSummary = object({
  itemCount: i,
  days: i,
  nights: i,
  pricePerDay: n,
  subtotal: n,
  discountPercent: n,
  discount: n,
  delivery: n,
  tax: n,
  taxRate: n,
  total: n,
  deposit: n,
  depositWaived: b,
  currency: s,
  discountTiers: z.array(DiscountTier),
});
const RentalCartItem = object({
  id,
  userId: id,
  productId: id,
  qty: i,
  product: Product,
});
const CartItem = RentalCartItem.extend({ color: text, size: text });
const Address = object({
  name: s,
  phone: s,
  address: s,
  city: s,
  postalCode: s,
  country: s,
});
const UserAddress = Address.extend({
  id,
  userId: id,
  label: text,
  isDefault: b,
  ...timestamps,
});
const Coupon = object({
  code: s,
  type: z.enum(["percent", "fixed"]),
  value: n,
  description: text,
});
const Payment = object({
  method: s,
  methodId: s.optional(),
  status: paymentStatusEnum,
  brand: s.optional(),
  last4: s.optional(),
  virtualAccount: s.optional(),
});
const OrderLine = object({
  productId: id.nullable(),
  name: s,
  subtitle: text,
  image: text,
  qty: i,
  price: n,
  color: text,
  size: text,
});
const Order = object({
  id,
  userId: id,
  type: z.enum(["order", "rental", "return"]),
  number: s,
  status: orderStatusEnum,
  paymentStatus: paymentStatusEnum,
  items: z.array(OrderLine),
  subtotal: n,
  discount: n,
  discountCode: text,
  shipping: n,
  shippingMethod: z
    .enum(["standard", "express", "pickup", "delivery"])
    .nullable(),
  tax: n,
  total: n,
  refundAmount: n.nullable(),
  cancellationFee: n.nullable(),
  paymentMethod: text,
  payment: Payment.nullable(),
  rental: object({
    pickupDate: date,
    returnDate: date,
    days: i,
    deliveryMethod: z.enum(["pickup", "delivery"]).nullable(),
    pickupWindow: text,
    deposit: n.nullable(),
    depositWaived: b.nullable(),
  }).nullable(),
  shippingAddress: Address.nullable(),
  billingAddress: Address.nullable(),
  notes: text,
  reason: text,
  relatedOrderId: id.nullable(),
  ...timestamps,
  shippedAt: timestamp.nullable(),
  deliveredAt: timestamp.nullable(),
  completedAt: timestamp.nullable(),
  cancelledAt: timestamp.nullable(),
  refundedAt: timestamp.nullable(),
  returnedAt: timestamp.nullable(),
});
const Transaction = Order.extend({
  itemCount: i,
  display: object({
    label: s,
    tone: z.enum(["success", "warning", "info", "neutral"]),
    note: s,
    noteDate: text,
  }),
});
const TransactionDetail = Transaction.extend({
  timeline: z.array(object({ label: s, date: text, done: b })),
  related: Transaction.nullable(),
  cancellation: object({
    free: b,
    deadline: timestamp,
    fee: n,
    refund: n,
  }).nullable(),
  actions: object({ cancel: b, return: b }),
});
const AdminCustomerBrief = object({
  id,
  name: s,
  email: z.email(),
  role: roleEnum,
});
const AdminTransaction = Transaction.extend({ customer: AdminCustomerBrief });
const AdminTransactionDetail = TransactionDetail.extend({
  customer: AdminCustomerBrief,
});
const AdminUser = User.extend({ orderCount: i });
const AdminOverview = object({
  totalProducts: i,
  lowStockProducts: i,
  rentableProducts: i,
  totalCategories: i,
  totalUsers: i,
  totalOrders: i,
  totalRentals: i,
  pendingReturns: i,
  totalRevenue: n,
});
const Notification = object({
  id,
  userId: id,
  type: s,
  title: s,
  body: s,
  link: text,
  read: b,
  ...timestamps,
});
const Pagination = object({
  page: i.min(1),
  limit: i.min(0),
  total: i.min(0),
  totalPages: i.min(1),
  hasNextPage: b,
  hasPrevPage: b,
});
const ErrorEnvelope = object({
  success: z.literal(false),
  message: s,
  data: z.null(),
  meta: z.null(),
  requestId: s,
  error: object({ code: s, details: z.array(object({ path: s, message: s })) }),
});

const schemas = {
  User,
  Category,
  Activity,
  Feature,
  Product,
  ProductDetail,
  Collection,
  Author,
  JournalCategory,
  PostSummary,
  PostBlock,
  Post,
  DiscountTier,
  RentalPolicy,
  OrderSummary,
  RentalSummary,
  CartItem,
  RentalCartItem,
  Address,
  UserAddress,
  Coupon,
  Payment,
  OrderLine,
  Order,
  Transaction,
  TransactionDetail,
  AdminCustomerBrief,
  AdminTransaction,
  AdminTransactionDetail,
  AdminUser,
  AdminOverview,
  Notification,
  Pagination,
  ErrorEnvelope,
  Empty: z.null(),
  ApiInfo: object({ name: s, version: s, docs: s, endpoints: strings }),
  Session: object({
    token: s,
    accessToken: s,
    refreshToken: s,
    expiresIn: i,
    user: User,
  }),
  AccessToken: object({ accessToken: s, expiresIn: i }),
  WishlistItem: object({
    id,
    userId: id,
    productId: id,
    createdAt: timestamp,
    product: Product,
  }),
  WishlistState: object({ productId: id, saved: b }),
  Notifications: object({ items: z.array(Notification), unread: i }),
  UnreadCount: object({ unread: i }),
  Subscription: object({ subscribed: b, alreadySubscribed: b }),
  Cart: object({ items: z.array(CartItem), summary: OrderSummary }),
  RentalCart: object({
    items: z.array(RentalCartItem),
    pickupDate: date.nullable(),
    returnDate: date.nullable(),
    summary: RentalSummary,
  }),
  Brand: object({ name: s, productCount: i }),
  AdminReview: object({
    id,
    productId: id,
    productName: s,
    productSlug: s,
    userId: id.nullable(),
    userName: s,
    rating: i,
    title: text,
    body: s,
    ...timestamps,
  }),
  Review: object({
    id,
    productId: id,
    userName: s,
    rating: i,
    title: text,
    body: s,
    createdAt: timestamp,
  }),
  Question: object({
    id,
    productId: id,
    userName: s,
    question: s,
    answer: text,
    createdAt: timestamp,
  }),
  CollectionDetail: Collection.extend({
    productIds: z.array(id),
    products: z.array(Product),
  }),
  SearchResults: object({
    query: s,
    products: z.array(Product),
    posts: z.array(
      PostSummary.pick({
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        topic: true,
        authorId: true,
        publishedAt: true,
        readTime: true,
        cover: true,
        location: true,
      }),
    ),
    categories: z.array(Category),
  }),
  CheckoutOptions: object({
    paymentMethods: z.array(object({ id: s, label: s })),
    shippingMethods: z.array(object({ id: s, label: s, eta: s, price: n })),
    freeShippingThreshold: n,
    rentalDurationDiscounts: z.array(DiscountTier),
    rentalPolicy: RentalPolicy,
    discountCodes: z.array(Coupon),
  }),
  Availability: z.union([
    object({
      productId: id,
      available: z.literal(false),
      remaining: z.literal(0),
      reason: z.literal("NOT_RENTABLE"),
    }),
    object({
      productId: id,
      from: date,
      to: date,
      days: i,
      nights: i,
      available: b,
      remaining: i,
      pricePerDay: n,
      estimate: RentalSummary,
    }),
  ]),
  Topic: object({ slug: s, name: s, icon: text, articleCount: i }),
  TransactionSummary: object({
    period: s,
    totalOrders: i,
    totalSpent: n,
    activeRentals: i,
    totalRentals: i,
    returns: i,
    cancelled: i,
  }),
  TransactionActivity: object({
    orderId: id,
    title: s,
    date: timestamp,
    item: s.optional(),
    image: text.optional(),
  }),
  Health: object({
    status: z.enum(["UP", "DOWN"]),
    application: s,
    database: dbStatusEnum,
    version: s,
    timestamp,
    uptime: i,
  }),
  Version: object({ name: s, type: s, version: s, commit: s }),
  PublicInfo: object({
    name: s,
    environment: s,
    docsUrl: s,
    serverTime: timestamp,
  }),
  Monitoring: object({
    application: s,
    node: object({ version: s, uptime: i, platform: s, environment: s }),
    memory: object({ rss: n, heapTotal: n, heapUsed: n, external: n }),
    database: object({ status: dbStatusEnum, latency: n.nullable() }),
    response: object({ generatedAt: timestamp }),
  }),
  AuditActivity: object({
    id: s,
    type: activityTypeEnum,
    entity: s,
    title: s,
    description: s,
    createdAt: timestamp,
    application: s,
  }),
};

// Each operation names its actual data model. [] means a list with pagination metadata.
const responseModels = {
  "GET /": "ApiInfo",
  "GET /wishlist": "WishlistItem[]",
  "POST /wishlist": "WishlistState",
  "DELETE /wishlist/{productId}": "WishlistState",
  "GET /notifications": "Notifications",
  "POST /notifications/read-all": "UnreadCount",
  "PATCH /notifications/{id}/read": "Notification",
  "POST /newsletter": "Subscription",
  "GET /addresses": "UserAddress[]",
  "POST /addresses": "UserAddress",
  "PATCH /addresses/{id}": "UserAddress",
  "DELETE /addresses/{id}": "Empty",
  "POST /auth/register": "Session",
  "POST /auth/login": "Session",
  "POST /auth/refresh": "AccessToken",
  "POST /auth/logout": "Empty",
  "GET /auth/me": "User",
  "PATCH /auth/me": "User",
  "GET /cart": "Cart",
  "POST /cart": "Cart",
  "POST /cart/discount": "Cart",
  "DELETE /cart/discount": "Cart",
  "PATCH /cart/{id}": "Cart",
  "DELETE /cart/{id}": "Cart",
  "DELETE /cart": "Cart",
  "GET /rental-cart": "RentalCart",
  "POST /rental-cart": "RentalCart",
  "PATCH /rental-cart/{id}": "RentalCart",
  "DELETE /rental-cart/{id}": "RentalCart",
  "GET /categories": "Category[]",
  "GET /categories/{slug}": "Category",
  "GET /brands": "Brand[]",
  "GET /outdoor-activities": "Activity[]",
  "GET /outdoor-features": "Feature[]",
  "GET /products": "Product[]",
  "GET /products/{idOrSlug}": "ProductDetail",
  "GET /products/{idOrSlug}/related": "Product[]",
  "GET /products/{idOrSlug}/reviews": "Review[]",
  "GET /products/{idOrSlug}/questions": "Question[]",
  "GET /collections": "Collection[]",
  "GET /collections/{slug}": "CollectionDetail",
  "GET /search": "SearchResults",
  "GET /checkout/options": "CheckoutOptions",
  "GET /availability/{productId}": "Availability",
  "POST /checkout": "Order",
  "POST /rentals/checkout": "Order",
  "GET /journal/posts": "PostSummary[]",
  "GET /journal/posts/{slug}": "Post",
  "GET /journal/categories": "JournalCategory[]",
  "GET /journal/authors": "Author[]",
  "GET /journal/topics": "Topic[]",
  "GET /journal/trending": "PostSummary[]",
  "GET /transactions": "Transaction[]",
  "GET /transactions/summary": "TransactionSummary",
  "GET /transactions/activity": "TransactionActivity[]",
  "GET /transactions/{id}": "TransactionDetail",
  "POST /transactions/{id}/cancel": "Transaction",
  "POST /transactions/{id}/return": "Transaction",
  "GET /admin/overview": "AdminOverview",
  "POST /admin/products": "Product",
  "PATCH /admin/products/{id}": "Product",
  "DELETE /admin/products/{id}": "Empty",
  "POST /admin/categories": "Category",
  "PATCH /admin/categories/{slug}": "Category",
  "DELETE /admin/categories/{slug}": "Empty",
  "GET /admin/transactions": "AdminTransaction[]",
  "GET /admin/transactions/{id}": "AdminTransactionDetail",
  "PATCH /admin/transactions/{id}": "AdminTransaction",
  "GET /admin/users": "AdminUser[]",
  "GET /admin/users/{id}": "AdminUser",
  "POST /admin/users": "AdminUser",
  "PATCH /admin/users/{id}": "AdminUser",
  "DELETE /admin/users/{id}": "Empty",
  "GET /admin/coupons": "Coupon[]",
  "POST /admin/coupons": "Coupon",
  "PATCH /admin/coupons/{code}": "Coupon",
  "DELETE /admin/coupons/{code}": "Empty",
  "GET /admin/reviews": "AdminReview[]",
  "POST /admin/reviews": "AdminReview",
  "PATCH /admin/reviews/{id}": "AdminReview",
  "DELETE /admin/reviews/{id}": "Empty",
  "GET /health": "Health",
  "GET /version": "Version",
  "GET /public": "PublicInfo",
  "GET /monitoring": "Monitoring",
  "GET /activities": "AuditActivity[]",
};

const responseNames = {};
const responseSchemas = {};
for (const [operation, model] of Object.entries(responseModels)) {
  const list = model.endsWith("[]");
  const name = model.replace("[]", "List") + "Response";
  const data = list ? z.array(schemas[model.slice(0, -2)]) : schemas[model];
  schemas[name] ??= object({
    success: z.literal(true),
    message: s,
    data,
    meta: list ? object({ pagination: Pagination }) : z.null(),
    error: z.null(),
    requestId: s,
  });
  responseNames[operation] = name;
  responseSchemas[operation] = schemas[name];
}

function stripNonStandardKeywords(node) {
  if (!node || typeof node !== "object") return node;
  if (Array.isArray(node)) {
    node.forEach(stripNonStandardKeywords);
    return node;
  }
  if ("propertyNames" in node) delete node.propertyNames;
  if (
    "additionalProperties" in node &&
    node.additionalProperties !== false &&
    typeof node.additionalProperties === "object" &&
    Object.keys(node.additionalProperties).length === 0
  ) {
    delete node.additionalProperties;
  }
  for (const val of Object.values(node)) stripNonStandardKeywords(val);
  return node;
}

function openApiSchemas() {
  const registry = z.registry();
  for (const [name, schema] of Object.entries(schemas))
    registry.add(schema, { id: name });
  const { schemas: json } = z.toJSONSchema(registry, {
    target: "draft-2020-12",
    uri: (name) => `#/components/schemas/${name}`,
  });
  for (const schema of Object.values(json)) {
    delete schema.$schema;
    delete schema.$id;
    stripNonStandardKeywords(schema);
  }
  return json;
}

module.exports = {
  openApiSchemas,
  responseNames,
  responseSchemas,
  ErrorEnvelope,
  stripNonStandardKeywords,
};
