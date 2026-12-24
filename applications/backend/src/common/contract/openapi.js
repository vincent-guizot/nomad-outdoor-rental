const { collectionQuery } = require("./handler");
const { z } = require("zod");
const account = require("../../validators/account.schemas");
const admin = require("../../validators/admin.schemas");
const auth = require("../../validators/auth.schemas");
const cart = require("../../validators/cart.schemas");
const catalog = require("../../validators/catalog.schemas");
const checkout = require("../../validators/checkout.schemas");
const journal = require("../../validators/journal.schemas");
const transactions = require("../../validators/transactions.schemas");
const {
  openApiSchemas,
  responseNames,
  stripNonStandardKeywords,
} = require("./response-schemas");

function input(schema) {
  const json = z.toJSONSchema(schema, {
    io: "input",
    target: "draft-2020-12",
    unrepresentable: "any",
  });
  delete json.$schema;
  return stripNonStandardKeywords(json);
}

const jsonContent = (schema) => ({ "application/json": { schema } });
const addressExample = {
  name: "Alex Explorer",
  phone: "+628123456789",
  address: "10 Trail Street",
  city: "Jakarta",
  postalCode: "12345",
  country: "Indonesia",
};
const examples = {
  "/auth/register": {
    name: "Alex Explorer",
    email: "alex@example.com",
    password: "example-password-123",
    confirmPassword: "example-password-123",
    acceptTerms: true,
  },
  "/auth/login": { email: "vincent@owner.com", password: "123" },
  "/auth/refresh": { refreshToken: "paste-the-refreshToken-from-login" },
  "/auth/logout": { refreshToken: "paste-the-refreshToken-from-login" },
  "/auth/me": { name: "Alex Explorer", avatar: "/images/avatars/vincent.jpg" },
  "/wishlist": { productId: 1 },
  "/newsletter": { email: "alex@example.com", source: "site" },
  "/addresses": { label: "Home", ...addressExample, isDefault: true },
  "/addresses/{id}": { label: "Office", city: "Bandung", isDefault: true },
  "/cart": { productId: 1, qty: 1 },
  "/cart/{id}": { qty: 2 },
  "/cart/discount": { code: "NOMAD10" },
  "/rental-cart": { productId: 1, qty: 1 },
  "/rental-cart/{id}": { qty: 2 },
  "/checkout": {
    shippingAddress: addressExample,
    shippingMethod: "standard",
    paymentMethod: "paypal",
    billingSameAsShipping: true,
  },
  "/rentals/checkout": {
    pickupDate: "2030-06-10",
    returnDate: "2030-06-14",
    deliveryMethod: "pickup",
    paymentMethod: "paypal",
  },
  "/transactions/{id}/return": { reason: "The item does not fit" },
  "/admin/products": {
    name: "Alpine Ridge 3P Tent",
    brand: "Nomad",
    category: "tents",
    subtitle: "3-Season Shelter",
    price: 329,
    stock: 20,
    isRentable: true,
    rentPricePerDay: 14,
    rentalStock: 5,
  },
  "/admin/products/{id}": { stock: 25, price: 319 },
  "/admin/categories": {
    name: "Climbing Hardware",
    icon: "climbing_and_adventure",
    tagline: "Built for alpine ascents",
  },
  "/admin/categories/{slug}": { tagline: "Updated tagline for alpine ascents" },
  "/admin/transactions/{id}": {
    status: "shipped",
    notes: "Dispatched via express courier",
  },
  "/admin/users": {
    name: "Jordan Trail",
    email: "jordan@nomad.test",
    password: "123",
    role: "MEMBER",
    title: "Explorer",
  },
  "/admin/users/{id}": {
    name: "Jordan Updated",
    role: "MEMBER",
    title: "Trail Guide",
  },
  "/admin/coupons": {
    code: "SUMMER10",
    type: "percent",
    value: 10,
    description: "10% off summer gear",
  },
  "/admin/coupons/{code}": { value: 15, description: "15% off summer gear" },
  "/admin/reviews": {
    productId: 1,
    userName: "Taylor M.",
    rating: 5,
    title: "Held up in alpine wind",
    body: "Stayed bone dry through two stormy nights above treeline.",
  },
  "/admin/reviews/{id}": { rating: 4, title: "Great 3-season shelter" },
};

