const { collectionQuery } = require("./handler");
const { z } = require("zod");
const account = require("../../validators/account.schemas");
const auth = require("../../validators/auth.schemas");
const cart = require("../../validators/cart.schemas");
const catalog = require("../../validators/catalog.schemas");
const checkout = require("../../validators/checkout.schemas");
const journal = require("../../validators/journal.schemas");
const transactions = require("../../validators/transactions.schemas");
const { openApiSchemas, responseNames } = require("./response-schemas");

function input(schema) {
  const json = z.toJSONSchema(schema, { io: "input", target: "draft-2020-12", unrepresentable: "any" });
  delete json.$schema;
  return json;
}

const jsonContent = (schema) => ({ "application/json": { schema } });
const addressExample = { name: "Alex Explorer", phone: "+628123456789", address: "10 Trail Street", city: "Jakarta", postalCode: "12345", country: "Indonesia" };
const examples = {
  "/auth/register": { name: "Alex Explorer", email: "alex@example.com", password: "example-password-123", confirmPassword: "example-password-123", acceptTerms: true },
  "/auth/login": { email: "alex@example.com", password: "example-password-123" },
  "/auth/refresh": { refreshToken: "paste-the-refreshToken-from-login" },
  "/auth/me": { name: "Alex Explorer", avatar: "/images/avatars/vincent.jpg" },
  "/wishlist": { productId: 1 }, "/newsletter": { email: "alex@example.com", source: "site" },
  "/cart": { productId: 1, qty: 1 }, "/cart/{id}": { qty: 2 }, "/cart/discount": { code: "NOMAD10" },
  "/rental-cart": { productId: 1, qty: 1 }, "/rental-cart/{id}": { qty: 2 },
  "/checkout": { shippingAddress: addressExample, shippingMethod: "standard", paymentMethod: "paypal", billingSameAsShipping: true },
  "/rentals/checkout": { pickupDate: "2030-06-10", returnDate: "2030-06-14", deliveryMethod: "pickup", paymentMethod: "paypal" },
  "/transactions/{id}/return": { reason: "The item does not fit" },
};
const errorDescriptions = {
  400: ["VALIDATION_ERROR", "Invalid field, date, identifier, query or malformed JSON"],
  401: ["UNAUTHORIZED", "Missing, invalid or expired credentials"],
  403: ["FORBIDDEN", "Requires ADMIN or STAFF"],
  404: ["NOT_FOUND", "Resource missing or belongs to another user"],
  409: ["CONFLICT", "Email already registered, insufficient stock or unavailable rental"],
  413: ["BAD_REQUEST", "JSON body exceeds 100kb"],
  422: ["CART_EMPTY", "Empty cart, invalid discount or forbidden transaction transition"],
  500: ["INTERNAL_ERROR", "Unexpected server error; use requestId when reporting it"],
};
const errorResponse = (status) => {
  const [code, description] = errorDescriptions[status];
  return { description, headers: { "X-Request-Id": { schema: { type: "string" } } }, content: {
    "application/json": { schema: { $ref: "#/components/schemas/ErrorEnvelope" }, example: {
      success: false, message: description, data: null, meta: null, error: { code, details: status === 400 ? [{ path: "limit", message: "Must be at most 100" }] : [] }, requestId: "req_example",
    } },
  } };
};
const domainErrors = {
  "POST /auth/register": [409],
  "POST /wishlist": [404],
  "POST /cart": [404, 409], "PATCH /cart/{id}": [409], "POST /cart/discount": [422],
  "POST /rental-cart": [404, 409, 422], "PATCH /rental-cart/{id}": [409],
  "POST /checkout": [409, 422], "POST /rentals/checkout": [409, 422],
  "POST /transactions/{id}/cancel": [422], "POST /transactions/{id}/return": [422],
};

