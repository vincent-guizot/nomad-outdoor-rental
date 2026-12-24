const { maskEmail, maskName } = require("../helpers");

const MAX_ACTIVITIES = 30;
const PER_SOURCE = 5;

/**
 * Observability standar: health, version, public, monitoring, activities.
 */
class ObservabilityService {
  static MAX_ACTIVITIES = MAX_ACTIVITIES;
  static PER_SOURCE = PER_SOURCE;

  /** Selalu dikirim dengan HTTP 200 — status DOWN tetap 200 (disengaja). */
  static async health({ env, db }) {
    const status = await db.ping();
    return {
      status: status.ok ? "UP" : "DOWN",
      application: env.APP_NAME,
      database: status.ok ? "CONNECTED" : "DISCONNECTED",
      version: env.APP_VERSION,
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
    };
  }

  static version({ env }) {
    return {
      name: env.APP_NAME,
      type: env.APP_TYPE,
      version: env.APP_VERSION,
      commit: env.GIT_COMMIT,
    };
  }

  /** Info publik — tanpa data pribadi. */
  static publicInfo({ env }) {
    return {
      name: env.APP_NAME,
      environment: env.NODE_ENV,
      docsUrl: "/api/docs",
      serverTime: new Date().toISOString(),
    };
  }

  static async monitoring({ env, db, startedAt }) {
    const status = await db.ping();
    const m = process.memoryUsage();
    return {
      application: env.APP_NAME,
      node: {
        version: process.version,
        uptime: Math.round((Date.now() - startedAt) / 1000),
        platform: process.platform,
        environment: env.NODE_ENV,
      },
      memory: {
        rss: m.rss,
        heapTotal: m.heapTotal,
        heapUsed: m.heapUsed,
        external: m.external,
      },
      database: {
        status: status.ok ? "CONNECTED" : "DISCONNECTED",
        latency:
          status.latencyMs === null
            ? null
            : Math.round(status.latencyMs * 100) / 100,
      },
      response: { generatedAt: new Date().toISOString() },
    };
  }

  /** Maks. 30 entri, maks. 5 dari setiap sumber, terbaru dulu. Tanpa email/telepon. */
  static async activities({ env, db }) {
    const app = env.APP_NAME;
    const entry = (id, type, entity, title, description, createdAt) => ({
      id,
      type,
      entity,
      title,
      description,
      createdAt:
        createdAt instanceof Date ? createdAt.toISOString() : createdAt,
      application: app,
    });
    const orderDesc = [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ];
    const [orders, rentals, returns, users, reviews, subscribers] =
      await Promise.all([
        db.models.Order.findAll({
          attributes: ["id", "number", "status", "createdAt"],
          where: { type: "order" },
          order: orderDesc,
          limit: PER_SOURCE,
        }),
        db.models.Order.findAll({
          attributes: ["id", "number", "status", "createdAt"],
          where: { type: "rental" },
          order: orderDesc,
          limit: PER_SOURCE,
        }),
        db.models.Order.findAll({
          attributes: ["id", "number", "status", "createdAt"],
          where: { type: "return" },
          order: orderDesc,
          limit: PER_SOURCE,
        }),
        db.models.User.findAll({
          attributes: ["id", "name", "role", "createdAt"],
          order: orderDesc,
          limit: PER_SOURCE,
        }),
        db.models.Review.findAll({
          attributes: ["id", "userName", "rating", "createdAt"],
          order: orderDesc,
          limit: PER_SOURCE,
        }),
        db.models.Subscriber.findAll({
          attributes: ["id", "email", "source", "createdAt"],
          order: orderDesc,
          limit: PER_SOURCE,
        }),
      ]);
    const sources = [
      orders.map((o) =>
        entry(
          `order-${o.id}`,
          "ORDER_CREATED",
          "Order",
          `#${o.number}`,
          `Order ${o.status.toUpperCase()}`,
          o.createdAt,
        ),
      ),
      rentals.map((o) =>
        entry(
          `rental-${o.id}`,
          "RENTAL_CREATED",
          "Rental",
          `#${o.number}`,
          `Rental ${o.status.toUpperCase()}`,
          o.createdAt,
        ),
      ),
      returns.map((o) =>
        entry(
          `return-${o.id}`,
          "RETURN_REQUESTED",
          "Return",
          `#${o.number}`,
          `Return ${o.status.toUpperCase()}`,
          o.createdAt,
        ),
      ),
      users.map((u) =>
        entry(
          `user-${u.id}`,
          "USER_REGISTERED",
          "User",
          maskName(u.name),
          `Role ${u.role}`,
          u.createdAt,
        ),
      ),
      reviews.map((r) =>
        entry(
          `review-${r.id}`,
          "REVIEW_CREATED",
          "Review",
          maskName(r.userName),
          `${r.rating}★ review`,
          r.createdAt,
        ),
      ),
      subscribers.map((s) =>
        entry(
          `subscriber-${s.id}`,
          "NEWSLETTER_SUBSCRIBED",
          "Subscriber",
          maskEmail(s.email),
          `Source ${s.source}`,
          s.createdAt,
        ),
      ),
    ];
    return sources
      .flat()
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, MAX_ACTIVITIES);
  }
}

module.exports = { ObservabilityService };