const errorDescriptions = {
  400: [
    "VALIDATION_ERROR",
    "Invalid field, date, identifier, query or malformed JSON",
  ],
  401: ["UNAUTHORIZED", "Missing, invalid or expired credentials"],
  403: ["FORBIDDEN", "Requires ADMIN role"],
  404: ["NOT_FOUND", "Resource missing or belongs to another user"],
  409: [
    "CONFLICT",
    "Duplicate email/slug, category in use, insufficient stock or unavailable rental",
  ],
  413: ["BAD_REQUEST", "JSON body exceeds 100kb"],
  422: [
    "UNPROCESSABLE",
    "Empty cart, invalid discount or forbidden transaction transition",
  ],
  500: [
    "INTERNAL_ERROR",
    "Unexpected server error; use requestId when reporting it",
  ],
};

const errorResponse = (status) => {
  const [code, description] = errorDescriptions[status];
  return {
    description,
    headers: { "X-Request-Id": { schema: { type: "string" } } },
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ErrorEnvelope" },
        example: {
          success: false,
          message: description,
          data: null,
          meta: null,
          error: {
            code,
            details:
              status === 400
                ? [{ path: "field", message: "Invalid input value" }]
                : [],
          },
          requestId: "req_example",
        },
      },
    },
  };
};

const domainErrors = {
  "POST /auth/login": [401],
  "POST /auth/refresh": [401],
  "PATCH /auth/me": [404],
  "POST /auth/register": [409],
  "POST /wishlist": [404],
  "POST /cart": [404, 409],
  "PATCH /cart/{id}": [409],
  "POST /cart/discount": [422],
  "POST /rental-cart": [404, 409, 422],
  "PATCH /rental-cart/{id}": [409],
  "POST /checkout": [409, 422],
  "POST /rentals/checkout": [409, 422],
  "POST /transactions/{id}/cancel": [422],
  "POST /transactions/{id}/return": [422],
  "POST /admin/products": [404, 409],
  "PATCH /admin/products/{id}": [404, 409],
  "POST /admin/categories": [409],
  "DELETE /admin/categories/{slug}": [409],
  "PATCH /admin/transactions/{id}": [422],
  "POST /admin/users": [409],
  "PATCH /admin/users/{id}": [409, 422],
  "DELETE /admin/users/{id}": [422],
  "POST /admin/coupons": [409],
  "PATCH /admin/coupons/{code}": [422],
};

