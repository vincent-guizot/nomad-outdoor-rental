const express = require("express");
const cors = require("cors");
const { loadEnv } = require("./common/config/env");
const { createDb } = require("./common/db/postgres");
const { authenticate } = require("./common/auth/guards");
const { createTokenService } = require("./common/auth/token");
const { handle } = require("./common/contract/handler");
const { NotFoundError } = require("./common/errors");
const { errorFilter } = require("./common/filters/error-filter");
const { requestId } = require("./common/middlewares/request-id");

const { createAuthService } = require("./modules/auth/auth.service");
const { createCatalogService } = require("./modules/catalog/catalog.service");
const { createJournalService } = require("./modules/journal/journal.service");
const { createCartService } = require("./modules/cart/cart.service");
const { createCheckoutService } = require("./modules/checkout/checkout.service");
const { createTransactionsService } = require("./modules/transactions/transactions.service");
const { createAccountService } = require("./modules/account/account.service");
const { createObservabilityService } = require("./observability/observability.service");

/**
 * Merakit aplikasi: middleware global (request id → auth) → route /api → 404 → filter error.
 * Dipisah dari server.js supaya test bisa membuat app dengan env & database sendiri.
 * `db` boleh disuntikkan (test); kalau tidak, dibuat pool baru dari DATABASE_URL.
 */
function createApp({ env = loadEnv(), logger = console, db = createDb(env.DATABASE_URL, { max: env.DB_POOL_MAX, logger }) } = {}) {
  const tokens = createTokenService(env.JWT_SECRET);
  const app = express();

  app.disable("x-powered-by");
  app.use(requestId());
  app.use(
    cors({
      origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN.split(",").map((o) => o.trim()),
      exposedHeaders: ["X-Request-Id"],
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(authenticate(db, tokens));

  const api = express.Router();
  api.get(
    "/",
    handle(() => ({
      name: env.APP_NAME,
      version: env.APP_VERSION,
      docs: "See nomad-backend/README.md and docs/API_CONTRACT.md",
      endpoints: ["/health", "/version", "/public", "/auth/*", "/products", "/categories", "/collections", "/journal/*", "/cart", "/rental-cart", "/checkout", "/transactions", "/wishlist", "/notifications"],
    })),
  );
  api.use(require("./observability/observability.controller")(createObservabilityService({ env, db })));
  api.use(require("./modules/auth/auth.controller")(createAuthService(db, tokens)));
  api.use(require("./modules/catalog/catalog.controller")(createCatalogService(db)));
  api.use(require("./modules/journal/journal.controller")(createJournalService(db)));
  api.use(require("./modules/cart/cart.controller")(createCartService(db)));
  api.use(require("./modules/checkout/checkout.controller")(createCheckoutService(db)));
  api.use(require("./modules/transactions/transactions.controller")(createTransactionsService(db)));
  api.use(require("./modules/account/account.controller")(createAccountService(db)));
  app.use("/api", api);

  app.use((req, _res, next) => next(new NotFoundError(`Route ${req.method} ${req.path}`)));
  app.use(errorFilter(logger));

  app.locals.db = db;
  app.locals.tokens = tokens;
  return app;
}

module.exports = { createApp };
