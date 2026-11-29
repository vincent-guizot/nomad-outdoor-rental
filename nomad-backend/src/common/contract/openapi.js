const { collectionQuery } = require("./handler");
const { z } = require("zod");
const account = require("../../modules/account/account.schemas");
const auth = require("../../modules/auth/auth.schemas");
const cart = require("../../modules/cart/cart.schemas");
const catalog = require("../../modules/catalog/catalog.schemas");
const checkout = require("../../modules/checkout/checkout.schemas");
const journal = require("../../modules/journal/journal.schemas");
const transactions = require("../../modules/transactions/transactions.schemas");

function input(schema) {
  const json = z.toJSONSchema(schema, { io: "input", target: "draft-2020-12", unrepresentable: "any" });
  delete json.$schema;
  return json;
}

const jsonContent = (schema) => ({ "application/json": { schema } });
const envelope = {
  type: "object",
  required: ["success", "message", "data", "meta", "error", "requestId"],
  properties: {
    success: { type: "boolean" }, message: { type: "string" }, data: {}, meta: { type: ["object", "null"] },
    error: { type: ["object", "null"], properties: { code: { type: "string" }, details: { type: "array", items: { type: "object" } } } },
    requestId: { type: "string" },
  },
};

function route(tag, method, path, summary, { query, body, status = 200, auth, staff } = {}) {
  const parameters = Array.from(path.matchAll(/\{(\w+)\}/g), ([, name]) => ({ name, in: "path", required: true, schema: { type: "string" } }));
  if (query) {
    const { properties, required } = input(query);
    for (const [name, schema] of Object.entries(properties)) {
      parameters.push({ name, in: "query", required: required?.includes(name) ?? false, schema });
    }
  }
  const operation = {
    tags: [tag], summary, parameters,
    responses: {
      [status]: { description: "Success", content: jsonContent({ $ref: "#/components/schemas/Envelope" }) },
      default: { description: "Error with machine-readable code and request ID", content: jsonContent({ $ref: "#/components/schemas/Envelope" }) },
    },
  };
  if (body) operation.requestBody = { required: true, content: jsonContent(input(body)) };
  if (auth || staff) operation.security = [{ bearerAuth: [] }];
  if (staff) operation.description = "Requires the ADMIN or STAFF role.";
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
    info: { title: env.APP_NAME, version: env.APP_VERSION, description: "Nomad outdoor gear shop and rentals. Prices are in USD." },
    servers: [{ url: "/api" }],
    paths,
    components: { schemas: { Envelope: envelope }, securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } } },
  };
}

module.exports = { openApiDocument };