function route(
  tag,
  method,
  path,
  summary,
  {
    query,
    body,
    bodyRequired = true,
    status = 200,
    auth: requiresAuth,
    adminOnly,
    optionalAuth,
    description,
  } = {},
) {
  const key = `${method.toUpperCase()} ${path}`;
  if (!responseNames[key]) throw new Error(`Missing response contract: ${key}`);
  const parameters = Array.from(path.matchAll(/\{(\w+)\}/g), ([, name]) => ({
    name,
    in: "path",
    required: true,
    schema: { type: "string", minLength: 1 },
    description:
      name === "idOrSlug" || (tag === "Journal" && name === "slug")
        ? "UUID, legacy positive numeric ID, or slug"
        : name === "slug"
          ? "Resource slug"
          : name === "code"
            ? "Uppercase coupon code"
            : path === "/addresses/{id}"
              ? "Address UUID"
              : "UUID or legacy positive numeric ID",
    example:
      name === "slug"
        ? tag === "Journal"
          ? "use-a-slug-from-journal-posts"
          : "tents"
        : name === "code"
          ? "NOMAD10"
          : "1",
  }));
  parameters.push({
    name: "X-Request-Id",
    in: "header",
    required: false,
    description: "Optional correlation ID echoed in the response",
    schema: { type: "string", maxLength: 100 },
  });
  if (query) {
    const { properties, required } = input(query);
    for (const [name, schema] of Object.entries(properties)) {
      parameters.push({
        name,
        in: "query",
        required: required?.includes(name) ?? false,
        schema,
        ...(["category", "brand", "activity", "feature", "ids"].includes(
          name,
        ) && tag === "Catalog"
          ? {
              description: "Comma-separated values",
              style: "form",
              explode: false,
            }
          : {}),
      });
    }
  }
  const operation = {
    tags: [tag],
    summary,
    ...(description ? { description } : {}),
    parameters,
    operationId: `${method}_${path.replace(/[{}]/g, "").replace(/[^a-zA-Z0-9]+/g, "_")}`,
    security: optionalAuth ? [{}, { bearerAuth: [] }] : [],
    responses: {
      [status]: {
        description: status === 201 ? "Created" : "Success",
        headers: { "X-Request-Id": { schema: { type: "string" } } },
        content: jsonContent({
          $ref: `#/components/schemas/${responseNames[key]}`,
        }),
      },
      500: errorResponse(500),
    },
  };
  if (query || body || path.includes("{"))
    operation.responses[400] = errorResponse(400);
  if (path.includes("{")) operation.responses[404] = errorResponse(404);
  if (body) {
    const schema = input(body);
    if (path === "/checkout" || path === "/rentals/checkout") {
      schema.properties.card = {
        ...input(checkout.card),
        description:
          "Required only for paymentMethod=card. Simulated payment; only brand and last4 are stored. Never send a real card.",
      };
      schema.allOf = [
        {
          if: {
            properties: { paymentMethod: { const: "card" } },
            required: ["paymentMethod"],
          },
          then: { required: ["card"] },
        },
      ];
      schema.allOf.push(
        path === "/checkout"
          ? {
              if: {
                properties: { billingSameAsShipping: { const: false } },
                required: ["billingSameAsShipping"],
              },
              then: { required: ["billingAddress"] },
            }
          : {
              if: { properties: { deliveryMethod: { const: "delivery" } } },
              then: {
                required: ["shippingAddress"],
                properties: {
                  shippingAddress: { $ref: "#/components/schemas/Address" },
                },
              },
            },
      );
    }
    operation.requestBody = {
      required: bodyRequired,
      content: { "application/json": { schema, example: examples[path] } },
    };
    operation.responses[413] = errorResponse(413);
  }
  if (requiresAuth || adminOnly) {
    operation.security = [{ bearerAuth: [] }];
    operation.responses[401] = errorResponse(401);
  }
  for (const code of domainErrors[key] ?? [])
    operation.responses[code] = errorResponse(code);
  if (adminOnly) {
    operation.description = description
      ? `${description} Requires the ADMIN role.`
      : "Requires the ADMIN role.";
    operation.responses[403] = errorResponse(403);
  }
  if (
    (path.includes("rental") || path.startsWith("/availability")) &&
    !adminOnly
  ) {
    operation.description =
      "Dates must be real YYYY-MM-DD calendar dates, with return after pickup (1–60 nights). Send both dates for cart quotes. Rental checkout requires pickup today or later. Overlapping bookings reserve rental stock.";
  }
  if (path === "/health")
    operation.description =
      "Returns HTTP 200 even when database status is DOWN. Inspect data.status.";
  if (path.endsWith("/return")) {
    operation.description =
      "Only a paid, delivered purchase within 30 days can be returned, once. Refund amount includes merchandise after discounts and its tax, excluding shipping. Negative totals represent refunds.";
  }
  if (path.endsWith("/cancel")) {
    operation.description =
      "Only processing purchases or upcoming rentals can be cancelled. Rental cancellation after noon UTC the day before pickup incurs the first-night fee. Concurrent requests cannot restore stock twice.";
  }
  return { method, path, operation };
}