function route(tag, method, path, summary, { query, body, status = 200, auth, staff } = {}) {
  const key = `${method.toUpperCase()} ${path}`;
  if (!responseNames[key]) throw new Error(`Missing response contract: ${key}`);
  const parameters = Array.from(path.matchAll(/\{(\w+)\}/g), ([, name]) => ({
    name, in: "path", required: true, schema: { type: "string", minLength: 1 },
    description: name === "idOrSlug" || (tag === "Journal" && name === "slug") ? "UUID, legacy positive numeric ID, or slug" : name === "slug" ? "Resource slug" : "UUID or legacy positive numeric ID",
    example: name === "slug" ? (tag === "Journal" ? "use-a-slug-from-journal-posts" : "tents") : "1",
  }));
  parameters.push({ name: "X-Request-Id", in: "header", required: false, description: "Optional correlation ID echoed in the response", schema: { type: "string", maxLength: 100 } });
  if (query) {
    const { properties, required } = input(query);
    for (const [name, schema] of Object.entries(properties)) {
      parameters.push({ name, in: "query", required: required?.includes(name) ?? false, schema,
        ...(["category", "brand", "activity", "feature", "ids"].includes(name) && tag === "Catalog" ? { description: "Comma-separated values", style: "form", explode: false } : {}),
      });
    }
  }
  const operation = {
    tags: [tag], summary, parameters, operationId: `${method}_${path.replace(/[{}]/g, "").replace(/[^a-zA-Z0-9]+/g, "_")}`,
    security: [],
    responses: {
      [status]: { description: status === 201 ? "Created" : "Success", headers: { "X-Request-Id": { schema: { type: "string" } } }, content: jsonContent({ $ref: `#/components/schemas/${responseNames[key]}` }) },
      500: errorResponse(500),
    },
  };
  if (query || body || path.includes("{")) operation.responses[400] = errorResponse(400);
  if (path.includes("{")) operation.responses[404] = errorResponse(404);
  if (body) {
    const schema = input(body);
    if (path === "/checkout" || path === "/rentals/checkout") {
      schema.properties.card = { ...input(checkout.card), description: "Required only for paymentMethod=card. Simulated payment; only brand and last4 are stored. Never send a real card." };
      schema.allOf = [{ if: { properties: { paymentMethod: { const: "card" } }, required: ["paymentMethod"] }, then: { required: ["card"] } }];
      schema.allOf.push(path === "/checkout"
        ? { if: { properties: { billingSameAsShipping: { const: false } }, required: ["billingSameAsShipping"] }, then: { required: ["billingAddress"] } }
        : { if: { properties: { deliveryMethod: { const: "delivery" } } }, then: { required: ["shippingAddress"], properties: { shippingAddress: { $ref: "#/components/schemas/Address" } } } });
    }
    operation.requestBody = { required: true, content: { "application/json": { schema, example: examples[path] } } };
    operation.responses[413] = errorResponse(413);
  }
  if (!["API", "Observability"].includes(tag) || auth || staff) operation.responses[401] = errorResponse(401);
  for (const code of domainErrors[key] ?? []) operation.responses[code] = errorResponse(code);
  if (auth || staff) operation.security = [{ bearerAuth: [] }];
  if (staff) { operation.description = "Requires the ADMIN or STAFF role."; operation.responses[403] = errorResponse(403); }
  if (path.includes("rental") || path.startsWith("/availability")) operation.description = "Dates must be real YYYY-MM-DD calendar dates, with return after pickup (1–60 nights). Send both dates for cart quotes. Rental checkout requires pickup today or later. Overlapping bookings reserve rental stock.";
  if (path === "/health") operation.description = "Returns HTTP 200 even when database status is DOWN. Inspect data.status.";
  if (path.endsWith("/return")) operation.description = "Only a paid, delivered purchase within 30 days can be returned, once. Refund amount includes merchandise after discounts and its tax, excluding shipping. Negative totals represent refunds.";
  if (path.endsWith("/cancel")) operation.description = "Only processing purchases or upcoming rentals can be cancelled. Rental cancellation after noon UTC the day before pickup incurs the first-night fee. Concurrent requests cannot restore stock twice.";
  return { method, path, operation };
}

