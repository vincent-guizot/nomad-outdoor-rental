const { maskEmail, maskName } = require("../helpers");

const MAX_ACTIVITIES = 30;
const PER_SOURCE = 5;

/**
 * Observability standar: health, version, public, monitoring, activities.
 * `probe()` = cek database dengan `SELECT 1` ke PostgreSQL.
 */
function createObservabilityService({ env, db, startedAt = Date.now() }) {
  const probe = () => db.ping();
  const newest = (sql) => db.many(`${sql} ORDER BY created_at DESC, id DESC LIMIT ${PER_SOURCE}`);

  return {
    /** Selalu dikirim dengan HTTP 200 — status DOWN tetap 200 (disengaja). */
    async health() {
      const db = await probe();
      return {
        status: db.ok ? "UP" : "DOWN",
        application: env.APP_NAME,
        database: db.ok ? "CONNECTED" : "DISCONNECTED",
        version: env.APP_VERSION,
        timestamp: new Date().toISOString(),
        uptime: Math.round(process.uptime()),
      };
    },

    version: () => ({ name: env.APP_NAME, type: env.APP_TYPE, version: env.APP_VERSION, commit: env.GIT_COMMIT }),

    /** Info publik — tanpa data pribadi. */
    publicInfo: () => ({ name: env.APP_NAME, environment: env.NODE_ENV, docsUrl: "/api/docs", serverTime: new Date().toISOString() }),

    async monitoring() {
      const db = await probe();
      const m = process.memoryUsage();
      return {
        application: env.APP_NAME,
        node: { version: process.version, uptime: Math.round((Date.now() - startedAt) / 1000), platform: process.platform, environment: env.NODE_ENV },
        memory: { rss: m.rss, heapTotal: m.heapTotal, heapUsed: m.heapUsed, external: m.external },
        database: { status: db.ok ? "CONNECTED" : "DISCONNECTED", latency: db.latencyMs === null ? null : Math.round(db.latencyMs * 100) / 100 },
        response: { generatedAt: new Date().toISOString() },
      };
    },

    /** Maks. 30 entri, maks. 5 dari setiap sumber, terbaru dulu. Tanpa email/telepon. */
    async activities() {
      const app = env.APP_NAME;
      const entry = (id, type, entity, title, description, createdAt) => ({
        id, type, entity, title, description, createdAt: createdAt instanceof Date ? createdAt.toISOString() : createdAt, application: app,
      });
      const ordersOf = (type) => newest(`SELECT id, number, status, created_at FROM orders WHERE type = '${type}'`);
      const [orders, rentals, returns, users, reviews, subscribers] = await Promise.all([
        ordersOf("order"),
        ordersOf("rental"),
        ordersOf("return"),
        newest("SELECT id, name, role, created_at FROM users"),
        newest("SELECT id, user_name, rating, created_at FROM reviews"),
        newest("SELECT id, email, source, created_at FROM subscribers"),
      ]);
      const sources = [
        orders.map((o) => entry(`order-${o.id}`, "ORDER_CREATED", "Order", `#${o.number}`, `Order ${o.status.toUpperCase()}`, o.created_at)),
        rentals.map((o) => entry(`rental-${o.id}`, "RENTAL_CREATED", "Rental", `#${o.number}`, `Rental ${o.status.toUpperCase()}`, o.created_at)),
        returns.map((o) => entry(`return-${o.id}`, "RETURN_REQUESTED", "Return", `#${o.number}`, `Return ${o.status.toUpperCase()}`, o.created_at)),
        users.map((u) => entry(`user-${u.id}`, "USER_REGISTERED", "User", maskName(u.name), `Role ${u.role}`, u.created_at)),
        reviews.map((r) => entry(`review-${r.id}`, "REVIEW_CREATED", "Review", maskName(r.user_name), `${r.rating}★ review`, r.created_at)),
        subscribers.map((s) => entry(`subscriber-${s.id}`, "NEWSLETTER_SUBSCRIBED", "Subscriber", maskEmail(s.email), `Source ${s.source}`, s.created_at)),
      ];
      return sources
        .flat()
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, MAX_ACTIVITIES);
    },
  };
}

module.exports = { createObservabilityService, MAX_ACTIVITIES, PER_SOURCE };