const operations = [
  route("API", "get", "/", "API information"),
  route("Account", "get", "/wishlist", "List wishlist", {
    query: collectionQuery,
    auth: true,
  }),
  route("Account", "post", "/wishlist", "Toggle wishlist", {
    body: account.productBody,
    auth: true,
  }),
  route("Account", "delete", "/wishlist/{productId}", "Remove wishlist", {
    auth: true,
  }),
  route("Account", "get", "/notifications", "List notifications", {
    auth: true,
  }),
  route("Account", "post", "/notifications/read-all", "Mark all read", {
    auth: true,
  }),
  route("Account", "patch", "/notifications/{id}/read", "Mark read", {
    auth: true,
  }),
  route("Account", "post", "/newsletter", "Subscribe", {
    body: account.newsletterBody,
    status: 201,
  }),
  route("Account", "get", "/addresses", "List saved addresses", {
    query: collectionQuery,
    auth: true,
  }),
  route("Account", "post", "/addresses", "Save address", {
    body: account.createAddressBody,
    status: 201,
    auth: true,
  }),
  route("Account", "patch", "/addresses/{id}", "Update saved address", {
    body: account.updateAddressBody,
    auth: true,
  }),
  route("Account", "delete", "/addresses/{id}", "Delete saved address", {
    auth: true,
  }),
  route("Auth", "post", "/auth/register", "Register", {
    body: auth.registerBody,
    status: 201,
  }),
  route("Auth", "post", "/auth/login", "Login", { body: auth.loginBody }),
  route("Auth", "post", "/auth/refresh", "Refresh", { body: auth.refreshBody }),
  route("Auth", "post", "/auth/logout", "Logout", {
    body: auth.logoutBody,
    bodyRequired: false,
    optionalAuth: true,
    description:
      "Revokes the supplied refreshToken, or all refresh tokens for the authenticated user when omitted. Always returns HTTP 200 with data: null.",
  }),
  route("Auth", "get", "/auth/me", "Me", { auth: true }),
  route("Auth", "patch", "/auth/me", "Update me", {
    body: auth.updateMeBody,
    auth: true,
  }),
  route("Cart", "get", "/cart", "Get cart", {
    query: cart.shippingQuery,
    auth: true,
  }),
  route("Cart", "post", "/cart", "Add to cart", {
    body: cart.addCartBody,
    status: 201,
    auth: true,
  }),
  route("Cart", "post", "/cart/discount", "Apply discount", {
    body: cart.discountBody,
    auth: true,
  }),
  route("Cart", "delete", "/cart/discount", "Remove discount", { auth: true }),
  route("Cart", "patch", "/cart/{id}", "Update cart item", {
    body: cart.qtyBody,
    auth: true,
  }),
  route("Cart", "delete", "/cart/{id}", "Remove cart item", { auth: true }),
  route("Cart", "delete", "/cart", "Clear cart", { auth: true }),
  route("Cart", "get", "/rental-cart", "Get rental cart", {
    query: cart.rentalDatesQuery,
    auth: true,
  }),
  route("Cart", "post", "/rental-cart", "Add to rental", {
    body: cart.addRentalBody,
    query: cart.rentalDatesQuery,
    status: 201,
    auth: true,
  }),
  route("Cart", "patch", "/rental-cart/{id}", "Update rental item", {
    body: cart.qtyBody,
    query: cart.rentalDatesQuery,
    auth: true,
  }),
  route("Cart", "delete", "/rental-cart/{id}", "Remove rental item", {
    query: cart.rentalDatesQuery,
    auth: true,
  }),
  route("Catalog", "get", "/categories", "List categories", {
    query: collectionQuery,
  }),
  route("Catalog", "get", "/categories/{slug}", "Get category"),
  route("Catalog", "get", "/brands", "List brands", {
    query: collectionQuery.extend(catalog.rentableQuery.shape),
  }),
  route("Catalog", "get", "/outdoor-activities", "List outdoor activities", {
    query: collectionQuery.extend(catalog.rentableQuery.shape),
  }),
  route("Catalog", "get", "/outdoor-features", "List outdoor features", {
    query: collectionQuery,
  }),
  route("Catalog", "get", "/products", "List products", {
    query: catalog.productListQuery,
  }),
  route("Catalog", "get", "/products/{idOrSlug}", "Get product"),
  route("Catalog", "get", "/products/{idOrSlug}/related", "Related products", {
    query: catalog.relatedQuery,
  }),
  route("Catalog", "get", "/products/{idOrSlug}/reviews", "List reviews", {
    query: catalog.reviewsQuery,
  }),
  route("Catalog", "get", "/products/{idOrSlug}/questions", "List questions", {
    query: collectionQuery,
  }),
  route("Catalog", "get", "/collections", "List collections", {
    query: collectionQuery,
  }),
  route("Catalog", "get", "/collections/{slug}", "Get collection"),
  route("Catalog", "get", "/search", "Search", { query: catalog.searchQuery }),
  route("Checkout", "get", "/checkout/options", "Options"),
  route("Checkout", "get", "/availability/{productId}", "Availability", {
    query: checkout.availabilityQuery,
  }),
  route("Checkout", "post", "/checkout", "Place order", {
    body: checkout.checkoutBody,
    status: 201,
    auth: true,
  }),
  route("Checkout", "post", "/rentals/checkout", "Place rental", {
    body: checkout.rentalCheckoutBody,
    status: 201,
    auth: true,
  }),
  route("Journal", "get", "/journal/posts", "List posts", {
    query: journal.postsQuery,
  }),
  route("Journal", "get", "/journal/posts/{slug}", "Get post"),
  route("Journal", "get", "/journal/categories", "List categories", {
    query: collectionQuery,
  }),
  route("Journal", "get", "/journal/authors", "List authors", {
    query: collectionQuery,
  }),
  route("Journal", "get", "/journal/topics", "List topics", {
    query: collectionQuery,
  }),
  route("Journal", "get", "/journal/trending", "List trending"),
  route("Transactions", "get", "/transactions", "List", {
    query: transactions.listQuery,
    auth: true,
  }),
  route("Transactions", "get", "/transactions/summary", "Summary", {
    query: transactions.summaryQuery,
    auth: true,
  }),
  route("Transactions", "get", "/transactions/activity", "Activity", {
    query: transactions.activityQuery,
    auth: true,
  }),
  route("Transactions", "get", "/transactions/{id}", "Detail", { auth: true }),
  route("Transactions", "post", "/transactions/{id}/cancel", "Cancel", {
    auth: true,
  }),
  route("Transactions", "post", "/transactions/{id}/return", "Request return", {
    body: transactions.returnBody,
    status: 201,
    auth: true,
  }),
  route("Admin", "get", "/admin/overview", "Store KPI overview", {
    adminOnly: true,
  }),
  route("Admin", "post", "/admin/products", "Create product", {
    body: admin.createProductBody,
    status: 201,
    adminOnly: true,
  }),
  route("Admin", "patch", "/admin/products/{id}", "Update product", {
    body: admin.updateProductBody,
    adminOnly: true,
  }),
  route("Admin", "delete", "/admin/products/{id}", "Delete product", {
    adminOnly: true,
  }),
  route("Admin", "post", "/admin/categories", "Create category", {
    body: admin.createCategoryBody,
    status: 201,
    adminOnly: true,
  }),
  route("Admin", "patch", "/admin/categories/{slug}", "Update category", {
    body: admin.updateCategoryBody,
    adminOnly: true,
  }),
  route("Admin", "delete", "/admin/categories/{slug}", "Delete category", {
    adminOnly: true,
  }),
  route(
    "Admin",
    "get",
    "/admin/transactions",
    "List all customer transactions",
    { query: admin.adminTransactionsQuery, adminOnly: true },
  ),
  route(
    "Admin",
    "get",
    "/admin/transactions/{id}",
    "Get customer transaction detail",
    { adminOnly: true },
  ),
  route(
    "Admin",
    "patch",
    "/admin/transactions/{id}",
    "Update transaction status",
    { body: admin.updateTransactionBody, adminOnly: true },
  ),
  route("Admin", "get", "/admin/users", "List registered users", {
    query: admin.adminUsersQuery,
    adminOnly: true,
  }),
  route("Admin", "get", "/admin/users/{id}", "Get account detail", {
    adminOnly: true,
  }),
  route("Admin", "post", "/admin/users", "Create account", {
    body: admin.createUserBody,
    status: 201,
    adminOnly: true,
  }),
  route("Admin", "patch", "/admin/users/{id}", "Update account", {
    body: admin.updateUserBody,
    adminOnly: true,
  }),
  route("Admin", "delete", "/admin/users/{id}", "Delete account", {
    adminOnly: true,
  }),
  route("Admin", "get", "/admin/coupons", "List discount coupons", {
    query: collectionQuery,
    adminOnly: true,
  }),
  route("Admin", "post", "/admin/coupons", "Create discount coupon", {
    body: admin.createCouponBody,
    status: 201,
    adminOnly: true,
  }),
  route("Admin", "patch", "/admin/coupons/{code}", "Update discount coupon", {
    body: admin.updateCouponBody,
    adminOnly: true,
  }),
  route("Admin", "delete", "/admin/coupons/{code}", "Delete discount coupon", {
    adminOnly: true,
  }),
  route("Admin", "get", "/admin/reviews", "List product reviews", {
    query: admin.adminReviewsQuery,
    adminOnly: true,
  }),
  route("Admin", "post", "/admin/reviews", "Create product review", {
    body: admin.createReviewBody,
    status: 201,
    adminOnly: true,
  }),
  route("Admin", "patch", "/admin/reviews/{id}", "Update product review", {
    body: admin.updateReviewBody,
    adminOnly: true,
  }),
  route("Admin", "delete", "/admin/reviews/{id}", "Delete product review", {
    adminOnly: true,
  }),
  route("Observability", "get", "/health", "Health"),
  route("Observability", "get", "/version", "Version"),
  route("Observability", "get", "/public", "Public info"),
  route("Observability", "get", "/monitoring", "Monitoring", {
    adminOnly: true,
  }),
  route("Observability", "get", "/activities", "Activities", {
    adminOnly: true,
  }),
];