const operations = [
  route("API", "get", "/", "API information"),
  route("Account", "get", "/wishlist", "List wishlist", { query: collectionQuery, auth: true }),
  route("Account", "post", "/wishlist", "Toggle wishlist", { body: account.productBody, auth: true }),
  route("Account", "delete", "/wishlist/{productId}", "Remove wishlist", { auth: true }),
  route("Account", "get", "/notifications", "List notifications", { auth: true }),
  route("Account", "post", "/notifications/read-all", "Mark all read", { auth: true }),
  route("Account", "patch", "/notifications/{id}/read", "Mark read", { auth: true }),
  route("Account", "post", "/newsletter", "Subscribe", { body: account.newsletterBody, status: 201 }),
  route("Auth", "post", "/auth/register", "Register", { body: auth.registerBody, status: 201 }),
  route("Auth", "post", "/auth/login", "Login", { body: auth.loginBody }),
  route("Auth", "post", "/auth/refresh", "Refresh", { body: auth.refreshBody }),
  route("Auth", "get", "/auth/me", "Me", { auth: true }),
  route("Auth", "patch", "/auth/me", "Update me", { body: auth.updateMeBody, auth: true }),
  route("Cart", "get", "/cart", "Get cart", { query: cart.shippingQuery, auth: true }),
  route("Cart", "post", "/cart", "Add to cart", { body: cart.addCartBody, status: 201, auth: true }),
  route("Cart", "post", "/cart/discount", "Apply discount", { body: cart.discountBody, auth: true }),
  route("Cart", "delete", "/cart/discount", "Remove discount", { auth: true }),
  route("Cart", "patch", "/cart/{id}", "Update cart item", { body: cart.qtyBody, auth: true }),
  route("Cart", "delete", "/cart/{id}", "Remove cart item", { auth: true }),
  route("Cart", "delete", "/cart", "Clear cart", { auth: true }),
  route("Cart", "get", "/rental-cart", "Get rental cart", { query: cart.rentalDatesQuery, auth: true }),
  route("Cart", "post", "/rental-cart", "Add to rental", { body: cart.addRentalBody, query: cart.rentalDatesQuery, status: 201, auth: true }),
  route("Cart", "patch", "/rental-cart/{id}", "Update rental item", { body: cart.qtyBody, query: cart.rentalDatesQuery, auth: true }),
  route("Cart", "delete", "/rental-cart/{id}", "Remove rental item", { query: cart.rentalDatesQuery, auth: true }),
  route("Catalog", "get", "/categories", "List categories", { query: collectionQuery }),
  route("Catalog", "get", "/categories/{slug}", "Get category"),
  route("Catalog", "get", "/brands", "List brands", { query: collectionQuery.extend(catalog.rentableQuery.shape) }),
  route("Catalog", "get", "/outdoor-activities", "List outdoor activities", { query: collectionQuery.extend(catalog.rentableQuery.shape) }),
  route("Catalog", "get", "/outdoor-features", "List outdoor features", { query: collectionQuery }),
  route("Catalog", "get", "/products", "List products", { query: catalog.productListQuery }),
  route("Catalog", "get", "/products/{idOrSlug}", "Get product"),
  route("Catalog", "get", "/products/{idOrSlug}/related", "Related products", { query: catalog.relatedQuery }),
  route("Catalog", "get", "/products/{idOrSlug}/reviews", "List reviews", { query: catalog.reviewsQuery }),
  route("Catalog", "get", "/products/{idOrSlug}/questions", "List questions", { query: collectionQuery }),
  route("Catalog", "get", "/collections", "List collections", { query: collectionQuery }),
  route("Catalog", "get", "/collections/{slug}", "Get collection"),
  route("Catalog", "get", "/search", "Search", { query: catalog.searchQuery }),
  route("Checkout", "get", "/checkout/options", "Options"),
  route("Checkout", "get", "/availability/{productId}", "Availability", { query: checkout.availabilityQuery }),
  route("Checkout", "post", "/checkout", "Place order", { body: checkout.checkoutBody, status: 201, auth: true }),
  route("Checkout", "post", "/rentals/checkout", "Place rental", { body: checkout.rentalCheckoutBody, status: 201, auth: true }),
  route("Journal", "get", "/journal/posts", "List posts", { query: journal.postsQuery }),
  route("Journal", "get", "/journal/posts/{slug}", "Get post"),
  route("Journal", "get", "/journal/categories", "List categories", { query: collectionQuery }),
  route("Journal", "get", "/journal/authors", "List authors", { query: collectionQuery }),
  route("Journal", "get", "/journal/topics", "List topics", { query: collectionQuery }),
  route("Journal", "get", "/journal/trending", "List trending"),
  route("Transactions", "get", "/transactions", "List", { query: transactions.listQuery, auth: true }),
  route("Transactions", "get", "/transactions/summary", "Summary", { query: transactions.summaryQuery, auth: true }),
  route("Transactions", "get", "/transactions/activity", "Activity", { query: transactions.activityQuery, auth: true }),
  route("Transactions", "get", "/transactions/{id}", "Detail", { auth: true }),
  route("Transactions", "post", "/transactions/{id}/cancel", "Cancel", { auth: true }),
  route("Transactions", "post", "/transactions/{id}/return", "Request return", { body: transactions.returnBody, status: 201, auth: true }),
  route("Observability", "get", "/health", "Health"),
  route("Observability", "get", "/version", "Version"),
  route("Observability", "get", "/public", "Public info"),
  route("Observability", "get", "/monitoring", "Monitoring", { staff: true }),
  route("Observability", "get", "/activities", "Activities", { staff: true }),
];

function openApiDocument(env) {
  const paths = {};
  for (const { path, method, operation } of operations) (paths[path] ??= {})[method] = operation;
  return {
    openapi: "3.1.0",
    info: { title: `${env.APP_NAME} API`, version: env.APP_VERSION, description: "Nomad outdoor gear shop and rentals. All amounts are USD. Payments are simulated; no gateway charges are made.\n\nRegister or log in, then paste accessToken in Authorize. Access tokens expire after 15 minutes; exchange refreshToken at /auth/refresh for up to seven days. Protected resources belong to the authenticated user. Monitoring requires ADMIN or STAFF.\n\nAll JSON operations return success, message, data, meta, error and requestId. Lists put pagination in meta.pagination (page, limit, total, totalPages); limit defaults to 20 and is at most 100 where pagination parameters are exposed. Out-of-range pages clamp to the last page. IDs in responses are UUIDs; legacy positive numeric IDs remain accepted on identifier inputs. Dates use YYYY-MM-DD and timestamps use ISO 8601 UTC." },
    servers: [{ url: "/api" }],
    tags: ["API", "Auth", "Account", "Catalog", "Journal", "Cart", "Checkout", "Transactions", "Observability"].map((name) => ({ name })),
    paths,
    components: { schemas: openApiSchemas(), securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "accessToken returned by login/register/refresh" } } },
  };
}

module.exports = { openApiDocument };
