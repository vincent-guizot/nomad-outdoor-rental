const express = require("express");
const swaggerUi = require("swagger-ui-express");
const { openApiDocument } = require("./common/contract/openapi");
const cors = require("cors");
const { loadEnv } = require("./common/config/env");
const { createDb } = require("./common/db/postgres");
const { authenticate } = require("./common/auth/guards");
const { createTokenService } = require("./common/auth/token");
const { handle } = require("./common/contract/handler");
const { NotFoundError } = require("./common/errors");
const { errorFilter } = require("./common/filters/error-filter");
const { requestId } = require("./common/middlewares/request-id");
const {
  publicObservability,
  staffObservability,
} = require("./routes/observability.routes");

/**
 * Merakit aplikasi: middleware global (request id -> auth) -> route /api -> 404 -> filter error.
 * Dipisah dari server.js supaya test bisa membuat app dengan env & database sendiri.
 */
function createApp({
  env = loadEnv(),
  logger = console,
  db = createDb(env.DATABASE_URL, {
    max: env.DB_POOL_MAX,
    ssl: env.DB_SSL,
    logger,
  }),
} = {}) {
  const tokens = createTokenService(env.JWT_SECRET);
  const app = express();

  app.disable("x-powered-by");
  app.locals.env = env;
  app.locals.db = db;
  app.locals.tokens = tokens;
  app.locals.startedAt = Date.now();

  app.use(requestId());
  app.use(
    cors({
      origin:
        env.CORS_ORIGIN === "*"
          ? true
          : env.CORS_ORIGIN.split(",").map((o) => o.trim()),
      exposedHeaders: ["X-Request-Id"],
    }),
  );
  app.use(express.json({ limit: "100kb" }));

  const api = express.Router();
  const specification = openApiDocument(env);
  api.get("/openapi.json", (_req, res) => res.json(specification));
  api.get("/docs.json", (_req, res) => res.json(specification));
  api.use("/docs", swaggerUi.serve, swaggerUi.setup(specification));
  api.get(
    "/",
    handle(() => ({
      name: env.APP_NAME,
      version: env.APP_VERSION,
      docs: "/api/docs",
      endpoints: [
        "/health",
        "/version",
        "/public",
        "/auth/*",
        "/products",
        "/categories",
        "/collections",
        "/journal/*",
        "/cart",
        "/rental-cart",
        "/checkout",
        "/transactions",
        "/wishlist",
        "/notifications",
        "/addresses",
        "/admin/*",
      ],
    })),
  );
  api.use(publicObservability);
  api.use(authenticate(db, tokens));
  api.use(staffObservability);
  api.use(require("./routes/auth.routes"));
  api.use(require("./routes/catalog.routes"));
  api.use(require("./routes/journal.routes"));
  api.use(require("./routes/cart.routes"));
  api.use(require("./routes/checkout.routes"));
  api.use(require("./routes/transactions.routes"));
  api.use(require("./routes/account.routes"));
  api.use(require("./routes/admin.routes"));
  app.use("/api", api);

  app.use((req, _res, next) =>
    next(new NotFoundError(`Route ${req.method} ${req.path}`)),
  );
  app.use(errorFilter(logger));

  return app;
}

module.exports = { createApp };