function openApiDocument(env) {
  const paths = {};
  for (const { path, method, operation } of operations)
    (paths[path] ??= {})[method] = operation;
  return {
    openapi: "3.1.0",
    info: {
      title: `${env.APP_NAME} API`,
      version: env.APP_VERSION,
      description:
        "Nomad outdoor gear shop and rentals. All amounts are USD. Payments are simulated; no gateway charges are made.\n\nRegister or log in, then paste accessToken in Authorize. Access tokens expire after 15 minutes; exchange refreshToken at /auth/refresh for up to seven days, or revoke it at /auth/logout. Customer resources belong to the authenticated user. Admin CRUD, monitoring, and activities require the ADMIN role.\n\nAll JSON operations return success, message, data, meta, error and requestId. Lists put pagination in meta.pagination (page, limit, total, totalPages, hasNextPage, hasPrevPage); limit defaults to 20 and is at most 100 where pagination parameters are exposed. Out-of-range pages clamp to the last page. IDs in responses are UUIDs; legacy positive numeric IDs remain accepted on identifier inputs. Dates use YYYY-MM-DD and timestamps use ISO 8601 UTC.",
    },
    servers: [{ url: "/api" }],
    tags: [
      "API",
      "Auth",
      "Account",
      "Catalog",
      "Journal",
      "Cart",
      "Checkout",
      "Transactions",
      "Admin",
      "Observability",
    ].map((name) => ({ name })),
    paths,
    components: {
      schemas: openApiSchemas(),
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "accessToken returned by login/register/refresh",
        },
      },
    },
  };
}

module.exports = { openApiDocument };
